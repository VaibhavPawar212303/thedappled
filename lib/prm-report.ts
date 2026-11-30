// Checks a learner's Playwright JSON report for the parameterized tests assignment (stage 9).
// Pure: no I/O. Tests made in a loop share the source line of their test() call, which is how
// the report proves that one test was run for many values.

import { flattenReport, type FlatTest, type ReportCheck } from "@/lib/ann-report";

export type ParameterizeReportStep = "prm-loop" | "prm-describe" | "prm-option";
export type ParameterizeReportResult = { checks: Record<ParameterizeReportStep, ReportCheck>; tests: number; startTime: Date | null };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const passed = (t: FlatTest) => t.status === "expected" && t.lastResult === "passed";
const base = (f: string) => f.split("/").pop() || f;

export function evaluateParameterizeReport(report: unknown): ParameterizeReportResult {
  const tests = flattenReport(report);
  const start = obj(obj(report).stats).startTime;
  const startTime = typeof start === "string" && !Number.isNaN(Date.parse(start)) ? new Date(start) : null;

  // Tests per (project, file, line): a loop puts several tests on one line.
  const byLine = new Map<string, FlatTest[]>();
  for (const t of tests) {
    if (!t.line) continue;
    const k = `${t.project}\u0000${t.file}\u0000${t.line}`;
    byLine.set(k, [...(byLine.get(k) ?? []), t]);
  }
  const lines = [...byLine.values()];

  // 1) One test() made 3+ passing tests with different titles.
  const loopList = lines.find((l) => new Set(l.filter(passed).map((t) => `${t.group}\u0000${t.title}`)).size >= 3);
  const biggest = lines.reduce((m, l) => Math.max(m, l.length), 0);
  const loop: ReportCheck = loopList
    ? { ok: true, message: `Line ${loopList[0].line} of ${base(loopList[0].file)} made ${loopList.filter(passed).length} passing tests, e.g. “${loopList[0].title}”.` }
    : biggest >= 2
      ? { ok: false, message: `Your biggest loop made ${biggest} tests, or some of them failed. Loop over 3+ names and make sure every test passes.` }
      : { ok: false, message: "No test() call made more than one test. Put test() inside for (const { name, expected } of people) { … } with a title built from the value." };

  // 2) A describe per value: tests from one line sit in 2+ different describe blocks.
  const descList = lines.find((l) => new Set(l.filter((t) => t.group).map((t) => t.group)).size >= 2);
  const describe: ReportCheck = descList
    ? { ok: true, message: `${base(descList[0].file)} wraps each value in its own describe block (${[...new Set(descList.map((t) => t.group))].slice(0, 2).map((g) => `“${g}”`).join(", ")}).` }
    : { ok: false, message: "No loop puts a describe block around each value. Inside the loop use test.describe(`greeting ${name}`, () => { test.beforeEach(…); test(…); }) and give each describe a title." };

  // 3) An option fixture: the "person" annotation differs between projects.
  const byProject = new Map<string, Set<string>>();
  for (const t of tests.filter((x) => x.status !== "skipped"))
    for (const a of t.annotations) if (a.type.toLowerCase() === "person" && a.description) byProject.set(t.project, (byProject.get(t.project) ?? new Set<string>()).add(a.description));
  const single = [...byProject].filter(([, v]) => v.size === 1).map(([p, v]) => [p, [...v][0]] as const);
  const distinct = new Set(single.map(([, v]) => v));
  let option: ReportCheck;
  if (!byProject.size) option = { ok: false, message: "No test has a “person” annotation. In the fixture that reads your person option, push { type: 'person', description: person }." };
  else if (byProject.size < 2) option = { ok: false, message: `Only the “${[...byProject.keys()][0] || "default"}” project reported a person. Add a second project with use: { person: 'Bob' }.` };
  else if (distinct.size < 2) option = { ok: false, message: "Every project used the same person. Set the option to a different value in each project." };
  else option = { ok: true, message: `The person option changes per project: ${single.map(([p, v]) => `${p || "default"} → ${v}`).join(", ")}.` };

  return { checks: { "prm-loop": loop, "prm-describe": describe, "prm-option": option }, tests: tests.length, startTime };
}
