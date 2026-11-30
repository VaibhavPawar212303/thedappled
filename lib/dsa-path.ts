import { FOUNDATIONS_STEPS, dsaStep, type DsaStep } from "@/lib/dsa-lessons";

// How the Foundations steps are grouped into phases, and the problems solved inside the lessons.
// Shared by the /dsa page and the landing page so the two never disagree.
// Design: Penpot "27 - DSA Learning Path", Roadmap page, board "DSA page — v2 (phases + problems) — desktop (new)".

// Steps are matched by id, so renumbering never breaks this. A step that is in no phase is added to
// "First array problems" if it has a page, otherwise to the last phase.
type PhaseDef = { name: string; goal: string; ids: string[] };
const PHASE_DEFS: PhaseDef[] = [
  { name: "Start here", goal: "What DSA is, what an algorithm is, and the techniques you'll use.", ids: ["dsa-intro", "dsa-algorithms", "dsa-techniques"] },
  { name: "Write it in C", goal: "Just enough C, then read code like the computer does.", ids: ["dsa-coding-basics", "dsa-tracing"] },
  { name: "First array problems", goal: "Real interview problems, one new trick each.", ids: ["dsa-neighbours-swaps", "dsa-concatenation", "dsa-shuffle", "dsa-max-ones", "dsa-set-mismatch"] },
  { name: "Measure it", goal: "Big-O: how the work grows when the input grows.", ids: ["dsa-reading-loops", "dsa-comparing", "dsa-growth-memory"] },
  { name: "Core data structures", goal: "Build the classics yourself.", ids: ["dsa-arrays", "dsa-hashing", "dsa-linked-lists", "dsa-stacks-queues", "dsa-recursion"] },
];
const PROBLEMS_PHASE = 2;

export type DsaPhase = { name: string; goal: string; steps: DsaStep[]; soon: boolean };

function buildPhases(): DsaPhase[] {
  const phases = PHASE_DEFS.map((p) => ({ name: p.name, goal: p.goal, steps: p.ids.map((id) => dsaStep(id)).filter((s): s is DsaStep => Boolean(s)) }));
  const placed = new Set(PHASE_DEFS.flatMap((p) => p.ids));
  for (const s of FOUNDATIONS_STEPS) {
    if (placed.has(s.id)) continue;
    (s.href ? phases[PROBLEMS_PHASE] : phases[phases.length - 1]).steps.push(s);
  }
  return phases
    .map((p) => ({ ...p, steps: [...p.steps].sort((a, b) => a.n - b.n), soon: p.steps.every((s) => !s.href) }))
    .filter((p) => p.steps.length > 0);
}
export const DSA_PHASES = buildPhases();

// Problems solved inside the lessons; the step number and link come from the lesson data.
const PROBLEM_DEFS = [
  { t: "Largest number", id: "dsa-tracing", tech: "Traversal" },
  { t: "Count the evens", id: "dsa-tracing", tech: "Traversal" },
  { t: "Find a value", id: "dsa-tracing", tech: "Linear search" },
  { t: "Even or odd", id: "dsa-neighbours-swaps", tech: "Math: % and &" },
  { t: "Is it sorted?", id: "dsa-neighbours-swaps", tech: "Neighbours" },
  { t: "Reverse in place", id: "dsa-neighbours-swaps", tech: "Two pointers" },
  { t: "Concatenation of Array", id: "dsa-concatenation", tech: "Traversal" },
  { t: "Shuffle the Array", id: "dsa-shuffle", tech: "Index math" },
  { t: "Max Consecutive Ones", id: "dsa-max-ones", tech: "Running count" },
  { t: "Set Mismatch", id: "dsa-set-mismatch", tech: "Counting array" },
];
export type DsaProblem = { t: string; tech: string; n: number; href: string };
export const DSA_PROBLEMS: DsaProblem[] = PROBLEM_DEFS.flatMap((p) => {
  const s = dsaStep(p.id);
  return s?.href ? [{ t: p.t, tech: p.tech, n: s.n, href: s.href }] : [];
});
