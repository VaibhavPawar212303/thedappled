// Checks a learner's public GitHub repository for the global setup & teardown assignment (stage 11, Playwright only).
// `evaluateGlobalSetupRepo` is pure (a file listing plus a reader), so it can be tested without the network.

import { SKIP_RE, type RepoCheck, type RepoSnapshot } from "@/lib/repo-scan";

export type GlobalSetupRepoResult = {
  "repo-gst-deps": RepoCheck;
  "repo-gst-teardown": RepoCheck;
  "repo-gst-state": RepoCheck;
};

const PW_CONFIG_RE = /(^|\/)playwright\.config\.(ts|js|mjs|cjs|mts|cts)$/;
const SOURCE_RE = /\.(ts|js|mjs|cjs|mts|cts|tsx|jsx)$/;
const stripComments = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const named = (cfg: string, name: string) => new RegExp(`\\bname\\s*:\\s*['"\`]${esc(name)}['"\`]`).test(cfg);

export async function evaluateGlobalSetupRepo(snap: RepoSnapshot): Promise<GlobalSetupRepoResult> {
  const paths = snap.paths.filter((p) => !SKIP_RE.test(p));
  const configs = paths.filter((p) => PW_CONFIG_RE.test(p)).slice(0, 5);
  const sources = paths.filter((p) => SOURCE_RE.test(p) && !PW_CONFIG_RE.test(p)).slice(0, 120);
  const texts = new Map<string, string>();
  await Promise.all(
    [...configs, ...sources].map(async (p) => {
      const t = await snap.read(p);
      if (t !== null) texts.set(p, stripComments(t));
    }),
  );
  const c = configs[0];
  const cfg = c ? (texts.get(c) ?? "") : "";
  const noConfig: RepoCheck = { ok: false, message: "No playwright.config file found in the repository.", found: [] };

  // 1) A project depends on another project that exists in the config.
  let deps: RepoCheck;
  const depNames = [...cfg.matchAll(/\bdependencies\s*:\s*\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/['"`]([^'"`]+)['"`]/g)].map((x) => x[1]));
  const dep = depNames.find((n) => named(cfg, n));
  if (!c) deps = noConfig;
  else if (!depNames.length) deps = { ok: false, message: `${c} has no project dependencies. Add { name: 'setup', testMatch: /global\\.setup\\.ts/ } and dependencies: ['setup'] on your other projects.`, found: [c] };
  else if (!dep) deps = { ok: false, message: `${c} depends on '${depNames[0]}', but no project has that name.`, found: [c] };
  else deps = { ok: true, message: `${c}: a project depends on the '${dep}' project.`, found: [c] };

  // 2) The setup project names a teardown project that exists.
  let teardown: RepoCheck;
  const tdName = cfg.match(/\bteardown\s*:\s*['"`]([^'"`]+)['"`]/)?.[1];
  if (!c) teardown = noConfig;
  else if (!tdName) teardown = { ok: false, message: `${c} has no teardown project. Add teardown: 'cleanup' to the setup project and a project named 'cleanup' with testMatch: /global\\.teardown\\.ts/.`, found: [c] };
  else if (!named(cfg, tdName)) teardown = { ok: false, message: `The setup project's teardown is '${tdName}', but no project has that name.`, found: [c] };
  else teardown = { ok: true, message: `${c}: the setup project runs '${tdName}' as its teardown.`, found: [c] };

  // 3) A setup file (test as setup) saves storageState, and the config gives it to the other projects.
  const setupFile = sources.find((p) => {
    const t = texts.get(p) ?? "";
    return /\btest\s+as\s+setup\b/.test(t) && /\.storageState\s*\(\s*\{[^}]*\bpath\s*:/.test(t);
  });
  let state: RepoCheck;
  if (!setupFile) state = { ok: false, message: "No setup file saves storageState. In global.setup.ts: import { test as setup }, sign in, then await page.context().storageState({ path: authFile }).", found: [] };
  else if (!c || !/\bstorageState\s*:/.test(cfg)) state = { ok: false, message: `${setupFile} saves storageState, but ${c ?? "the config"} never uses it. Add use: { storageState: 'playwright/.auth/user.json' } to the projects that depend on setup.`, found: [setupFile] };
  else state = { ok: true, message: `${setupFile} signs in once and saves storageState; ${c} uses it.`, found: [setupFile, c] };

  return { "repo-gst-deps": deps, "repo-gst-teardown": teardown, "repo-gst-state": state };
}
