import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { PARAMETERIZE, getAssignmentForUser } from "@/lib/assignments";
import { PLAYWRIGHT } from "@/lib/tools";
import { AnnCard } from "../annotations/_components/ann-card";
import { Code, type Piece } from "../annotations/_components/code-lines";

export const metadata: Metadata = {
  title: "Playwright parameterized tests – loops, option fixtures, projects, .env and CSV",
  description:
    "Parameterize Playwright tests with examples: generate tests in a loop, hooks per value with describe, option fixtures set per project, environment variables, .env files with dotenv, and tests built from a CSV file.",
  alternates: { canonical: "/testing/parameterize" },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 9 – Parameterized tests", board B.

type Kind = { t: string; tone: string; when: string; code: Piece[][] };
const SLATE = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
const BLUE = "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
const GREEN = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";

const KINDS: Kind[] = [
  {
    t: "Loop over data",
    tone: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    when: "Put test() inside a loop to run it once per value. Build the title from the value, because every test needs a unique title.",
    code: [
      [["for", "k"], [" (const { name, expected } "], ["of", "k"], [" people) {"]],
      [["  test", "k"], ["("], ["`greets ${name}`", "s"], [", async ({ page }) => {"]],
      [["    await page.goto("], ["`/greet?name=${name}`", "s"], [");"]],
      [["    await expect(page.getByRole("], ["'heading'", "s"], [")).toHaveText(expected);"]],
      [["  });"]],
      [["}"]],
    ],
  },
  {
    t: "Hooks run once",
    tone: SLATE,
    when: "Hooks written outside the loop are shared: a beforeEach there runs before every generated test, but is declared only once.",
    code: [
      [["test.beforeEach", "k"], ["(async ({ page }) => { … });"]],
      [["people.forEach(({ name }) => {"]],
      [["  test", "k"], ["("], ["`greets ${name}`", "s"], [", …);"]],
      [["});"]],
    ],
  },
  {
    t: "A describe per value",
    tone: GREEN,
    when: "For hooks that use the value, wrap each value in its own describe block. Its beforeEach then runs with that value.",
    code: [
      [["people.forEach(({ name }) => {"]],
      [["  test.describe", "k"], ["("], ["`greeting ${name}`", "s"], [", () => {"]],
      [["    test.beforeEach", "k"], ["(({ page }) => page.goto("], ["`/greet?name=${name}`", "s"], ["));"]],
      [["    test("], ["'shows the heading'", "s"], [", …);"]],
      [["  });"]],
      [["});"]],
    ],
  },
  {
    t: "Option fixture",
    tone: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    when: "A value with a default that the config can change. Tests and other fixtures ask for it by name, like any fixture.",
    code: [
      [["export type", "k"], [" TestOptions = { person: string };"]],
      [["export const", "k"], [" test = base.extend<TestOptions>({"]],
      [["  person: ["], ["'John'", "s"], [", { "], ["option", "k"], [": true }],"]],
      [["});"]],
    ],
  },
  {
    t: "Set it per project",
    tone: BLUE,
    when: "Each project sets its own value, so the whole suite runs once per project, once for each person.",
    code: [
      [["export default", "k"], [" defineConfig<TestOptions>({"]],
      [["  projects: ["]],
      [["    { name: "], ["'alice'", "s"], [", use: { person: "], ["'Alice'", "s"], [" } },"]],
      [["    { name: "], ["'bob'", "s"], [", use: { person: "], ["'Bob'", "s"], [" } },"]],
      [["  ],"]],
      [["});"]],
    ],
  },
  {
    t: "Use it in a fixture",
    tone: SLATE,
    when: "A fixture can read the option too. Here the page joins the chat room as the project’s person before the test starts.",
    code: [
      [["page", "k"], [": async ({ page, person }, use) => {"]],
      [["  await page.goto("], ["'/chat'", "s"], [");"]],
      [["  await page.getByLabel("], ["'User Name'", "s"], [").fill(person);"]],
      [["  await page.getByText("], ["'Enter chat room'", "s"], [").click();"]],
      [["  await use", "k"], ["(page);"]],
      [["},"]],
    ],
  },
  {
    t: "Environment variables",
    tone: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    when: "Pass values on the command line and read them with process.env. Good for secrets you must not write in the spec.",
    code: [
      [["await page.getByLabel("], ["'Password'", "s"], [").fill(process.env.PASSWORD!);"]],
      [["# bash", "c"]],
      [["USER_NAME=me PASSWORD=secret npx playwright test"]],
      [["# PowerShell", "c"]],
      [["$env:USER_NAME='me'; npx playwright test"]],
    ],
  },
  {
    t: ".env with dotenv",
    tone: BLUE,
    when: "Keep the values in a .env file that the config loads. Git-ignore .env and commit a .env.example.",
    code: [
      [["import", "k"], [" dotenv "], ["from", "k"], [" "], ["'dotenv'", "s"], [";"]],
      [["dotenv.config({ path: path.resolve(__dirname, "], ["'.env'", "s"], [") });"]],
      [["use: { baseURL: process.env.STAGING === "], ["'1'", "s"]],
      [["  ? "], ["'http://staging.example.test/'", "s"], [" : "], ["'http://example.test/'", "s"], [" },"]],
    ],
  },
  {
    t: "Tests from a CSV file",
    tone: GREEN,
    when: "Test code runs in Node.js, so it can read a file. Parse the CSV with csv-parse and make one test per row.",
    code: [
      [["import", "k"], [" { parse } "], ["from", "k"], [" "], ["'csv-parse/sync'", "s"], [";"]],
      [["const records = parse(fs.readFileSync(path.join(__dirname, "], ["'input.csv'", "s"], [")),"]],
      [["  { columns: true, skip_empty_lines: true });"]],
      [["for", "k"], [" (const rec "], ["of", "k"], [" records) {"]],
      [["  test", "k"], ["("], ["`foo: ${rec.test_case}`", "s"], [", async () => { … });"]],
      [["}"]],
    ],
  },
];

const NOTES = [
  "Every generated test needs a unique title. Build it from the value, or Playwright stops with a duplicate title error.",
  "Hooks outside the loop run once per test as usual; put them in a describe inside the loop when they need the value.",
  "Parameterized projects changed in Playwright 1.18: use option fixtures ({ option: true }), not custom config keys.",
  "Never write secrets in specs. Use .env locally and repository secrets in CI.",
];

const HOW = [
  ["1. Loop and describe", "Greet 3+ names from one test(), then give each name its own describe block and beforeEach."],
  ["2. Two projects", "A person option set by an alice and a bob project; the chat room shows who joined. Upload the report."],
  ["3. CSV, .env and push", "Coupon tests from a CSV file, a config that loads .env with dotenv, then check the repo."],
];

export default async function ParameterizePage() {
  const { userId } = await auth();
  const assignment = userId ? await getAssignmentForUser(userId, PARAMETERIZE, PLAYWRIGHT).catch(() => null) : null;

  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-16 top-24 h-72 w-72 rounded-full bg-purple-200/60 blur-2xl dark:bg-purple-900/20" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-4 py-12 md:px-8 md:py-16">
          <div className="min-w-0 max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/testing" className="hover:text-foreground">Testing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-foreground">Parameterized tests</span>
            </nav>
            <span className="mt-5 inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              Stage 9 · Advanced · Playwright only
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Parameterized tests</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Write a test once and run it for many values: loop over data, set an option per project, read values from the environment or a .env
              file, and build tests from a CSV file.
            </p>
            <p className="mt-6 text-sm font-medium text-muted-foreground">
              What you will practise: loops · describe per value · option fixtures · projects · process.env · dotenv · csv-parse
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Option fixtures are covered in{" "}
              <Link href="/testing/fixtures-advanced" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 6, Advanced fixtures</Link>.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-row flex-wrap gap-3 p-0 lg:mt-12 lg:flex-col" aria-label="Topics covered">
            {["for … of", "option: true", "process.env", "dotenv", "csv-parse"].map((t) => (
              <li key={t} className="inline-flex items-center rounded-full border bg-card px-4 py-2 font-mono text-sm font-semibold">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 md:px-8">
        <AnnCard slug="parameterize" signedIn={Boolean(userId)} assignment={assignment} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="ways">
        <h2 id="ways" className="text-3xl font-extrabold tracking-tight">Ways to parameterize</h2>
        <p className="mt-2 text-muted-foreground">Everything on Playwright’s parameterize page, with when to use it.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {KINDS.map((k) => (
            <article key={k.t} data-testid="param-kind" className="min-w-0 rounded-2xl border bg-card p-6">
              <h3 className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${k.tone}`}>{k.t}</h3>
              <p className="mt-3 text-[15px] text-muted-foreground">{k.when}</p>
              <Code lines={k.code} />
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/40">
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
