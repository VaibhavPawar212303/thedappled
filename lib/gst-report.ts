// Checks a learner's Playwright JSON report for the global setup & teardown assignment (stage 11). Pure: no I/O.
// The JSON report doesn't list project dependencies, so the order is read from when each project's tests
// ran: a setup project finishes before another project starts, and a teardown project starts after the
// others finish. Setup and teardown projects are recognised by name or file ("setup", "teardown"/"cleanup").

import { flattenReport, type FlatTest, type ReportCheck } from "@/lib/ann-report";

export type GlobalSetupReportStep = "gst-setup" | "gst-teardown";
export type GlobalSetupReportResult = { checks: Record<GlobalSetupReportStep, ReportCheck>; tests: number; startTime: Date | null };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const SLACK_MS = 500; // clock rounding between workers
const SETUP_RE = /setup/i;
const TEARDOWN_RE = /teardown|cleanup|clean-up/i;

type Span = { name: string; start: number; end: number; passed: boolean; tests: FlatTest[] };

export function evaluateGlobalSetupReport(report: unknown): GlobalSetupReportResult {
  const tests = flattenReport(report);
  const start = obj(obj(report).stats).startTime;
  const startTime = typeof start === "string" && !Number.isNaN(Date.parse(start)) ? new Date(start) : null;

  // One time span per project, from the tests that actually ran.
  const byProject = new Map<string, FlatTest[]>();
  for (const t of tests) if (t.startMs !== null && t.status !== "skipped") byProject.set(t.project, [...(byProject.get(t.project) ?? []), t]);
  const spans: Span[] = [...byProject].map(([name, ts]) => ({
    name,
    tests: ts,
    start: Math.min(...ts.map((t) => t.startMs!)),
    end: Math.max(...ts.map((t) => t.startMs! + t.durationMs)),
    passed: ts.every((t) => t.status === "expected" || t.status === "flaky"),
  }));
  const looks = (s: Span, re: RegExp) => re.test(s.name) || s.tests.some((t) => re.test(t.file));
  const setups = spans.filter((s) => looks(s, SETUP_RE) && !looks(s, TEARDOWN_RE));
  const teardowns = spans.filter((s) => looks(s, TEARDOWN_RE));
  const mains = spans.filter((s) => !setups.includes(s) && !teardowns.includes(s));
  const label = (s: Span) => `“${s.name || "default"}”`;

  // 1) A setup project finished, and passed, before every other project started.
  let setup: ReportCheck;
  const firstSetup = setups.find((s) => mains.length && mains.every((m) => m.start >= s.end - SLACK_MS));
  if (!setups.length) setup = { ok: false, message: "No setup project in this run. Add { name: 'setup', testMatch: /global\\.setup\\.ts/ } and make your projects depend on it." };
  else if (!mains.length) setup = { ok: false, message: `Only the setup project ran. Add a project with dependencies: ['${setups[0].name}'] and run the whole suite.` };
  else if (!firstSetup) setup = { ok: false, message: `${label(setups[0])} ran at the same time as your tests. Add dependencies: ['${setups[0].name}'] to every other project.` };
  else if (!firstSetup.passed) setup = { ok: false, message: `${label(firstSetup)} ran first but failed. Fix the setup test and run again.` };
  else setup = { ok: true, message: `${label(firstSetup)} finished before ${mains.map(label).join(", ")} started.` };

  // 2) A teardown project started after every other (non-setup) project finished.
  let teardown: ReportCheck;
  const lastTeardown = teardowns.find((t) => mains.length && mains.every((m) => t.start >= m.end - SLACK_MS));
  if (!teardowns.length) teardown = { ok: false, message: "No teardown project in this run. Give the setup project teardown: 'cleanup' and add { name: 'cleanup', testMatch: /global\\.teardown\\.ts/ }." };
  else if (!lastTeardown) teardown = { ok: false, message: `${label(teardowns[0])} ran before your tests finished. Name it in the setup project's teardown option instead of running it on its own.` };
  else if (!lastTeardown.passed) teardown = { ok: false, message: `${label(lastTeardown)} ran last but failed. Fix the teardown test and run again.` };
  else teardown = { ok: true, message: `${label(lastTeardown)} started after ${mains.map(label).join(", ")} finished.` };

  return { checks: { "gst-setup": setup, "gst-teardown": teardown }, tests: tests.length, startTime };
}
