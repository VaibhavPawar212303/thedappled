import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SignedIn, SignedOut, SignUpButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { DSA_NEWEST_ID, FOUNDATIONS_STEPS, dsaStep, type DsaStep } from "@/lib/dsa-lessons";
import { getDsaProgress } from "@/lib/dsa-progress";
import { COMPILER_URL, DsaFooter } from "./_components/dsa-footer";
import { DsaPendingSync } from "./_components/dsa-pending-sync";

export const metadata: Metadata = {
  title: "Learn Data Structures and Algorithms – DSA Learning Path",
  description:
    "A free, step-by-step data structures and algorithms path for beginners: five phases from what an algorithm is to Big-O, with real problems like Shuffle the Array and Max Consecutive Ones solved in C you can run.",
  alternates: { canonical: "/dsa" },
};

// Design: Penpot "27 - DSA Learning Path", Roadmap page, board "DSA page — v2 (phases + problems) — desktop (new)"
// (the page before v2 is the screenshot "DSA page — current (before v2)").

// Foundations is shown in phases. Steps are matched by id, so renumbering never breaks this.
// A step that is in no phase is added to "First array problems" if it has a page, otherwise to the last phase.
type Phase = { name: string; goal: string; ids: string[] };
const PHASE_DEFS: Phase[] = [
  { name: "Start here", goal: "What DSA is, what an algorithm is, and the techniques you'll use.", ids: ["dsa-intro", "dsa-algorithms", "dsa-techniques"] },
  { name: "Write it in C", goal: "Just enough C, then read code like the computer does.", ids: ["dsa-coding-basics", "dsa-tracing"] },
  { name: "First array problems", goal: "Real interview problems, one new trick each.", ids: ["dsa-neighbours-swaps", "dsa-concatenation", "dsa-shuffle", "dsa-max-ones"] },
  { name: "Measure it", goal: "Big-O: how the work grows when the input grows.", ids: ["dsa-reading-loops", "dsa-comparing", "dsa-growth-memory"] },
  { name: "Core data structures", goal: "Build the classics yourself.", ids: ["dsa-arrays", "dsa-hashing", "dsa-linked-lists", "dsa-stacks-queues", "dsa-recursion"] },
];
const PROBLEMS_PHASE = 2;

function buildPhases(): (Phase & { steps: DsaStep[] })[] {
  const phases = PHASE_DEFS.map((p) => ({ ...p, steps: p.ids.map((id) => dsaStep(id)).filter((s): s is DsaStep => Boolean(s)) }));
  const placed = new Set(PHASE_DEFS.flatMap((p) => p.ids));
  for (const s of FOUNDATIONS_STEPS) {
    if (placed.has(s.id)) continue;
    (s.href ? phases[PROBLEMS_PHASE] : phases[phases.length - 1]).steps.push(s);
  }
  for (const p of phases) p.steps.sort((a, b) => a.n - b.n);
  return phases.filter((p) => p.steps.length > 0);
}
const PHASES = buildPhases();
const LIVE = FOUNDATIONS_STEPS.filter((s) => s.href);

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
];
const PROBLEMS = PROBLEM_DEFS.flatMap((p) => {
  const s = dsaStep(p.id);
  return s?.href ? [{ ...p, n: s.n, href: s.href }] : [];
});

const PATTERNS = [
  { t: "Two pointers & sliding window", d: "Scan once for pairs, ranges and substrings." },
  { t: "Binary search", d: "Halve the search space on sorted data." },
  { t: "Trees & BSTs", d: "Traversals, depth, searching a BST." },
  { t: "Heaps & priority queues", d: "Top-k, merging lists, scheduling." },
  { t: "Graphs: BFS & DFS", d: "Grids, shortest steps, connected parts." },
  { t: "Dynamic programming", d: "Overlapping sub-problems, memoize." },
];

// Hero visual: a real binary search for 23 in NUMS, one row per step.
const NUMS = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
const TARGET = 23;
type SearchStep = { lo: number; hi: number; mid: number; note: string; found: boolean };
function binarySearchSteps(nums: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const v = nums[mid];
    if (v === target) {
      steps.push({ lo, hi, mid, note: `${v} = ${target} → found`, found: true });
      break;
    }
    steps.push({ lo, hi, mid, note: v < target ? `${v} < ${target} → search right` : `${v} > ${target} → search left`, found: false });
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return steps;
}
const SEARCH = binarySearchSteps(NUMS, TARGET);
const FOUND = SEARCH[SEARCH.length - 1];

const NEW_CHIP = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";

