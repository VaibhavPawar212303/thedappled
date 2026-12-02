import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { GLOBAL_SETUP, getAssignmentForUser } from "@/lib/assignments";
import { PLAYWRIGHT } from "@/lib/tools";
import { AnnCard } from "../annotations/_components/ann-card";
import { Code, type Piece } from "../annotations/_components/code-lines";

export const metadata: Metadata = {
  title: "Playwright global setup and teardown – project dependencies, storageState and globalSetup",
  description:
    "Playwright global setup and teardown with examples: a setup project with dependencies, a teardown project, signing in once with storageState, --no-deps, and the globalSetup / globalTeardown config options with environment variables and traces.",
  alternates: { canonical: "/testing/global-setup" },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 11 – Global setup & teardown", board B.

type Kind = { t: string; tone: string; when: string; code: Piece[][] };
const SLATE = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
const PURPLE = "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300";
const AMBER = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
const GREEN = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";
const BLUE = "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
const RED = "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";

// From playwright.dev/docs/test-global-setup-teardown: what each option gives you.
const COMPARE: [string, string, string][] = [
  ["Shows in the HTML report", "Yes", "No"],
  ["Trace recorded", "Yes", "Only if you start tracing yourself"],
  ["Fixtures like page", "Yes", "No"],
  ["Browser", "Launched for you", "browserType.launch() by hand"],
  ["Config options (headless, testIdAttribute…)", "Applied", "Ignored"],
  ["Clean-up", "A teardown project", "globalTeardown"],
];

const KINDS: Kind[] = [
  {
    t: "Project dependencies · recommended",
    tone: PURPLE,
    when: "Make a project that only runs the setup file, and list it in dependencies. Playwright runs it first, and only starts the other projects if it passes.",
    code: [
      [["projects", "k"], [": ["]],
      [["  { name: "], ["'setup'", "s"], [", testMatch: /global\\.setup\\.ts/ },"]],
      [["  {"]],
      [["    name: "], ["'chromium'", "s"], [","]],
      [["    use: { ...devices["], ["'Desktop Chrome'", "s"], ["] },"]],
      [["    dependencies", "k"], [": ["], ["'setup'", "s"], ["],"]],
      [["  },"]],
      [["],"]],
    ],
  },
  {
    t: "global.setup.ts",
    tone: GREEN,
    when: "Setup is an ordinary test, renamed for clarity. It gets fixtures like page, a trace and a line in the HTML report.",
    code: [
      [["import", "k"], [" { test "], ["as", "k"], [" setup } "], ["from", "k"], [" "], ["'@playwright/test'", "s"], [";"]],
      [[""]],
      [["setup", "k"], ["("], ["'create new database'", "s"], [", async ({ }) => {"]],
      [["  console.log("], ["'creating new database...'", "s"], [");"]],
      [["  "], ["// Initialize the database", "c"]],
      [["});"]],
    ],
  },
  {
    t: "Teardown project",
    tone: AMBER,
    when: "Give the setup project a teardown. It runs after every project that depends on setup has finished.",
    code: [
      [["{"]],
      [["  name: "], ["'setup'", "s"], [","]],
      [["  testMatch: /global\\.setup\\.ts/,"]],
      [["  teardown", "k"], [": "], ["'cleanup'", "s"], [","]],
      [["},"]],
      [["{ name: "], ["'cleanup'", "s"], [", testMatch: /global\\.teardown\\.ts/ },"]],
    ],
  },
  {
    t: "global.teardown.ts",
    tone: SLATE,
    when: "Teardown is an ordinary test too. Delete what setup created: the test database, the test users, the uploaded files.",
    code: [
      [["import", "k"], [" { test "], ["as", "k"], [" teardown } "], ["from", "k"], [" "], ["'@playwright/test'", "s"], [";"]],
      [[""]],
      [["teardown", "k"], ["("], ["'delete database'", "s"], [", async ({ }) => {"]],
      [["  console.log("], ["'deleting test database...'", "s"], [");"]],
      [["  "], ["// Delete the database", "c"]],
      [["});"]],
    ],
  },
  {
    t: "Sign in once: storageState",
    tone: BLUE,
    when: "The most common setup. Sign in once, save cookies and localStorage to a file, and start every test from that file. Git-ignore the file.",
    code: [
      [["setup", "k"], ["("], ["'sign in'", "s"], [", async ({ page }) => {"]],
      [["  await page.getByLabel("], ["'User Name'", "s"], [").fill("], ["'tester'", "s"], [");"]],
      [["  "], ["// … sign in …", "c"]],
      [["  await page.context().storageState", "k"], ["({ path: authFile });"]],
      [["});"]],
      [["// in the dependent project", "c"]],
      [["use: { storageState", "k"], [": "], ["'playwright/.auth/user.json'", "s"], [" },"]],
    ],
  },
  {
    t: "Filtering and --no-deps",
    tone: SLATE,
    when: "--grep, --shard, a file or line, and test.only pick the tests; their dependencies and teardown still run. --no-deps skips them all.",
    code: [
      [["npx playwright test --grep @smoke  "], ["# setup and teardown still run", "c"]],
      [["npx playwright test --no-deps      "], ["# skips setup and teardown", "c"]],
    ],
  },
  {
    t: "Option 2: globalSetup",
    tone: RED,
    when: "A function that runs once before all tests, and another after. It works, but has no report entry, no trace and no fixtures, so project dependencies are recommended.",
    code: [
      [["export default", "k"], [" defineConfig({"]],
      [["  globalSetup", "k"], [": require.resolve("], ["'./global-setup'", "s"], ["),"]],
      [["  globalTeardown", "k"], [": require.resolve("], ["'./global-teardown'", "s"], ["),"]],
      [["});"]],
      [["// global-setup.ts", "c"]],
      [["export default", "k"], [" async function globalSetup(config: FullConfig) {"]],
      [["  const { baseURL } = config.projects[0].use;"]],
      [["  const browser = await chromium.launch();  "], ["// by hand", "c"]],
      [["}"]],
    ],
  },
  {
    t: "Pass data with process.env",
    tone: AMBER,
    when: "globalSetup can hand values to tests through environment variables. Objects go in as JSON. They're available inside test(), not at the top of a spec file.",
    code: [
      [["// global-setup.ts", "c"]],
      [["process.env.FOO = "], ["'some data'", "s"], [";"]],
      [["process.env.BAR = JSON.stringify({ some: "], ["'data'", "s"], [" });"]],
      [["// a test", "c"]],
      [["expect", "k"], ["(process.env.FOO).toEqual("], ["'some data'", "s"], [");"]],
      [["const { some } = JSON.parse(process.env.BAR!);"]],
    ],
  },
];

const ORDER: [string, string][] = [
  ["1. setup", "signs in and saves playwright/.auth/user.json"],
  ["2. chromium, firefox…", "start signed in from storageState and run in parallel"],
  ["3. cleanup", "the teardown runs after every project that depends on setup"],
];

const NOTES = [
  "If setup fails, the projects that depend on it don't run: you get one clear failure instead of a hundred confusing ones.",
  "Add playwright/.auth to .gitignore. A saved storageState holds real session cookies.",
  "A failing globalSetup has no trace by default. Start tracing in it and save the trace in a catch block, as the Playwright docs show.",
];

const HOW = [
  ["1. Sign in once", "A setup project signs in to the members area and saves storageState. Your other projects depend on it and start signed in."],
  ["2. Clean up last", "Give the setup project a teardown that signs out. Run with --reporter=json and upload results.json."],
  ["3. Push and check", "The repo check looks for dependencies, a teardown project, and a setup file that saves storageState."],
];

export default async function GlobalSetupPage() {
  const { userId } = await auth();
  const assignment = userId ? await getAssignmentForUser(userId, GLOBAL_SETUP, PLAYWRIGHT).catch(() => null) : null;

  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-16 top-24 h-72 w-72 rounded-full bg-purple-200/60 blur-2xl dark:bg-purple-900/20" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-4 py-12 md:px-8 md:py-16">
          <div className="min-w-0 max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/testing" className="hover:text-foreground">Testing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-foreground">Global setup &amp; teardown</span>
            </nav>
            <span className="mt-5 inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              Stage 11 · Advanced · Playwright only
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Global setup &amp; teardown</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Do the slow, shared work once: sign in, create test data, seed a database. A setup project runs before your tests, a teardown project
              cleans up after them, and the report shows both.
            </p>
            <p className="mt-6 text-sm font-medium text-muted-foreground">
              What you will practise: project dependencies · teardown · test as setup · storageState · --no-deps · globalSetup · process.env
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Projects first appeared in{" "}
              <Link href="/testing/cross-browser" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 5, Cross-browser</Link>; worker fixtures in{" "}
              <Link href="/testing/fixtures-advanced" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 6, Advanced fixtures</Link>.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-row flex-wrap gap-3 p-0 lg:mt-12 lg:flex-col" aria-label="Topics covered">
            {["dependencies", "teardown", "storageState", "--no-deps", "globalSetup"].map((t) => (
              <li key={t} className="inline-flex items-center rounded-full border bg-card px-4 py-2 font-mono text-sm font-semibold">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 md:px-8">
        <AnnCard slug="global-setup" signedIn={Boolean(userId)} assignment={assignment} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="compare">
        <h2 id="compare" className="text-3xl font-extrabold tracking-tight">Project dependencies or globalSetup?</h2>
        <p className="mt-2 text-muted-foreground">Both run code once before your tests. Project dependencies give you more, so Playwright recommends them.</p>
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
          <table data-testid="compare-table" className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted-foreground dark:bg-slate-900/40">
              <tr>
                {["", "Project dependencies", "globalSetup"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([what, deps, gs]) => (
                <tr key={what} className="border-t">
                  <th scope="row" className="px-4 py-3 font-bold">{what}</th>
                  <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">{deps}</td>
                  <td className="px-4 py-3 text-muted-foreground">{gs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="kinds">
        <h2 id="kinds" className="text-3xl font-extrabold tracking-tight">Every way to set up and tear down, with code</h2>
        <p className="mt-2 text-muted-foreground">Everything on Playwright’s global setup and teardown page, with when to use it.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {KINDS.map((k) => (
            <article key={k.t} data-testid="setup-kind" className="min-w-0 rounded-2xl border bg-card p-6">
              <h3 className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${k.tone}`}>{k.t}</h3>
              <p className="mt-3 text-[15px] text-muted-foreground">{k.when}</p>
              <Code lines={k.code} />
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-purple-200 bg-purple-50 p-6 dark:border-purple-900 dark:bg-purple-950/30">
          <h3 className="font-bold text-purple-800 dark:text-purple-300">How a run with dependencies goes</h3>
          <ol className="m-0 mt-4 list-none space-y-3 p-0">
            {ORDER.map(([step, what]) => (
              <li key={step} className="flex flex-wrap gap-x-3 text-sm">
                <span className="font-mono font-bold text-purple-800 dark:text-purple-300">{step}</span>
                <span className="text-purple-950/80 dark:text-purple-100/80">{what}</span>
              </li>
            ))}
          </ol>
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
