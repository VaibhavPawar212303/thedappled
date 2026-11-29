import type { Metadata } from "next";
import Link from "next/link";
import { DsaLessonLayout, SectionHead } from "../../_components/dsa-lesson-layout";
import { CodeBlock } from "../../_components/code-block";
import { Cards, DataTable, Figure, KeyIdea, P, PlainSteps, Tip } from "../../_components/lesson-blocks";
import { TraceStepThrough } from "../../_components/trace-step-through";

// Design: Penpot "27 - DSA Learning Path", page "Foundations 8 – Max Consecutive Ones".

export const metadata: Metadata = {
  title: "Max Consecutive Ones: count a streak in C – DSA step 8",
  description:
    "DSA Foundations step 8: solve Max Consecutive Ones (LeetCode 485) step by step. Keep a streak counter and a best-so-far record, see it in practice streaks and weather records, find out why comparing neighbours fails here, and fix three common bugs — with C you can run.",
  alternates: { canonical: "/dsa/foundations/max-consecutive-ones" },
};

const TOC = [
  { id: "problem", label: "Read the problem" },
  { id: "real-life", label: "Where you see it in real life" },
  { id: "picture", label: "Picture it" },
  { id: "code", label: "Code it" },
  { id: "neighbours", label: "Why not compare neighbours?" },
  { id: "how-much-work", label: "How much work is it?" },
  { id: "bugs", label: "Bugs and a challenge" },
];

const CLUES = ["consecutive", "largest / maximum", "only 0s and 1s"];
const NOT_NEEDED = ["sorting", "a new array", "a loop inside a loop"];

// Every program below was run step by step in the Compiler and prints what the lesson says.
const MAX_ONES = `int count = 0;   // streak right now
int best = 0;    // longest streak so far
for (int i = 0; i < n; i++) {
  if (nums[i] == 1) {
    count++;
    if (count > best) {
      best = count;
    }
  } else {
    count = 0;   // streak broken: start again
  }
}
// best is 3`;

const runOf = (nums: string, n: number, body: string) => `#include <stdio.h>

int main(void) {
  int nums[] = {${nums}};
  int n = ${n};
${body}
  printf("%d\\n", best);
  return 0;
}`;

const MAX_ONES_RUN = runOf(
  "1, 1, 0, 1, 1, 1",
  6,
  `  int count = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    if (nums[i] == 1) {
      count++;
      if (count > best) {
        best = count;
      }
    } else {
      count = 0;
    }
  }`,
);

const FIRST_TRY = `for (int i = 0; i < n - 1; i++) {
  if (nums[i] == nums[i + 1]) {
    count++;          // counts equal PAIRS, not 1s in a row
  }
}
// {1, 1, 0, 0, 0} gives 3: should be 2`;

const FIRST_TRY_RUN = runOf(
  "1, 1, 0, 0, 0",
  5,
  `  int best = 0;
  for (int i = 0; i < n - 1; i++) {
    if (nums[i] == nums[i + 1]) {
      best++;
    }
  }`,
);

const NO_RESET_RUN = runOf(
  "1, 1, 0, 1, 1, 1",
  6,
  `  int count = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    if (nums[i] == 1) {
      count++;
      if (count > best) {
        best = count;
      }
    } else {
      count;
    }
  }`,
);

const BEST_AT_ZERO_RUN = runOf(
  "1, 1, 0, 1, 1, 1",
  6,
  `  int count = 0;
  int best = 0;
  for (int i = 0; i < n; i++) {
    if (nums[i] == 1) {
      count++;
    } else {
      if (count > best) {
        best = count;
      }
      count = 0;
    }
  }`,
);

const EQUAL_RUN = runOf(
  "2, 2, 5, 5, 5, 1",
  6,
  `  int count = 1;
  int best = 1;
  for (int i = 1; i < n; i++) {
    if (nums[i] == nums[i - 1]) {
      count++;
    } else {
      count = 1;
    }
    if (count > best) {
      best = count;
    }
  }`,
);

