import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { TIMEOUTS, getAssignmentForUser } from "@/lib/assignments";
import { PLAYWRIGHT } from "@/lib/tools";
import { AnnCard } from "../annotations/_components/ann-card";
import { Code, type Piece } from "../annotations/_components/code-lines";

export const metadata: Metadata = {
  title: "Playwright timeouts – test, expect, global, action, navigation and fixture timeouts",
  description:
    "Playwright timeouts with examples: the 30 s test timeout, the 5 s expect timeout, test.slow() and test.setTimeout(), global, action and navigation timeouts, beforeAll hooks and fixtures with their own timeout, and how to read each timeout error.",
  alternates: { canonical: "/testing/timeouts" },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 10 – Timeouts", board B.

type Kind = { t: string; tone: string; when: string; code: Piece[][] };
const SLATE = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
const PURPLE = "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300";
const AMBER = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
const GREEN = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";
const BLUE = "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
const RED = "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";

// Defaults and options from playwright.dev/docs/test-timeouts.
const GLANCE: [string, string, string, string][] = [
  ["Test", "30 s", "timeout: 60_000", "test.setTimeout(120_000)"],
  ["Expect", "5 s", "expect: { timeout: 10_000 }", "toBeVisible({ timeout: 10_000 })"],
  ["Global", "none", "globalTimeout: 3_600_000", "–"],
  ["Action", "none", "use: { actionTimeout: 10_000 }", "click({ timeout: 10_000 })"],
  ["Navigation", "none", "use: { navigationTimeout: 30_000 }", "goto('/', { timeout: 30_000 })"],
  ["beforeAll / afterAll", "30 s", "–", "test.setTimeout(60_000) in the hook"],
  ["Fixture", "shares the test's", "–", "[fn, { timeout: 60_000 }]"],
];

const KINDS: Kind[] = [
  {
    t: "Test timeout · 30 s",
    tone: PURPLE,
    when: "Every test gets 30 seconds by default. The clock covers the test, its beforeEach hooks and fixture setup. Teardown and afterEach get a second budget of the same size.",
    code: [
      [["export default", "k"], [" defineConfig({"]],
      [["  timeout", "k"], [": 120_000,"]],
      [["});"]],
    ],
  },
  {
    t: "Slow tests",
    tone: AMBER,
    when: "Give one test more time. test.slow() triples the timeout; test.setTimeout() sets an exact number.",
    code: [
      [["test", "k"], ["("], ["'slow test'", "s"], [", async ({ page }) => {"]],
      [["  test.slow", "k"], ["();  "], ["// 3x the timeout", "c"]],
      [["});"]],
      [["test", "k"], ["("], ["'very slow test'", "s"], [", async ({ page }) => {"]],
      [["  test.setTimeout", "k"], ["(120_000);"]],
      [["});"]],
    ],
  },
  {
    t: "From a hook",
    tone: SLATE,
    when: "A beforeEach can extend the timeout for every test it runs before, using testInfo.",
    code: [
      [["test.beforeEach", "k"], ["(async ({ page }, testInfo) => {"]],
      [["  "], ["// Extend timeout for all tests running this hook by 30 seconds.", "c"]],
      [["  testInfo.setTimeout", "k"], ["(testInfo.timeout + 30_000);"]],
      [["});"]],
    ],
  },
  {
    t: "Expect timeout · 5 s",
    tone: GREEN,
    when: "Auto-retrying assertions like toHaveText retry for 5 seconds, separately from the test timeout. Raise it for the whole run, or for one assertion.",
    code: [
      [["export default", "k"], [" defineConfig({ "], ["expect", "k"], [": { timeout: 10_000 } });"]],
      [[""]],
      [["await expect", "k"], ["(locator).toHaveText("], ["'hello'", "s"], [", { timeout: 10_000 });"]],
    ],
  },
  {
    t: "Global timeout · none",
    tone: RED,
    when: "A limit for the whole run. There's none by default, so a stuck run can hold CI for hours. One hour is a sensible start.",
    code: [
      [["export default", "k"], [" defineConfig({"]],
      [["  globalTimeout", "k"], [": 3_600_000,  "], ["// 1 hour", "c"]],
      [["});"]],
    ],
  },
  {
    t: "Action & navigation",
    tone: BLUE,
    when: "No limit by default: an action or goto waits until the test timeout ends. You rarely need these; a flaky test usually needs a better wait instead.",
    code: [
      [["use", "k"], [": { actionTimeout: 10 * 1000, navigationTimeout: 30 * 1000 },"]],
      [[""]],
      [["await page.goto("], ["'https://playwright.dev'", "s"], [", { timeout: 30000 });"]],
      [["await page.getByText("], ["'Get Started'", "s"], [").click({ timeout: 10000 });"]],
    ],
  },
  {
    t: "beforeAll / afterAll",
    tone: SLATE,
    when: "These hooks have their own timeout, 30 s by default, and don't share time with any test. Change it inside the hook.",
    code: [
      [["test.beforeAll", "k"], ["(async () => {"]],
      [["  "], ["// Set timeout for this hook.", "c"]],
      [["  test.setTimeout", "k"], ["(60000);"]],
      [["});"]],
    ],
  },
  {
    t: "Fixture timeout",
    tone: AMBER,
    when: "A fixture shares the test's timeout by default. A slow fixture, often a worker-scoped one, can have its own.",
    code: [
      [["const", "k"], [" test = base.extend<{ slowFixture: string }>({"]],
      [["  slowFixture: ["], ["async", "k"], [" ({}, use) => {"]],
      [["    "], ["// ... perform a slow operation ...", "c"]],
      [["    await use", "k"], ["("], ["'hello'", "s"], [");"]],
      [["  }, { "], ["timeout", "k"], [": 60_000 }]"]],
      [["});"]],
    ],
  },
];

const ERRORS: [string, string][] = [
  ["Test timeout of 30000ms exceeded.", "The whole test ran out of time. Use test.slow() or test.setTimeout(), or find the step that hangs."],
  ["- expect.toHaveText with timeout 5000ms", "One assertion gave up after 5 s. Pass { timeout } to it, or raise expect.timeout in the config."],
  ["Timed out waiting 3600s for the test suite to run", "The global timeout stopped the whole run. Tests after it are reported as skipped."],
];

const NOTES = [
  "A bigger timeout hides slowness; it doesn't fix it. Raise a timeout only where the app is slow on purpose (an export, a report).",
  "test.slow() keeps your config in charge: if the test timeout changes, slow tests still get three times it.",
  "Set a global timeout in CI so a stuck run fails in an hour, not after the CI provider's limit.",
];

const HOW = [
  ["1. Wait for slow steps", "The sales report takes 7 s and the export 35 s. Raise the expect timeout and the test timeout so both pass."],
  ["2. Set a global timeout", "Add globalTimeout to the config, run with --reporter=json and upload results.json."],
  ["3. Config and a slow fixture", "Set timeout, expect.timeout, actionTimeout and navigationTimeout; sign in from a fixture with its own timeout. Push and check the repo."],
];

export default async function TimeoutsPage() {
  const { userId } = await auth();
  const assignment = userId ? await getAssignmentForUser(userId, TIMEOUTS, PLAYWRIGHT).catch(() => null) : null;

  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-16 top-24 h-72 w-72 rounded-full bg-purple-200/60 blur-2xl dark:bg-purple-900/20" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-4 py-12 md:px-8 md:py-16">
          <div className="min-w-0 max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/testing" className="hover:text-foreground">Testing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-foreground">Timeouts</span>
            </nav>
            <span className="mt-5 inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              Stage 10 · Advanced · Playwright only
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Timeouts</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Know which clock stopped your test: the 30-second test timeout, the 5-second expect timeout, or a global, action, navigation or fixture
              timeout. Then give slow steps the time they need, and no more.
            </p>
            <p className="mt-6 text-sm font-medium text-muted-foreground">
              What you will practise: timeout · expect.timeout · test.slow · test.setTimeout · globalTimeout · actionTimeout · fixture timeouts
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              test.slow() first appeared in{" "}
              <Link href="/testing/annotations" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 4, Annotations</Link>; fixtures in{" "}
              <Link href="/testing/fixtures-advanced" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 6, Advanced fixtures</Link>.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-row flex-wrap gap-3 p-0 lg:mt-12 lg:flex-col" aria-label="Topics covered">
            {["timeout", "expect.timeout", "test.slow()", "globalTimeout", "actionTimeout"].map((t) => (
              <li key={t} className="inline-flex items-center rounded-full border bg-card px-4 py-2 font-mono text-sm font-semibold">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 md:px-8">
        <AnnCard slug="timeouts" signedIn={Boolean(userId)} assignment={assignment} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="glance">
        <h2 id="glance" className="text-3xl font-extrabold tracking-tight">Timeouts at a glance</h2>
        <p className="mt-2 text-muted-foreground">Each timeout, its default, and where to change it.</p>
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
          <table data-testid="timeouts-table" className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted-foreground dark:bg-slate-900/40">
              <tr>
                {["Timeout", "Default", "In the config", "For one test or call"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GLANCE.map(([name, def, cfg, one]) => (
                <tr key={name} className="border-t">
                  <th scope="row" className="px-4 py-3 font-bold">{name}</th>
                  <td className="px-4 py-3">{def}</td>
                  <td className="px-4 py-3 font-mono text-[13px]">{cfg}</td>
                  <td className="px-4 py-3 font-mono text-[13px]">{one}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="kinds">
        <h2 id="kinds" className="text-3xl font-extrabold tracking-tight">Every timeout, with code</h2>
        <p className="mt-2 text-muted-foreground">Everything on Playwright’s timeouts page, with when to use it.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {KINDS.map((k) => (
            <article key={k.t} data-testid="timeout-kind" className="min-w-0 rounded-2xl border bg-card p-6">
              <h3 className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${k.tone}`}>{k.t}</h3>
              <p className="mt-3 text-[15px] text-muted-foreground">{k.when}</p>
              <Code lines={k.code} />
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30">
          <h3 className="font-bold text-red-800 dark:text-red-300">Read the error: which clock stopped?</h3>
          <dl className="mt-4 space-y-4">
            {ERRORS.map(([msg, what]) => (
              <div key={msg}>
                <dt className="break-words font-mono text-[13px] font-semibold text-red-800 dark:text-red-300">{msg}</dt>
                <dd className="mt-1 text-sm text-red-900/90 dark:text-red-200/90">{what}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/40">
          <h3 className="font-bold text-blue-800 dark:text-blue-300">Good to know</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-blue-900/90 dark:text-blue-200/90">
            {NOTES.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <div className="rounded-2xl border bg-slate-50 p-8 dark:bg-slate-900/40">
          <h2 className="text-xl font-extrabold">How the assignment works</h2>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            {HOW.map(([h, d]) => (
              <div key={h}>
                <h3 className="text-[15px] font-bold text-purple-700 dark:text-purple-300">{h}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
