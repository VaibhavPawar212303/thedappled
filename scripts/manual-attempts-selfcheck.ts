// Self-check for Manual testing quiz attempts: tries validation, attempt totals and board ranking.
// Run: npx tsx scripts/manual-attempts-selfcheck.ts
import assert from "node:assert/strict";
import { attemptsOf, cleanTries, MANUAL_LESSONS } from "@/lib/manual-quizzes";
import { rankLearners } from "@/lib/leaderboard";

const L = MANUAL_LESSONS[0];
assert.deepEqual(cleanTries(L, [1, 3, 1, 1, 1]), [1, 3, 1, 1, 1]);
assert.equal(cleanTries(L, [1, 1, 1]), null); // wrong length
assert.equal(cleanTries(L, [0, 1, 1, 1, 1]), null); // below 1
assert.equal(cleanTries(L, [9, 1, 1, 1, 1]), null); // more tries than options
assert.equal(cleanTries(L, undefined), null);

assert.equal(attemptsOf({ tries: [1, 3, 1, 1, 1] }, 5), 7);
assert.equal(attemptsOf({ source: "quiz" }, 5), 5); // passed before tries were kept: counts as perfect

const t0 = new Date("2026-11-01T10:00:00Z");
const at = (min: number) => new Date(t0.getTime() + min * 60_000);
const pass = (step: string, min: number, tries: number[] | null) => ({ name: step, createdAt: at(min), verified: true, signals: tries ? { tries, hints: 0 } : { hints: 0 } });
const steps = MANUAL_LESSONS.map((l) => l.step);
const all = (tries: number[], finish: number) => steps.map((s, i) => pass(s, finish - (steps.length - 1 - i), tries));
const raw = [
  // finished fastest, but with more attempts
  { userId: "fast", startedAt: t0, completedAt: at(20), events: all([2, 2, 1, 1, 1], 20) },
  // slower, perfect
  { userId: "perfect", startedAt: t0, completedAt: at(40), events: all([1, 1, 1, 1, 1], 40) },
  // two steps done, 10 attempts; and two steps done earlier with 14 attempts
  { userId: "mid-good", startedAt: t0, completedAt: null, events: [pass(steps[0], 30, [1, 1, 1, 1, 1]), pass(steps[1], 31, [1, 1, 1, 1, 1])] },
  { userId: "mid-more", startedAt: t0, completedAt: null, events: [pass(steps[0], 5, [3, 1, 1, 1, 1]), pass(steps[1], 6, [3, 3, 1, 1, 1])] },
];
const ranked = rankLearners(raw, "manual-testing");
assert.deepEqual(ranked.map((r) => r.userId), ["perfect", "fast", "mid-good", "mid-more"]);
assert.equal(ranked[0].attempts, 20);
assert.equal(ranked[1].attempts, 28);
// Automation boards are unchanged and carry no attempts.
assert.equal(rankLearners(raw.slice(0, 1), "ui-automation")[0].attempts, null);
console.log("manual attempts self-check passed");