const NUMS = [1, 1, 0, 1, 1, 1];
const COUNT = [1, 2, 0, 1, 2, 3];
const BEST = [1, 2, 2, 2, 2, 3];

const REAL_LIFE = [
  { big: "🔥", t: "Practice streak", d: "A learning app counts the days you practise in a row. Skip one and the streak starts again from 0." },
  { big: "🏏", t: "Winning streak", d: "A team's longest run of wins in a season: every loss resets the run, but the record stays." },
  { big: "🌧️", t: "Weather records", d: "“Longest run of rainy days this year”: 1 = rain, 0 = dry. Same loop, same two numbers." },
];

const BUGS = [
  { title: "No reset", bad: "} else { count; }", good: "} else { count = 0; }", why: "count; does nothing, so runs add up: {1, 1, 0, 1, 1, 1} gives 5." },
  { title: "Best only at a 0", bad: "update best in else", good: "update best after count++", why: "The last streak never ends in a 0, so it's missed: gives 2, not 3." },
  { title: "Stopping one early", bad: "for (i = 0; i < n - 1; i++)", good: "for (i = 0; i < n; i++)", why: "The last item is never read: {1} gives 0, not 1." },
];

const ROW_TONE = {
  one: "border-emerald-500 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  zero: "border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-600 dark:bg-slate-800",
  count: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
  reset: "border-red-500 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  best: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  record: "border-amber-500 bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

function Cell({ v, tone }: { v: number; tone: keyof typeof ROW_TONE }) {
  return <div className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 font-mono text-base font-extrabold sm:h-14 sm:w-14 sm:rounded-xl sm:text-xl ${ROW_TONE[tone]}`}>{v}</div>;
}

function Row({ label, note, noteCls, children }: { label: string; note?: string; noteCls?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <span className="shrink-0 font-mono text-sm font-bold text-slate-700 sm:w-14 dark:text-slate-300">{label}</span>
      <div className="flex gap-1.5 sm:gap-3">{children}</div>
      {note && <span className={`text-[13px] font-bold ${noteCls}`}>← {note}</span>}
    </div>
  );
}

function Chips({ items, cls }: { items: string[]; cls: string }) {
  return (
    <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
      {items.map((c) => (
        <li key={c} className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${cls}`}>
          {c}
        </li>
      ))}
    </ul>
  );
}

