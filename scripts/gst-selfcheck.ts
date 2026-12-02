// Self-check for the stage 11 (global setup & teardown) report and repo checks. Run: npx tsx scripts/gst-selfcheck.ts
import assert from "node:assert/strict";
import { evaluateGlobalSetupReport } from "@/lib/gst-report";
import { evaluateGlobalSetupRepo } from "@/lib/gst-repo-scan";

const t0 = Date.parse("2026-12-02T10:00:00Z");
const T = (title: string, project: string, startSec: number, durSec: number, status = "passed") => ({
  title, line: 1, tests: [{ projectName: project, status: status === "passed" ? "expected" : "unexpected", expectedStatus: "passed", annotations: [], results: [{ status, workerIndex: 0, duration: durSec * 1000, startTime: new Date(t0 + startSec * 1000).toISOString() }] }],
});
const rep = (specs: { file: string; specs: unknown[] }[]) => ({ stats: { startTime: new Date(t0).toISOString() }, suites: specs.map((s) => ({ ...s, title: s.file })) });

const good = rep([
  { file: "global.setup.ts", specs: [T("sign in", "setup", 0, 2)] },
  { file: "members.spec.ts", specs: [T("shows the account", "chromium", 2.1, 1), T("lists reports", "chromium", 2.2, 1)] },
  { file: "global.teardown.ts", specs: [T("sign out", "cleanup", 3.4, 1)] },
]);
const r = evaluateGlobalSetupReport(good);
for (const [k, v] of Object.entries(r.checks)) assert.ok(v.ok, `${k}: ${v.message}`);

// No dependencies: setup and tests overlap; teardown ran first.
const bad = evaluateGlobalSetupReport(rep([
  { file: "global.setup.ts", specs: [T("sign in", "setup", 0, 3)] },
  { file: "members.spec.ts", specs: [T("shows the account", "chromium", 0.5, 1)] },
  { file: "global.teardown.ts", specs: [T("sign out", "cleanup", 0.2, 1)] },
]));
assert.ok(!bad.checks["gst-setup"].ok && !bad.checks["gst-teardown"].ok);
assert.ok(!evaluateGlobalSetupReport(rep([{ file: "a.spec.ts", specs: [T("x", "chromium", 0, 1)] }])).checks["gst-setup"].ok);

const files: Record<string, string> = {
  "playwright.config.ts": "export default defineConfig({ projects: [\n { name: 'setup', testMatch: /global\\.setup\\.ts/, teardown: 'cleanup' },\n { name: 'cleanup', testMatch: /global\\.teardown\\.ts/ },\n { name: 'chromium', dependencies: ['setup'], use: { storageState: 'playwright/.auth/user.json' } },\n] });",
  "tests/global.setup.ts": "import { test as setup } from '@playwright/test';\nsetup('sign in', async ({ page }) => {\n  await page.context().storageState({ path: authFile });\n});",
};
const snap = (f: Record<string, string>) => ({ paths: Object.keys(f), read: async (p: string) => f[p] ?? null });
(async () => {
  const ok = await evaluateGlobalSetupRepo(snap(files) as never);
  for (const [k, v] of Object.entries(ok)) assert.ok(v.ok, `${k}: ${v.message}`);
  const wrong = await evaluateGlobalSetupRepo(snap({ ...files, "playwright.config.ts": "defineConfig({ projects: [{ name: 'setup', teardown: 'clean' }, { name: 'chromium', dependencies: ['set-up'] }] })" }) as never);
  assert.ok(!wrong["repo-gst-deps"].ok && !wrong["repo-gst-teardown"].ok && !wrong["repo-gst-state"].ok);
  console.log("gst self-check passed");
})();