export default async function DsaPage() {
  const { userId } = await auth();
  const progress = await getDsaProgress(userId);
  const done = new Set(progress?.done ?? []);
  const doneLive = LIVE.filter((s) => done.has(s.id)).length;
  // Signed in: the first live step not done yet. Signed out: step 0.
  const next = progress ? LIVE.find((s) => !done.has(s.id)) : LIVE[0];
  const newest = dsaStep(DSA_NEWEST_ID);
  const primary = !next
    ? { href: "#roadmap", label: "Review the path" }
    : progress && doneLive > 0
      ? { href: next.href!, label: `Continue: step ${next.n}` }
      : { href: LIVE[0]?.href ?? "#roadmap", label: "Start with step 0" };

  return (
    <div className="bg-background text-foreground">
      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-blue-200/50 blur-2xl dark:bg-blue-900/20" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-purple-200/40 blur-2xl dark:bg-purple-900/20" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:px-8 lg:grid-cols-2 lg:py-20">
          <div>
            {newest?.href && (
              <Link
                href={newest.href}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                New: {newest.title} · step {newest.n}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">Learn data structures and algorithms, step by step.</h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Plain English first, then C you can run. {PHASES.length} phases take you from &ldquo;what is an algorithm?&rdquo; to real interview problems, one trick at a
              time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-blue-600 text-white hover:bg-blue-700">
                <Link href={primary.href} data-testid="dsa-primary-cta">
                  {primary.label} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={COMPILER_URL} target="_blank" rel="noopener noreferrer">
                  Open the Compiler
                </a>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                [LIVE.length, "lessons live"],
                [PROBLEMS.length, "problems solved in C"],
                [PHASES.length, "phases, start to Big-O"],
              ].map(([big, small]) => (
                <div key={small}>
                  <dt className="sr-only">{small}</dt>
                  <dd className="m-0">
                    <span className="block text-3xl font-extrabold text-blue-700 dark:text-blue-300">{big}</span>
                    <span className="mt-1 block text-sm font-medium text-muted-foreground">{small}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="m-0 rounded-2xl border bg-card shadow-sm" aria-label={`Binary search for ${TARGET}: found at index ${FOUND.mid} in ${SEARCH.length} steps`}>
            <div className="flex items-center gap-2 rounded-t-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 font-mono text-xs font-semibold text-muted-foreground">binarySearch(nums, {TARGET})</span>
            </div>
            <ol className="m-0 list-none space-y-4 p-4 sm:p-5" aria-hidden="true">
              {SEARCH.map((s, si) => (
                <li key={si}>
                  <div className="flex items-baseline justify-between gap-2 text-xs font-semibold">
                    <span className="font-bold text-muted-foreground">Step {si + 1}</span>
                    <span className={s.found ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}>{s.note}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-10 gap-1 sm:gap-1.5">
                    {NUMS.map((n, i) => {
                      const inRange = i >= s.lo && i <= s.hi;
                      const isMid = i === s.mid;
                      const cell = isMid
                        ? s.found
                          ? "bg-emerald-500 text-white"
                          : "bg-blue-600 text-white"
                        : inRange
                          ? "border border-blue-200 bg-blue-50 text-foreground dark:border-blue-900 dark:bg-blue-950/50"
                          : "border border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600";
                      return (
                        <span key={n} className={`flex aspect-square w-full items-center justify-center rounded-md font-mono text-xs font-bold sm:rounded-lg sm:text-sm ${cell}`}>
                          {n}
                        </span>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>
            <figcaption className="m-4 mt-0 rounded-xl bg-slate-900 px-4 py-3 text-white sm:m-5 sm:mt-0">
              <p className="text-sm font-bold">
                Found {TARGET} at index {FOUND.mid} in {SEARCH.length} steps
              </p>
              <p className="text-xs text-slate-400">Halving the range each step: O(log n) instead of O(n).</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* PATH */}
      <section id="roadmap" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-8 lg:py-20">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Your DSA path</h2>
        <p className="mt-3 text-center text-lg text-muted-foreground">{PHASES.length} phases. Each one gives you a new skill you use in the next.</p>

        <div data-testid="dsa-track-foundations" className="mt-10 overflow-hidden rounded-3xl border bg-card shadow-sm">
          <div className="h-2 bg-blue-600" />
          <div className="flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 font-mono text-lg font-extrabold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                01
              </span>
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold tracking-tight">
                  Foundations <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${NEW_CHIP}`}>New</span>
                </h3>
                <p className="text-sm text-muted-foreground">
                  Beginner · {FOUNDATIONS_STEPS.length} steps · {LIVE.length} live
                </p>
              </div>
            </div>
            <div className="w-full md:max-w-sm">
              {progress ? (
                <>
                  <div className="flex items-baseline justify-between text-xs font-bold">
                    <span className="uppercase tracking-wide text-muted-foreground">Your progress</span>
                    <span className="text-blue-700 dark:text-blue-300">
                      {doneLive} of {LIVE.length} lessons done
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${LIVE.length ? (doneLive / LIVE.length) * 100 : 0}%` }} />
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Sign in to track your progress: each lesson ends with a short check.</p>
              )}
            </div>
          </div>
        </div>

        <ol className="m-0 mt-4 list-none space-y-4 p-0">
          {PHASES.map((ph, pi) => {
            const soon = ph.steps.every((s) => !s.href);
            return (
              <li
                key={ph.name}
                data-testid={`dsa-phase-${pi + 1}`}
                className={`grid gap-6 rounded-3xl border p-6 sm:p-8 md:grid-cols-[240px_1fr] ${soon ? "bg-slate-50 dark:bg-slate-900/40" : "bg-card"}`}
              >
                <div className="flex gap-4 md:block">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${
                      soon ? "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400" : "bg-blue-600 text-white"
                    }`}
                  >
                    {pi + 1}
                  </span>
                  <div className="md:mt-3">
                    <p className={`text-xs font-bold uppercase tracking-wide ${soon ? "text-slate-400" : "text-blue-600 dark:text-blue-400"}`}>Phase {pi + 1}</p>
                    <h3 className="text-xl font-extrabold tracking-tight">{ph.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{ph.goal}</p>
                    {soon && (
                      <span className="mt-3 inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Coming soon
                      </span>
                    )}
                  </div>
                </div>
                <ol className="m-0 grid list-none content-start gap-3 p-0 sm:grid-cols-2">
                  {ph.steps.map((st) => {
                    const isDone = done.has(st.id);
                    const isNext = Boolean(progress && next && next.id === st.id && doneLive > 0);
                    const startHere = st.n === 0 && !isDone && !(progress && doneLive > 0);
                    const isNew = st.id === DSA_NEWEST_ID;
                    const cls = isDone
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30"
                      : isNext || startHere
                        ? "border-blue-500 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/30"
                        : st.href
                          ? "bg-slate-50 dark:bg-slate-900/40"
                          : "bg-card";
                    const badge = isDone
                      ? "bg-emerald-600 text-white"
                      : isNext || startHere
                        ? "bg-blue-600 text-white"
                        : st.href
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                          : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500";
                    const status = isDone ? "Done" : isNext ? "Continue" : st.href ? (startHere ? "Start here" : "Start") : "Soon";
                    const body = (
                      <>
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${badge}`} aria-label={isDone ? "Done" : undefined}>
                          {isDone ? <Check className="h-5 w-5" /> : st.n}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                            {st.n === 0 ? "Start here" : `Step ${st.n}`}
                            {isNew && <span className={`rounded-full px-2 py-0.5 normal-case tracking-normal ${NEW_CHIP}`}>New</span>}
                            <span
                              className={`ml-auto normal-case tracking-normal ${
                                isDone ? "text-emerald-700 dark:text-emerald-400" : st.href ? "text-blue-600 dark:text-blue-400" : "text-slate-400"
                              }`}
                            >
                              {status}
                              {st.href && !isDone && " →"}
                            </span>
                          </span>
                          <span className={`mt-0.5 block font-bold ${st.href ? "" : "text-slate-500 dark:text-slate-400"}`}>{st.title}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{st.blurb}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={st.id} data-testid={`dsa-step-foundations-${st.n}`} data-state={progress ? (isDone ? "done" : "todo") : undefined}>
                        {st.href ? (
                          <Link href={st.href} className={`flex h-full items-start gap-3.5 rounded-2xl border p-4 transition hover:shadow-md ${cls}`}>
                            {body}
                          </Link>
                        ) : (
                          <div className={`flex h-full items-start gap-3.5 rounded-2xl border p-4 ${cls}`} aria-disabled="true">
                            {body}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </li>
            );
          })}
        </ol>
      </section>

      {/* PROBLEMS */}
      <section className="bg-slate-50 py-16 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">Problems you&apos;ll solve</h2>
          <p className="mt-3 text-center text-lg text-muted-foreground">
            Each one is part of a lesson: a picture, a step-by-step trace, C you can run, and the bugs to avoid.
          </p>
          <ul data-testid="dsa-problems" className="m-0 mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {PROBLEMS.map((p) => (
              <li key={p.t}>
                <Link href={p.href} className="flex h-full items-start justify-between gap-3 rounded-2xl border bg-card p-5 transition hover:shadow-md">
                  <span>
                    <span className="block font-bold">{p.t}</span>
                    <span className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">Step {p.n}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{p.tech}</span>
                    </span>
                  </span>
                  <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PATTERNS & ADVANCED */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div data-testid="dsa-track-patterns" className="overflow-hidden rounded-3xl border bg-card shadow-sm">
          <div className="h-2 bg-purple-600" />
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-100 font-mono text-lg font-extrabold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                02
              </span>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">Coming next: Patterns &amp; advanced</h2>
                <p className="text-sm text-muted-foreground">Intermediate · {PATTERNS.length} topics · opens after Foundations</p>
              </div>
            </div>
            <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {PATTERNS.map((p) => (
                <li key={p.t} className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4 dark:border-purple-900 dark:bg-purple-950/20">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-bold">{p.t}</span>
                    <span className="shrink-0 text-xs font-bold text-purple-600 dark:text-purple-400">Soon</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-muted-foreground">{p.d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
        <div className="rounded-3xl bg-blue-700 px-6 py-14 text-center text-white">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Think in algorithms. Start the DSA path.</h2>
          <p className="mt-3 text-blue-100">Free account, track your progress step by step.</p>
          <div className="mt-8">
            <SignedOut>
              <SignUpButton mode="modal">
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
                  Create free account
                </Button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Button asChild size="lg" className="bg-white text-blue-700 hover:bg-blue-50">
                <Link href={primary.href}>{primary.label}</Link>
              </Button>
            </SignedIn>
          </div>
        </div>
      </section>

      <DsaPendingSync />
      <DsaFooter />
    </div>
  );
}