export default function MaxConsecutiveOnesPage() {
  return (
    <DsaLessonLayout
      step="dsa-max-ones"
      intro="Find the longest run of 1s, like the best streak in a practice app. You'll keep two numbers, the current streak and the record, and see why comparing neighbours fails here."
      minutes={20}
      toc={TOC}
    >
      <section>
        <SectionHead n={1} id="problem" title="Read the problem" />
        <div className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Problem</p>
          <p className="mt-2 text-[17px] font-semibold leading-relaxed">
            <code className="font-mono">nums</code> holds only 0s and 1s. Return the largest number of 1s that sit next to each other (consecutive).
          </p>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/40">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Example</span>
            <span className="font-mono text-[13px] font-semibold text-emerald-900 dark:text-emerald-200">nums = {"{1, 1, 0, 1, 1, 1}"} → 3</span>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">Runs of 1s: 1 1 (length 2) and 1 1 1 (length 3). The longest is 3.</p>
        </div>
        <DataTable
          head={["", "What", "For the example"]}
          rows={[
            ["Input", "nums: n numbers, 0 or 1", "{1, 1, 0, 1, 1, 1}   n = 6"],
            ["Output", "one number", "3"],
            ["Extra room", "two counters", "count, best"],
          ]}
          hot={2}
        />
        <div data-testid="technique" className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Technique</p>
            <Link href="/dsa/foundations/techniques" className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400">
              All 20 techniques: step 2 →
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-base font-extrabold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <span aria-hidden="true">→</span> Traversal
            </span>
            <span className="text-base font-bold">Visit every item once, in order.</span>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            As you walk, carry two numbers: count (the streak right now) and best (the record). A 1 grows the streak; a 0 resets it.
          </p>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Clues in this question</p>
          <Chips items={CLUES} cls="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Not needed here</p>
          <Chips items={NOT_NEEDED} cls="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400" />
        </div>
        <Tip>&ldquo;Consecutive&rdquo; means next to each other with nothing in between. A 0 breaks the run, so sorting would destroy the answer.</Tip>
      </section>

      <section>
        <SectionHead n={2} id="real-life" title="Where you see it in real life" />
        <P>Every streak you&apos;ve seen works this way: one counter that grows and resets, and one record that only ever goes up.</P>
        <Figure
          src="/dsa/max-ones/streak.svg"
          alt="Six practice days: 1, 1, 0, 1, 1, 1. The streak counter goes 1, 2, then resets to 0 on the missed day, then 1, 2, 3. A record board keeps the best streak: 3 days in a row."
          caption="Miss a day and the streak goes back to 0, but your best streak stays on the record board."
          wide
        />
        <Cards items={REAL_LIFE} />
        <KeyIdea>Two numbers do all the work: count is the streak right now, best is the record. The answer is best, not count: the last streak isn&apos;t always the longest.</KeyIdea>
      </section>

      <section>
        <SectionHead n={3} id="picture" title="Picture it" />
        <P>Walk left to right. Under each item, write count and best after that step:</P>
        <div data-testid="streak-picture" className="mt-6 space-y-3 overflow-x-auto rounded-2xl border bg-slate-50 p-4 sm:p-5 dark:bg-slate-900/40">
          <Row label="nums">
            {NUMS.map((v, k) => (
              <Cell key={k} v={v} tone={v ? "one" : "zero"} />
            ))}
          </Row>
          <Row label="count" note="0 resets count" noteCls="text-red-700 dark:text-red-400">
            {COUNT.map((v, k) => (
              <Cell key={k} v={v} tone={v ? "count" : "reset"} />
            ))}
          </Row>
          <Row label="best" note="only goes up" noteCls="text-amber-700 dark:text-amber-400">
            {BEST.map((v, k) => (
              <Cell key={k} v={v} tone={k === 1 || k === 5 ? "record" : "best"} />
            ))}
          </Row>
        </div>
        <KeyIdea>count rises on every 1 and drops to 0 on every 0. best copies count only when count beats it, so best never goes down. When the walk ends, best = 3 is the answer.</KeyIdea>
      </section>

      <section>
        <SectionHead n={4} id="code" title="Code it" />
        <PlainSteps
          title="The plan"
          steps={[
            "Start count = 0 and best = 0.",
            "For each item: if it is 1, add 1 to count and update best if count beats it; if it is 0, set count = 0.",
            "Return best.",
          ]}
        />
        <div className="mt-6">
          <CodeBlock file="max_ones.c · C" code={MAX_ONES} copy run={MAX_ONES_RUN} />
        </div>
        <TraceStepThrough
          title="Trace: {1, 1, 0, 1, 1, 1}"
          head={["i", "nums[i]", "count", "best", "What happened"]}
          hot={3}
          rows={[
            ["start", "–", "0", "0", "nothing yet"],
            ["0", "1", "1", "1", "streak starts"],
            ["1", "1", "2", "2", "streak grows, new record"],
            ["2", "0", "0", "2", "0 resets count"],
            ["3", "1", "1", "2", "new streak"],
            ["4", "1", "2", "2", "ties the record"],
            ["5", "1", "3", "3", "new record"],
          ]}
          doneNote="The loop ran n = 6 times. best ended at 3: that's the answer."
        />
        <Tip title="On LeetCode">
          The function is int findMaxConsecutiveOnes(int* nums, int numsSize): use numsSize as n and return best. Take out any printf before you submit: it
          doesn&apos;t change the answer, but it&apos;s slow.
        </Tip>
      </section>

      <section>
        <SectionHead n={5} id="neighbours" title="Why not compare neighbours?" />
        <P>
          A natural first try is the Neighbours &amp; swaps pattern from step 5: count the places where nums[i] == nums[i + 1]. It runs, it even gets the example
          right, but it answers a different question.
        </P>
        <div className="mt-6">
          <CodeBlock file="first_try.c · C" code={FIRST_TRY} run={FIRST_TRY_RUN} />
        </div>
        <DataTable
          head={["nums", "First try", "Correct", "Why it's off"]}
          rows={[
            ["{1, 1, 0, 0, 0}", "3", "2", "0, 0 pairs counted"],
            ["{1, 0, 1, 1, 0, 1}", "1", "2", "pairs = length − 1"],
            ["{1}", "0", "1", "loop never runs"],
            ["{1, 1, 0, 1, 1}", "2", "2", "right by luck"],
          ]}
          hot={2}
        />
        <KeyIdea>
          Comparing neighbours asks &ldquo;is this the same as the next one?&rdquo;. This problem asks &ldquo;is this a 1?&rdquo; and &ldquo;how long is the
          run?&rdquo;. Pick the check that matches the question, not the one you used last.
        </KeyIdea>
      </section>

      <section>
        <SectionHead n={6} id="how-much-work" title="How much work is it?" />
        <Cards
          items={[
            { big: "O(n)", t: "Time", d: "One walk, one check per item. Double the days, double the work." },
            { big: "O(1)", t: "Space", d: "Just two counters, count and best, however long nums is. No new array." },
          ]}
          cols={2}
        />
        <P>Like largest and countEven in Tracing code, it needs no new array, unlike Concatenation and Shuffle.</P>
      </section>

      <section>
        <SectionHead n={7} id="bugs" title="Bugs and a challenge" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {BUGS.map((b) => (
            <div key={b.title} className="flex min-w-0 flex-col rounded-2xl border bg-card p-5">
              <p className="font-bold">{b.title}</p>
              <p className="mt-3 break-words rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-mono text-[12px] font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                <span aria-label="Wrong">✗</span> {b.bad}
              </p>
              <p className="mt-2 break-words rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-[12px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span aria-label="Right">✓</span> {b.good}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b.why}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="min-w-0">
            <CodeBlock file="no_reset.c · C" code={`} else {\n  count;      // should be count = 0;\n}\n// prints 5`} run={NO_RESET_RUN} />
          </div>
          <div className="min-w-0">
            <CodeBlock file="best_at_zero.c · C" code={`} else {\n  if (count > best) { best = count; }\n  count = 0;\n}  // prints 2: last streak missed`} run={BEST_AT_ZERO_RUN} />
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/30">
          <p className="text-lg font-bold">Challenge: longest run of equal numbers</p>
          <p className="mt-1 text-[15px] text-slate-700 dark:text-slate-300">
            {"{2, 2, 5, 5, 5, 1}"} → 3. Here comparing neighbours <em>is</em> right: nums[i] == nums[i - 1].
          </p>
          <details data-testid="challenge-answer" className="group mt-4 rounded-xl border border-blue-200 bg-background dark:border-blue-900">
            <summary className="cursor-pointer list-none px-5 py-3.5 font-bold text-blue-700 marker:hidden dark:text-blue-300 [&::-webkit-details-marker]:hidden">
              <span className="mr-2 inline-block transition-transform group-open:rotate-90" aria-hidden="true">▸</span>
              Show one answer
            </summary>
            <div className="border-t border-blue-100 p-4 dark:border-blue-900">
              <p className="mb-3 text-[15px] text-slate-700 dark:text-slate-300">
                Start both counters at 1 (the first item is a run of one) and begin at i = 1, so nums[i - 1] always exists. Equal to the one before? The run grows.
                Different? A new run of 1 starts.
              </p>
              <CodeBlock file="equal_run.c · C" code={EQUAL_RUN} copy run={EQUAL_RUN} />
            </div>
          </details>
        </div>
      </section>
    </DsaLessonLayout>
  );
}
