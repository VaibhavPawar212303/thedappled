// Checks a learner's public GitHub repository for the timeouts assignment (stage 10, Playwright only).
// `evaluateTimeoutsRepo` is pure (a file listing plus a reader), so it can be tested without the network.

import { SKIP_RE, type RepoCheck, type RepoSnapshot } from "@/lib/repo-scan";

export type TimeoutsRepoResult = {
  "repo-tmo-config": RepoCheck;
  "repo-tmo-use": RepoCheck;
  "repo-tmo-fixture": RepoCheck;
};

const PW_CONFIG_RE = /(^|\/)playwright\.config\.(ts|js|mjs|cjs|mts|cts)$/;
const SOURCE_RE = /\.(ts|js|mjs|cjs|mts|cts|tsx|jsx)$/;

const stripComments = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

// expect: { timeout: 10_000 }
const EXPECT_RE = /\bexpect\s*:\s*\{[^}]*\btimeout\s*:/;
// A top-level `timeout:` (lower case, so actionTimeout / globalTimeout don't count), outside the expect block.
const TEST_TIMEOUT_RE = /(^|[^\w.])timeout\s*:\s*[\d_*\s]+[,}\n]/;
// [async ({}, use) => { … }, { timeout: 60_000 }]: the options object that closes a fixture tuple.
const FIXTURE_TIMEOUT_RE = /\}\s*,\s*\{[^{}]*\btimeout\s*:\s*[\d_*\s]+[^{}]*\}\s*\]/;

export async function evaluateTimeoutsRepo(snap: RepoSnapshot): Promise<TimeoutsRepoResult> {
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

  // 1) The config sets the test timeout and the expect timeout.
  let config: RepoCheck;
  if (!c) config = noConfig;
  else {
    const hasExpect = EXPECT_RE.test(cfg);
    const hasTest = TEST_TIMEOUT_RE.test(cfg.replace(/\bexpect\s*:\s*\{[^}]*\}/g, ""));
    config =
      hasExpect && hasTest
        ? { ok: true, message: `${c} sets the test timeout and expect: { timeout }.`, found: [c] }
        : { ok: false, message: `${c} doesn't set ${!hasTest && !hasExpect ? "timeout or expect: { timeout }" : !hasTest ? "timeout (the test timeout)" : "expect: { timeout }"}. Add timeout: 60_000 and expect: { timeout: 10_000 } to defineConfig.`, found: [c] };
  }

  // 2) The config's use block sets actionTimeout and navigationTimeout.
  let use: RepoCheck;
  if (!c) use = noConfig;
  else {
    const missing = ["actionTimeout", "navigationTimeout"].filter((k) => !new RegExp(`\\b${k}\\s*:`).test(cfg));
    use = !missing.length
      ? { ok: true, message: `${c} sets actionTimeout and navigationTimeout in use.`, found: [c] }
      : { ok: false, message: `${c} doesn't set ${missing.join(" or ")}. Add use: { actionTimeout: 10_000, navigationTimeout: 30_000 }.`, found: [c] };
  }

  // 3) A fixture with its own timeout: [async ({ page }, use) => { … }, { timeout: 60_000 }] inside test.extend.
  const fx = sources.find((p) => {
    const t = texts.get(p) ?? "";
    return /\.extend\s*[<(]/.test(t) && FIXTURE_TIMEOUT_RE.test(t);
  });
  const fixture: RepoCheck = fx
    ? { ok: true, message: `${fx} gives a fixture its own timeout.`, found: [fx] }
    : { ok: false, message: "No fixture has its own timeout. In test.extend, write signedIn: [async ({ page }, use) => { … }, { timeout: 20_000 }].", found: [] };

  return { "repo-tmo-config": config, "repo-tmo-use": use, "repo-tmo-fixture": fixture };
}
