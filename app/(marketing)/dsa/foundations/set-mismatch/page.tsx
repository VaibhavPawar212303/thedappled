import type { Metadata } from "next";
import Link from "next/link";
import { DsaLessonLayout, SectionHead } from "../../_components/dsa-lesson-layout";
import { CodeBlock } from "../../_components/code-block";
import { Cards, DataTable, Figure, KeyIdea, P, PlainSteps, Tip } from "../../_components/lesson-blocks";
import { TraceStepThrough } from "../../_components/trace-step-through";

// Design: Penpot "27 - DSA Learning Path", page "Foundations 9 – Set Mismatch".

export const metadata: Metadata = {
  title: "Set Mismatch: find the duplicate and the missing number in C – DSA step 9",
  description:
    "DSA Foundations step 9: solve Set Mismatch (LeetCode 645) step by step. Count each number in a row of boxes, like a class register or candy in cups, then read off the box with 2 (duplicate) and the box with 0 (missing). See why comparing neighbours breaks, and fix three common bugs — with C you can run.",
  alternates: { canonical: "/dsa/foundations/set-mismatch" },
};

const TOC = [
  { id: "problem", label: "Read the problem" },
  { id: "real-life", label: "Where you see it in real life" },
  { id: "picture", label: "Picture it" },
  { id: "code", label: "Code it" },
  { id: "first-try", label: "A first try that breaks" },
  { id: "how-much-work", label: "How much work is it?" },
  { id: "bugs", label: "Bugs and a challenge" },
];

const CLUES = ["1 to n", "twice", "missing"];
const NOT_NEEDED = ["sorting", "a loop inside a loop"];

// Every program with a run link was run step by step in the Compiler and prints what the lesson says.
const SET_MISMATCH = `int count[5];                 // boxes 0..n (n = 4)
for (int v = 0; v <= n; v++) {
  count[v] = 0;               // every box starts empty
}
for (int i = 0; i < n; i++) {
  int x = nums[i];            // the number we read
  count[x]++;                 // one mark in box x
}
int dup = 0;
int missing = 0;
for (int v = 1; v <= n; v++) {
  if (count[v] == 2) {
    dup = v;                  // came twice
  }
  if (count[v] == 0) {
    missing = v;              // never came
  }
}
// dup is 2, missing is 3`;

const SET_MISMATCH_RUN = `#include <stdio.h>

int main(void) {
  int nums[] = {1, 2, 2, 4};
  int n = 4;
  int count[5];
  for (int v = 0; v <= n; v++) {
    count[v] = 0;
  }
  for (int i = 0; i < n; i++) {
    int x = nums[i];
    count[x]++;
  }
  int dup = 0;
  int missing = 0;
  for (int v = 1; v <= n; v++) {
    if (count[v] == 2) {
      dup = v;
    }
    if (count[v] == 0) {
      missing = v;
    }
  }
  printf("%d %d\\n", dup, missing);
  return 0;
}`;

const LEETCODE = `int* findErrorNums(int* nums, int numsSize, int* returnSize) {
    int *ans = malloc(2 * sizeof(int));
    int *count = calloc(numsSize + 1, sizeof(int));   // n + 1 boxes, all 0
    for (int i = 0; i < numsSize; i++) {
        int x = nums[i];
        count[x]++;
    }
    for (int v = 1; v <= numsSize; v++) {
        if (count[v] == 2) {
            ans[0] = v;
        }
        if (count[v] == 0) {
            ans[1] = v;
        }
    }
    free(count);
    *returnSize = 2;     // always 2 numbers
    return ans;
}`;

const FIRST_TRY = `int *ans = malloc(2 * sizeof(int));
for (int i = 0; i < numsSize - 1; i++) {
  if (nums[i] == nums[i + 1]) {
    ans[i] = nums[i];          // ans has 2 boxes, i can be 5
    ans[i + 1] = nums[i] + 1;  // "missing = dup + 1"
  }
}
*returnSize = 2 * numsSize;    // should be 2`;

