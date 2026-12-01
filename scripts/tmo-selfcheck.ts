// Self-check for the stage 10 (timeouts) report and repo checks. Run: npx tsx scripts/tmo-selfcheck.ts
import assert from "node:assert/strict";
import { evaluateTimeoutsReport } from "@/lib/tmo-report";
import { evaluateTimeoutsRepo } from "@/lib/tmo-repo-scan";

const T = (title: string, duration: number, status = "passed") => ({
  title, line: 1, tests: [{ projectName: "chromium", status: status === "passed" ? "expected" : "unexpected", expectedStatus: "passed", annotations: [], results: [{ status, workerIndex: 0, duration }] }],
});
const good = {
  config: { globalTimeout: 3_600_000 },
  stats: { startTime: "2026-12-01T10:00:00Z" },
  suites: [{ file: "lab.spec.ts", title: "lab.spec.ts", specs: [T("builds the report", 7_400), T("exports the CSV", 36_200), T("signs in", 3_300)] }],
};
const r = evaluateTimeoutsReport(good);
for (const [k, v] of Object.entries(r.checks)) assert.ok(v.ok, `${k}: ${v.message}`);

const bad = evaluateTimeoutsReport({ config: { globalTimeout: 0 }, suites: [{ file: "a.spec.ts", specs: [T("report", 5_100, "failed"), T("export", 30_050, "timedOut")] }] });
assert.ok(!bad.checks["tmo-expect"].ok && !bad.checks["tmo-test"].ok && !bad.checks["tmo-global"].ok);
assert.match(bad.checks["tmo-test"].message, /timed out/);

const files: Record<string, string> = {
  "playwright.config.ts": "export default defineConfig({\n  timeout: 60_000,\n  globalTimeout: 3_600_000,\n  expect: { timeout: 10_000 },\n  use: { baseURL: process.env.BASE_URL, actionTimeout: 10_000, navigationTimeout: 30_000 },\n});",
  "tests/fixtures.ts": "export const test = base.extend<{ signedIn: Page }>({\n  signedIn: [async ({ page }, use) => {\n    await page.getByTestId('sign-in').click();\n    await use(page);\n  }, { timeout: 20_000 }],\n});",
};
const snap = (f: Record<string, string>) => ({ paths: Object.keys(f), read: async (p: string) => f[p] ?? null });
(async () => {
  const ok = await evaluateTimeoutsRepo(snap(files) as never);
  for (const [k, v] of Object.entries(ok)) assert.ok(v.ok, `${k}: ${v.message}`);
  // Only expect.timeout and globalTimeout: the test timeout is missing.
  const noTest = await evaluateTimeoutsRepo(snap({ ...files, "playwright.config.ts": "defineConfig({ globalTimeout: 1, expect: { timeout: 10_000 }, use: { actionTimeout: 1 } })" }) as never);
  assert.ok(!noTest["repo-tmo-config"].ok, noTest["repo-tmo-config"].message);
  assert.ok(!noTest["repo-tmo-use"].ok && /navigationTimeout/.test(noTest["repo-tmo-use"].message));
  // A fixture without its own timeout doesn't count.
  const noFx = await evaluateTimeoutsRepo(snap({ ...files, "tests/fixtures.ts": "base.extend({ signedIn: async ({ page }, use) => { await use(page); } });" }) as never);
  assert.ok(!noFx["repo-tmo-fixture"].ok);
  console.log("tmo self-check passed");
})();
