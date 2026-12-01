// Checks a learner's Playwright JSON report for the timeouts assignment (stage 10). Pure: no I/O.
// The report builder lab is slow on purpose: its report takes 7 s (past the 5 s expect timeout) and its
// export takes 35 s (past the 30 s test timeout), so a passing test that waited that long proves the
// learner raised the right timeout. The run's global timeout is read from the report's config.

import { flattenReport, type FlatTest, type ReportCheck } from "@/lib/ann-report";

export type TimeoutsReportStep = "tmo-expect" | "tmo-test" | "tmo-global";
export type TimeoutsReportResult = { checks: Record<TimeoutsReportStep, ReportCheck>; tests: number; startTime: Date | null };

export const EXPECT_DEFAULT_MS = 5_000;
export const TEST_DEFAULT_MS = 30_000;
export const REPORT_MS = 7_000; // the lab's sales report
export const EXPORT_MS = 35_000; // the lab's export

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const passed = (t: FlatTest) => t.status === "expected" && t.lastResult === "passed";
const sec = (ms: number) => `${Math.round(ms / 100) / 10} s`;

export function evaluateTimeoutsReport(report: unknown): TimeoutsReportResult {
  const tests = flattenReport(report);
  const root = obj(report);
  const start = obj(root.stats).startTime;
  const startTime = typeof start === "string" && !Number.isNaN(Date.parse(start)) ? new Date(start) : null;
  const ok = tests.filter(passed);
  const timedOut = tests.find((t) => t.lastResult === "timedOut");

  // 1) An assertion waited past the 5 s expect timeout: a passing test that waited for the 7 s report.
  const waited = ok.find((t) => t.durationMs >= REPORT_MS - 500 && t.durationMs < TEST_DEFAULT_MS);
  const expectCheck: ReportCheck = waited
    ? { ok: true, message: `“${waited.title}” passed after ${sec(waited.durationMs)}: its assertion waited past the 5 s default.` }
    : { ok: false, message: "No passing test waited for the 7 s sales report. Click Build report, then expect report-status toHaveText('Report ready', { timeout: 10_000 })." };

  // 2) A test ran past the 30 s test timeout and still passed (test.slow() or test.setTimeout).
  const long = ok.find((t) => t.durationMs > TEST_DEFAULT_MS);
  const testCheck: ReportCheck = long
    ? { ok: true, message: `“${long.title}” passed after ${sec(long.durationMs)}, past the 30 s default test timeout.` }
    : timedOut
      ? { ok: false, message: `“${timedOut.title}” timed out. Give it more time with test.slow() or test.setTimeout(60_000), and raise the timeout on its assertion too.` }
      : { ok: false, message: "No passing test ran past 30 s. Export the CSV (35 s) in a test with test.slow() and wait for Export finished." };

  // 3) The run had a global timeout (config.globalTimeout > 0; Playwright's default is none).
  const global = Number(obj(root.config).globalTimeout) || 0;
  const globalCheck: ReportCheck =
    global > 0
      ? { ok: true, message: `The run had a global timeout of ${Math.round(global / 60_000)} min.` }
      : { ok: false, message: "This run had no global timeout. Add globalTimeout: 3_600_000 (or less) to playwright.config.ts and run again." };

  return { checks: { "tmo-expect": expectCheck, "tmo-test": testCheck, "tmo-global": globalCheck }, tests: tests.length, startTime };
}