const ALL_MISSING_RUN = `#include <stdio.h>

int main(void) {
  int nums[] = {4, 3, 2, 7, 8, 2, 3, 1};
  int n = 8;
  int count[9];
  for (int v = 0; v <= n; v++) {
    count[v] = 0;
  }
  for (int i = 0; i < n; i++) {
    int x = nums[i];
    count[x]++;
  }
  for (int v = 1; v <= n; v++) {
    if (count[v] == 0) {
      printf("%d\\n", v);
    }
  }
  return 0;
}`;

const COUNT = [0, 1, 2, 0, 1];

const REAL_LIFE = [
  { big: "📋", t: "Class register", d: "Roll numbers 1 to 4. The teacher ticks each slip: roll 2 has two ticks, roll 3 has none." },
  { big: "🍬", t: "Candy in cups", d: "Cups 1 to 4, one candy per number. A cup with 2 candies and an empty cup." },
  { big: "🔑", t: "Hotel keys", d: "Rooms 1 to 4. Key 2 was handed out twice and key 3 was never collected." },
];

const BUGS = [
  { title: "One box short", bad: "count has n boxes", good: "count has n + 1 boxes", why: "Numbers go up to n, so box n must exist. With n boxes, the last one is count[n - 1] and count[n] is past the end." },
  { title: "Boxes not emptied", bad: "int count[5];  (then count)", good: "set every box to 0 first", why: "A new C array holds leftover garbage, so counts start at random numbers. On LeetCode, calloc gives boxes that start at 0." },
  { title: "Checking box 0", bad: "for (v = 0; v <= n; v++)", good: "for (v = 1; v <= n; v++)", why: "Box 0 is never used, so it is always 0 and missing comes out as 0. Stopping at v < n skips box n instead." },
];

