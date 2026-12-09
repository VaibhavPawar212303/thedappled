// Checks a learner's public GitHub repository for the Allure reports assignment (stage 12, Playwright only).
// `evaluateAllureRepo` is pure (a file listing plus a reader), so it can be tested without the network.

import { SKIP_RE, type RepoCheck, type RepoSnapshot } from "@/lib/repo-scan";

export type AllureRepoResult = {
  "repo-alr-reporter": RepoCheck;
  "repo-alr-ignore": RepoCheck;
  "repo-alr-ci": RepoCheck;
};

const PW_CONFIG_RE = /(^|\/)playwright\.config\.(ts|js|mjs|cjs|mts|cts)$/;
const WORKFLOW_RE = /^\.github\/workflows\/[^/]+\.ya?ml$/;
const stripComments = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const stripYamlComments = (t: string) => t.replace(/(^|\s)#.*$/gm, "$1");

// "allure-playwright" inside the reporter option, e.g. reporter: [['list'], ['allure-playwright', { … }]].
const REPORTER_RE = /\breporter\s*:[\s\S]{0,400}?['"`]allure-playwright['"`]/;
// Builds the HTML report: allure generate / allure 3's "allure generate|awesome", or a known Allure action.
const BUILD_RE = /\ballure\s+(generate|awesome)\b|allure-report-action|allure-framework\/|allure-commandline|allurectl/;
// A .gitignore line that matches the folder (allure-results, /allure-results/, allure-*).
const ignores = (gi: string, dir: string) =>
  gi.split(/\r?\n/).map((l) => l.trim().replace(/^\//, "").replace(/\/$/, "")).some((l) => l === dir || l === "allure-*" || l === "**/" + dir);

export async function evaluateAllureRepo(snap: RepoSnapshot): Promise<AllureRepoResult> {
  const paths = snap.paths.filter((p) => !SKIP_RE.test(p));
  const configs = paths.filter((p) => PW_CONFIG_RE.test(p)).slice(0, 5);
  const workflows = paths.filter((p) => WORKFLOW_RE.test(p)).slice(0, 20);
  const ignoreFiles = paths.filter((p) => /(^|\/)\.gitignore$/.test(p)).slice(0, 5);
  const texts = new Map<string, string>();
  await Promise.all(
    [...configs, ...workflows, ...ignoreFiles].map(async (p) => {
      const t = await snap.read(p);
      if (t !== null) texts.set(p, t);
    }),
  );

  // 1) The config reports with allure-playwright.
  const withReporter = configs.find((c) => REPORTER_RE.test(stripComments(texts.get(c) ?? "")));
  const reporter: RepoCheck = !configs.length
    ? { ok: false, message: "No playwright.config file found in the repository.", found: [] }
    : withReporter
      ? { ok: true, message: `${withReporter} reports with allure-playwright.`, found: [withReporter] }
      : { ok: false, message: `${configs[0]} doesn't use allure-playwright. Add reporter: [['list'], ['allure-playwright']].`, found: [configs[0]] };

  // 2) Generated folders stay out of git.
  const gi = ignoreFiles.map((p) => texts.get(p) ?? "").join("\n");
  const missing = ["allure-results", "allure-report"].filter((d) => !ignores(gi, d));
  const tracked = paths.find((p) => /(^|\/)allure-results\//.test(p));
  const ignore: RepoCheck = tracked
    ? { ok: false, message: `${tracked} is committed. Remove allure-results from git (git rm -r --cached allure-results) and ignore it.`, found: [tracked] }
    : !ignoreFiles.length
      ? { ok: false, message: "No .gitignore found. Add one with allure-results and allure-report.", found: [] }
      : missing.length
        ? { ok: false, message: `.gitignore doesn't ignore ${missing.join(" or ")}. Add ${missing.join(" and ")} to it.`, found: ignoreFiles }
        : { ok: true, message: "allure-results and allure-report are git-ignored.", found: ignoreFiles };

  // 3) A workflow runs the tests and builds the Allure report.
  const builds = workflows.find((w) => {
    const y = stripYamlComments(texts.get(w) ?? "");
    return /playwright\s+test/.test(y) && BUILD_RE.test(y);
  });
  const ci: RepoCheck = builds
    ? { ok: true, message: `${builds} runs your tests and builds the Allure report.`, found: [builds] }
    : !workflows.length
      ? { ok: false, message: "No workflow found in .github/workflows/.", found: [] }
      : { ok: false, message: "No workflow builds the Allure report. After npx playwright test, run npx allure generate allure-results -o allure-report and upload allure-report as an artifact.", found: workflows.slice(0, 3) };

  return { "repo-alr-reporter": reporter, "repo-alr-ignore": ignore, "repo-alr-ci": ci };
}
