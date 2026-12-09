// Self-check for the stage 12 (Allure reports) report and repo checks. Run: npx tsx scripts/alr-selfcheck.ts
import assert from "node:assert/strict";
import { evaluateAllureReport } from "@/lib/alr-report";
import { evaluateAllureRepo } from "@/lib/alr-repo-scan";

// Shaped like a real allure-playwright 3.16 + Playwright 1.65 JSON report: labels arrive as attachments.
const meta = (labels: Record<string, string>) =>
  Object.entries(labels).map(([name, value]) => ({
    name: "Allure Metadata (metadata)",
    contentType: "application/vnd.allure.message+json",
    body: Buffer.from(JSON.stringify({ type: "metadata", data: { labels: [{ name, value }] } })).toString("base64"),
  }));
const test = (title: string, attachments: unknown[], steps: unknown[]) => ({
  title, line: 1,
  tests: [{ projectName: "chromium", status: "expected", expectedStatus: "passed", annotations: [], results: [{ status: "passed", workerIndex: 0, duration: 900, startTime: "2026-12-09T10:00:01Z", attachments, steps }] }],
});
const rep = (specs: unknown[]) => ({ stats: { startTime: "2026-12-09T10:00:00Z" }, suites: [{ title: "checkout.spec.ts", file: "checkout.spec.ts", specs }] });

const good = evaluateAllureReport(rep([
  test("coupon", [...meta({ epic: "Shop", feature: "Checkout", story: "Apply a coupon", severity: "critical", owner: "qa-team" }), { name: "receipt", contentType: "image/png", body: "eA==" }],
    [{ title: "Place the order", steps: [{ title: "Pay", steps: [] }] }]),
]));
for (const [k, v] of Object.entries(good.checks)) assert.ok(v.ok, `${k}: ${v.message}`);
assert.equal(good.tests, 1);

const bare = evaluateAllureReport(rep([test("plain", [], [{ title: "flat", steps: [] }])]));
assert.ok(Object.values(bare.checks).every((c) => !c.ok));
const partial = evaluateAllureReport(rep([test("half", meta({ epic: "Shop", severity: "minor" }), [])]));
assert.match(partial.checks["alr-labels"].message, /feature and story/);
assert.ok(!partial.checks["alr-severity"].ok);

const files: Record<string, string> = {
  "playwright.config.ts": "export default defineConfig({ reporter: [['list'], ['allure-playwright', { resultsDir: 'allure-results' }]] });",
  ".gitignore": "node_modules\n/allure-results/\nallure-report\n",
  ".github/workflows/e2e.yml": "jobs:\n  e2e:\n    steps:\n      - run: npx playwright test\n      - run: npx allure generate allure-results -o allure-report\n        if: always()\n",
};
const snap = (f: Record<string, string>) => ({ paths: Object.keys(f), read: async (p: string) => f[p] ?? null });
(async () => {
  const ok = await evaluateAllureRepo(snap(files) as never);
  for (const [k, v] of Object.entries(ok)) assert.ok(v.ok, `${k}: ${v.message}`);
  const wrong = await evaluateAllureRepo(snap({
    "playwright.config.ts": "// reporter: 'allure-playwright'\nexport default defineConfig({ reporter: 'html' });",
    ".gitignore": "allure-report\n",
    "allure-results/abc-result.json": "{}",
    ".github/workflows/e2e.yml": "steps:\n  - run: npx playwright test\n  # - run: npx allure generate\n",
  }) as never);
  assert.ok(!wrong["repo-alr-reporter"].ok && !wrong["repo-alr-ignore"].ok && !wrong["repo-alr-ci"].ok);
  console.log("alr self-check passed");
})();
