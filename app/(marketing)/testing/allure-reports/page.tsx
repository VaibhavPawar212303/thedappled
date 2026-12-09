import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { ALLURE_REPORTS, getAssignmentForUser } from "@/lib/assignments";
import { PLAYWRIGHT } from "@/lib/tools";
import { AnnCard } from "../annotations/_components/ann-card";
import { Code, type Piece } from "../annotations/_components/code-lines";

export const metadata: Metadata = {
  title: "Allure reports with Playwright – allure-playwright, labels, steps, attachments and CI",
  description:
    "Allure reports for Playwright with examples: the allure-playwright reporter, epic / feature / story labels, severity and owner, allure.step, screenshots as attachments, issue links, and building the report in GitHub Actions.",
  alternates: { canonical: "/testing/allure-reports" },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 12 – Allure reports", board B.

type Kind = { t: string; tone: string; when: string; code: Piece[][] };
const SLATE = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
const PURPLE = "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300";
const AMBER = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
const GREEN = "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";
const BLUE = "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300";
const RED = "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";

// What each report gives the people reading it.
const COMPARE: [string, string, string][] = [
  ["Grouped by product area", "Epic › feature › story", "By file and describe"],
  ["Severity and owner", "Yes, filter by them", "Only as tags or annotations"],
  ["Steps", "allure.step, nested", "test.step, nested"],
  ["History and flaky trends", "Yes, across runs", "One run only"],
  ["Links to tickets", "allure.issue, allure.tms", "Custom annotations"],
  ["Who reads it", "QA, devs, product, managers", "Mostly the person who ran it"],
];

const KINDS: Kind[] = [
  {
    t: "Install the reporter",
    tone: PURPLE,
    when: "allure-playwright writes one result file per test into allure-results. The command line tool turns that folder into the HTML report.",
    code: [
      [["npm i -D allure-playwright allure-commandline"]],
      [["// playwright.config.ts", "c"]],
      [["reporter", "k"], [": [["], ["'list'", "s"], ["], ["], ["'allure-playwright'", "s"], ["]],"]],
    ],
  },
  {
    t: "Labels: epic, feature, story",
    tone: BLUE,
    when: "Group tests by product area instead of by file. The Behaviors tab of the report shows the tree.",
    code: [
      [["import", "k"], [" * "], ["as", "k"], [" allure "], ["from", "k"], [" "], ["'allure-js-commons'", "s"], [";"]],
      [["await allure.epic("], ["'Shop'", "s"], [");"]],
      [["await allure.feature("], ["'Checkout'", "s"], [");"]],
      [["await allure.story("], ["'Apply a coupon'", "s"], [");"]],
    ],
  },
  {
    t: "Severity, owner and tags",
    tone: AMBER,
    when: "Say how much a failure matters and who fixes it. Severity is blocker, critical, normal, minor or trivial.",
    code: [
      [["await allure.severity("], ["'critical'", "s"], [");"]],
      [["await allure.owner("], ["'qa-team'", "s"], [");"]],
      [["await allure.tags("], ["'smoke'", "s"], [", "], ["'checkout'", "s"], [");"]],
      [["// @smoke in a test title becomes an Allure tag too", "c"]],
    ],
  },
  {
    t: "Steps",
    tone: GREEN,
    when: "Turn a long test into a readable list of what the user does. Steps can nest, and a failure shows the exact step it happened in.",
    code: [
      [["await allure.step("], ["'Place the order'", "s"], [", async () => {"]],
      [["  await allure.step("], ["'Apply SAVE10'", "s"], [", async () => { … });"]],
      [["  await allure.step("], ["'Pay'", "s"], [", async () => { … });"]],
      [["});"]],
    ],
  },
  {
    t: "Attachments",
    tone: SLATE,
    when: "Add a screenshot, a JSON response or a log to the test. Playwright's own screenshots, videos and traces are attached for you too.",
    code: [
      [["await allure.attachment("], ["'receipt'", "s"], [","]],
      [["  await page.getByTestId("], ["'receipt'", "s"], [").screenshot(), "], ["'image/png'", "s"], [");"]],
      [["// or in the config", "c"]],
      [["use: { screenshot: "], ["'only-on-failure'", "s"], [" },"]],
    ],
  },
  {
    t: "Links and parameters",
    tone: RED,
    when: "Link a test to the bug or test case it covers, and show the inputs it ran with.",
    code: [
      [["await allure.issue("], ["'https://jira.example.com/BUG-42'", "s"], [", "], ["'BUG-42'", "s"], [");"]],
      [["await allure.tms("], ["'https://tms.example.com/TC-7'", "s"], [", "], ["'TC-7'", "s"], [");"]],
      [["await allure.parameter("], ["'plan'", "s"], [", "], ["'Team'", "s"], [");"]],
    ],
  },
  {
    t: "Build and open the report",
    tone: PURPLE,
    when: "Generate the HTML report from allure-results, then open it. Keep both folders out of git.",
    code: [
      [["npx allure generate allure-results -o allure-report --clean"]],
      [["npx allure open allure-report"]],
      [["# .gitignore", "c"]],
      [["allure-results"]],
      [["allure-report"]],
    ],
  },
  {
    t: "In GitHub Actions",
    tone: BLUE,
    when: "Run the tests, build the report even when tests fail, and keep it as an artifact (or publish it to GitHub Pages).",
    code: [
      [["- run", "k"], [": npx playwright test"]],
      [["- run", "k"], [": npx allure generate allure-results -o allure-report"]],
      [["  if", "k"], [": always()"]],
      [["- uses", "k"], [": actions/upload-artifact@v4"]],
      [["  if", "k"], [": always()"]],
      [["  with", "k"], [": { name: allure-report, path: allure-report }"]],
    ],
  },
];

const NOTES = [
  "allure.* calls are async: await them, or the label may be missing from the report.",
  "Use if: always() in CI. The report matters most when tests fail, and a failing step would skip it otherwise.",
  "History needs the previous report's history folder copied into allure-results before you generate. Allure actions for GitHub Pages do this for you.",
];

const HOW = [
  ["1. Label and step", "On the checkout desk, label a test with epic, feature, story, severity and owner, and group it into nested steps."],
  ["2. Attach and upload", "Attach a screenshot of the receipt. Run with --reporter=json,allure-playwright and upload results.json."],
  ["3. Push and check", "The repo check looks for the allure-playwright reporter, the ignored folders, and a CI job that builds the report."],
];

export default async function AllureReportsPage() {
  const { userId } = await auth();
  const assignment = userId ? await getAssignmentForUser(userId, ALLURE_REPORTS, PLAYWRIGHT).catch(() => null) : null;

  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-16 top-24 h-72 w-72 rounded-full bg-purple-200/60 blur-2xl dark:bg-purple-900/20" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-4 py-12 md:px-8 md:py-16">
          <div className="min-w-0 max-w-3xl">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/testing" className="hover:text-foreground">Testing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-foreground">Allure reports</span>
            </nav>
            <span className="mt-5 inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              Stage 12 · Advanced · Playwright only
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Allure reports</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Turn a test run into a report people outside QA can read: features and stories, severity and owner, readable steps, screenshots, links
              to tickets, and history across runs.
            </p>
            <p className="mt-6 text-sm font-medium text-muted-foreground">
              What you will practise: allure-playwright · labels · severity · allure.step · attachments · links · the report in CI
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Tags and annotations first appeared in{" "}
              <Link href="/testing/annotations" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">stage 4, Annotations</Link>. Allure reads them too.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-row flex-wrap gap-3 p-0 lg:mt-12 lg:flex-col" aria-label="Topics covered">
            {["allure-playwright", "epic / feature / story", "allure.step", "attachments", "allure generate"].map((t) => (
              <li key={t} className="inline-flex items-center rounded-full border bg-card px-4 py-2 font-mono text-sm font-semibold">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 md:px-8">
        <AnnCard slug="allure-reports" signedIn={Boolean(userId)} assignment={assignment} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="compare">
        <h2 id="compare" className="text-3xl font-extrabold tracking-tight">Allure or the Playwright HTML report?</h2>
        <p className="mt-2 text-muted-foreground">The HTML report is for debugging one run. Allure is for sharing results with the team over time. Many teams keep both.</p>
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
          <table data-testid="compare-table" className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted-foreground dark:bg-slate-900/40">
              <tr>
                {["", "Allure", "Playwright HTML report"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([what, allure, html]) => (
                <tr key={what} className="border-t">
                  <th scope="row" className="px-4 py-3 font-bold">{what}</th>
                  <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">{allure}</td>
                  <td className="px-4 py-3 text-muted-foreground">{html}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 md:px-8" aria-labelledby="kinds">
        <h2 id="kinds" className="text-3xl font-extrabold tracking-tight">Allure, piece by piece, with code</h2>
        <p className="mt-2 text-muted-foreground">Everything you need from allure-playwright, and when to use it.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {KINDS.map((k) => (
            <article key={k.t} data-testid="allure-kind" className="min-w-0 rounded-2xl border bg-card p-6">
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
