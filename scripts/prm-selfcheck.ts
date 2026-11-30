// Self-check for the stage 9 (parameterized tests) report and repo checks. Run: npx tsx scripts/prm-selfcheck.ts
import assert from "node:assert/strict";
import { evaluateParameterizeReport } from "@/lib/prm-report";
import { evaluateParameterizeRepo } from "@/lib/prm-repo-scan";

const T = (title: string, project: string, line: number, person?: string) => ({
  title, line, tests: [{ projectName: project, status: "expected", expectedStatus: "passed", annotations: person ? [{ type: "person", description: person }] : [], results: [{ status: "passed", workerIndex: 0, duration: 10 }] }],
});
const report = {
  stats: { startTime: "2026-11-30T10:00:00Z" },
  suites: [
    { file: "greet.spec.ts", title: "greet.spec.ts", specs: ["Alice", "Bob", "Charlie"].map((n) => T(`greets ${n}`, "alice", 14)),
      suites: ["Alice", "Bob"].map((n) => ({ title: `greeting ${n}`, specs: [T("shows the heading", "alice", 24)] })) },
    { file: "chat.spec.ts", title: "chat.spec.ts", specs: [T("welcomes", "alice", 4, "Alice"), T("welcomes", "bob", 4, "Bob")] },
  ],
};
const r = evaluateParameterizeReport(report);
assert.ok(r.checks["prm-loop"].ok, r.checks["prm-loop"].message);
assert.ok(r.checks["prm-describe"].ok, r.checks["prm-describe"].message);
assert.ok(r.checks["prm-option"].ok, r.checks["prm-option"].message);
const none = evaluateParameterizeReport({ suites: [{ file: "a.spec.ts", specs: [T("one", "p", 1), T("two", "p", 2)] }] });
assert.ok(!none.checks["prm-loop"].ok && !none.checks["prm-describe"].ok && !none.checks["prm-option"].ok);

const files: Record<string, string> = {
  "playwright.config.ts": "import dotenv from 'dotenv';\ndotenv.config({ path: path.resolve(__dirname, '.env') });\nexport default defineConfig({ use: { baseURL: process.env.BASE_URL }, projects: [ { name: 'alice', use: { person: 'Alice' } }, { name: 'bob', use: { person: 'Bob' } } ] });",
  "tests/fixtures.ts": "export const test = base.extend<TestOptions>({ person: ['John', { option: true }], });",
  "tests/coupons.spec.ts": "import { parse } from 'csv-parse/sync';\nconst records = parse(fs.readFileSync(path.join(__dirname, 'coupons.csv')), { columns: true });\nfor (const rec of records) { test(`c ${rec.code}`, async () => {}); }",
  "tests/coupons.csv": "code,expected\nSAVE10,x",
};
const snap = (f: Record<string, string>) => ({ paths: Object.keys(f), read: async (p: string) => f[p] ?? null });
(async () => {
const ok = await evaluateParameterizeRepo(snap(files) as never);
for (const [k, v] of Object.entries(ok)) assert.ok(v.ok, `${k}: ${v.message}`);
const bad = await evaluateParameterizeRepo(snap({ ...files, ".env": "X=1" }) as never);
assert.ok(!bad["repo-prm-env"].ok);
console.log("prm self-check passed");
})();