const TONE = {
  unused: "border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-600 dark:bg-slate-800",
  one: "border-emerald-500 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  dup: "border-amber-500 bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  missing: "border-red-500 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

const toneOf = (box: number, v: number): keyof typeof TONE => (box === 0 ? "unused" : v === 2 ? "dup" : v === 0 ? "missing" : "one");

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

export default function SetMismatchPage() {
  return (
    <DsaLessonLayout
      step="dsa-set-mismatch"
      intro="One number came twice and one never came. Give every number its own box, put a mark in it each time you see it, then read off the box with 2 and the box with 0."
      minutes={20}
      toc={TOC}
    >
      <section>
        <SectionHead n={1} id="problem" title="Read the problem" />
        <div className="mt-6 rounded-2xl border bg-card p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Problem</p>
          <p className="mt-2 text-[17px] font-semibold leading-relaxed">
            <code className="font-mono">nums</code> should hold every number from 1 to n once. By mistake, one number is there twice, so another one is
            missing. Return the duplicate and the missing number.
          </p>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/40">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Example</span>
            <span className="font-mono text-[13px] font-semibold text-emerald-900 dark:text-emerald-200">nums = {"{1, 2, 2, 4}"} → [2, 3]</span>
          </p>
          <p className="mt-3 text-sm text-muted-foreground">n = 4, so 1, 2, 3, 4 should be there. 2 came twice and 3 never came.</p>
        </div>
        <DataTable
          head={["", "What", "For the example"]}
          rows={[
            ["Input", "nums: n numbers, each from 1 to n", "{1, 2, 2, 4}   n = 4"],
            ["Output", "two numbers: [duplicate, missing]", "[2, 3]"],
            ["Extra room", "n + 1 boxes to count in", "count[0..4]"],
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
              <span aria-hidden="true">#</span> Hashing
            </span>
            <span className="text-base font-bold">Jump straight to an item by its key.</span>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            Here the key is the number itself: the number 3 goes straight to box 3, like going straight to locker number 3. A plain array of counts is the
            simplest hash table there is.
          </p>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Clues in this question</p>
          <Chips items={CLUES} cls="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Not needed here</p>
          <Chips items={NOT_NEEDED} cls="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400" />
        </div>
        <Tip>nums is not sorted. {"{3, 2, 3, 4, 6, 5}"} is a valid input: the two 3s are not next to each other, and the missing number is 1.</Tip>
      </section>

      <section>
        <SectionHead n={2} id="real-life" title="Where you see it in real life" />
        <P>
          Think of 4 cups numbered 1 to 4. For each number in the list, drop one candy into the cup with that number. Then look inside the cups.
        </P>
        <Figure
          src="/dsa/set-mismatch/cups.svg"
          alt="Four cups numbered 1 to 4. The numbers 1, 2, 2, 4 each drop a candy into their cup. Cup 1 has 1 candy, cup 2 has 2 candies (the duplicate), cup 3 is empty (the missing number), cup 4 has 1 candy."
          caption="The cup with 2 candies is the duplicate. The empty cup is the missing number."
          wide
        />
        <Cards items={REAL_LIFE} />
        <KeyIdea title="How do we know which numbers to expect?">
          From the length. The problem promises that n numbers should be exactly 1 to n. So n = 4 means 1, 2, 3, 4 should be there, and we make one box for
          each before we look at nums. The boxes tell us what really came.
        </KeyIdea>
      </section>

      <section>
        <SectionHead n={3} id="picture" title="Picture it" />
        <P>Make boxes 0 to n, all empty. For each number in nums, add 1 to its box. Here are the boxes after reading {"{1, 2, 2, 4}"}:</P>
        <div data-testid="count-picture" className="mt-6 overflow-x-auto rounded-2xl border bg-slate-50 p-4 sm:p-5 dark:bg-slate-900/40">
          <div className="flex gap-2 sm:gap-4">
            {COUNT.map((v, box) => (
              <div key={box} className="flex w-14 shrink-0 flex-col items-center gap-1.5 sm:w-20">
                <span className="font-mono text-sm font-bold text-slate-500">box {box}</span>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-xl font-extrabold sm:h-16 sm:w-16 sm:text-2xl ${TONE[toneOf(box, v)]}`}>
                  {v}
                </div>
                <span
                  className={`text-center text-[12px] font-bold ${box === 0 ? "text-slate-400" : v === 2 ? "text-amber-700 dark:text-amber-400" : v === 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}
                >
                  {box === 0 ? "not used" : v === 2 ? "duplicate" : v === 0 ? "missing" : "OK"}
                </span>
              </div>
            ))}
          </div>
        </div>
        <KeyIdea>
          A box with 2 means that number came twice. A box with 0 means it never came. Every other box has exactly 1. Box 0 is never used, so the box number
          always matches the real number: 3 lives in box 3.
        </KeyIdea>
      </section>

      <section>
        <SectionHead n={4} id="code" title="Code it" />
        <PlainSteps
          title="The plan"
          steps={[
            "Make n + 1 boxes and set each one to 0.",
            "First loop: read each number x in nums and add 1 to box x.",
            "Second loop: open boxes 1 to n. A 2 is the duplicate, a 0 is the missing number.",
          ]}
        />
        <div className="mt-6">
          <CodeBlock file="set_mismatch.c · C" code={SET_MISMATCH} copy run={SET_MISMATCH_RUN} />
        </div>
        <TraceStepThrough
          title="Trace: {1, 2, 2, 4}"
          head={["Step", "Look at", "Boxes 1 2 3 4", "What happened"]}
          hot={2}
          rows={[
            ["start", "–", "0 0 0 0", "all boxes empty"],
            ["i = 0", "nums[0] = 1", "1 0 0 0", "mark in box 1"],
            ["i = 1", "nums[1] = 2", "1 1 0 0", "mark in box 2"],
            ["i = 2", "nums[2] = 2", "1 2 0 0", "box 2 again"],
            ["i = 3", "nums[3] = 4", "1 2 0 1", "mark in box 4"],
            ["v = 1", "count[1] = 1", "1 2 0 1", "normal"],
            ["v = 2", "count[2] = 2", "1 2 0 1", "dup = 2"],
            ["v = 3", "count[3] = 0", "1 2 0 1", "missing = 3"],
            ["v = 4", "count[4] = 1", "1 2 0 1", "normal"],
          ]}
          doneNote="The first loop ran n = 4 times to fill the boxes; the second ran 4 times to read them. Answer: [2, 3]."
        />
        <Tip title="On LeetCode">
          The function is int* findErrorNums(int* nums, int numsSize, int* returnSize). numsSize is only known when it runs, so make the boxes with calloc (it
          sets every box to 0 for you), and set *returnSize = 2 because you always return two numbers.
        </Tip>
        <div className="mt-4">
          <CodeBlock file="leetcode_645.c · C" code={LEETCODE} copy />
        </div>
      </section>

      <section>
        <SectionHead n={5} id="first-try" title="A first try that breaks" />
        <P>
          A natural first try is the neighbours pattern from step 5: find two equal numbers side by side, and guess that the missing one is the next number. It
          looks reasonable, but it breaks in four places.
        </P>
        <div className="mt-6">
          <CodeBlock file="first_try.c · C" code={FIRST_TRY} />
        </div>
        <DataTable
          head={["Problem", "Example", "Why it's wrong"]}
          rows={[
            ["Assumes nums is sorted", "{3, 2, 3, 4, 6, 5}", "the two 3s are not neighbours, so nothing is found"],
            ["Missing = dup + 1", "{2, 2}", "missing is 1, not 3"],
            ["Writes ans[i] and ans[i + 1]", "i = 3", "ans has only 2 boxes: writes past the end"],
            ["*returnSize = 2 * numsSize", "n = 4 gives 8", "you always return 2 numbers"],
          ]}
          hot={2}
        />
        <KeyIdea>
          Counting doesn&apos;t care about order or about where the numbers sit. Each number goes straight to its own box, so the duplicate and the missing
          number both show up, wherever they are.
        </KeyIdea>
      </section>

      <section>
        <SectionHead n={6} id="how-much-work" title="How much work is it?" />
        <Cards
          items={[
            { big: "O(n)", t: "Time", d: "Two walks: one over nums to fill the boxes, one over the boxes to read them. 2n steps is still O(n)." },
            { big: "O(n)", t: "Space", d: "The count array has n + 1 boxes, so extra memory grows with n." },
          ]}
          cols={2}
        />
        <P>
          This is the first lesson that trades memory for simplicity: Max Consecutive Ones needed just two counters, O(1). There is an O(1)-space trick that
          marks numbers inside nums itself, but it changes the input, and the boxes are easier to read.
        </P>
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
        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/30">
          <p className="text-lg font-bold">Challenge: find every missing number</p>
          <p className="mt-1 text-[15px] text-slate-700 dark:text-slate-300">
            {"{4, 3, 2, 7, 8, 2, 3, 1}"} → 5 and 6. Now several numbers can be missing. Same boxes, same two loops.
          </p>
          <details data-testid="challenge-answer" className="group mt-4 rounded-xl border border-blue-200 bg-background dark:border-blue-900">
            <summary className="cursor-pointer list-none px-5 py-3.5 font-bold text-blue-700 marker:hidden dark:text-blue-300 [&::-webkit-details-marker]:hidden">
              <span className="mr-2 inline-block transition-transform group-open:rotate-90" aria-hidden="true">▸</span>
              Show one answer
            </summary>
            <div className="border-t border-blue-100 p-4 dark:border-blue-900">
              <p className="mb-3 text-[15px] text-slate-700 dark:text-slate-300">
                Fill the boxes exactly as before. In the second loop, print every box that holds 0 instead of keeping just one.
              </p>
              <CodeBlock file="all_missing.c · C" code={ALL_MISSING_RUN} copy run={ALL_MISSING_RUN} />
            </div>
          </details>
        </div>
      </section>
    </DsaLessonLayout>
  );
}
