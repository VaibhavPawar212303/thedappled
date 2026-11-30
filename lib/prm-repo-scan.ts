// Checks a learner's public GitHub repository for the parameterized tests assignment (stage 9, Playwright only).
// `evaluateParameterizeRepo` is pure (a file listing plus a reader), so it can be tested without the network.

import { SKIP_RE, type RepoCheck, type RepoSnapshot } from "@/lib/repo-scan";

export type ParameterizeRepoResult = {
  "repo-prm-option": RepoCheck;
  "repo-prm-env": RepoCheck;
  "repo-prm-csv": RepoCheck;
};

const PW_CONFIG_RE = /(^|\/)playwright\.config\.(ts|js|mjs|cjs|mts|cts)$/;
const SOURCE_RE = /\.(ts|js|mjs|cjs|mts|cts|tsx|jsx)$/;
const CSV_RE = /\.csv$/i;
const ENV_FILE_RE = /(^|\/)\.env$/;

const stripComments = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

// person: ['John', { option: true }] → "person"
const OPTION_RE = /\b(\w+)\s*:\s*\[[^\]]*?\{\s*[^}]*\boption\s*:\s*true/g;
const DOTENV_RE = /\bdotenv\b[\s\S]*?\.config\s*\(|["']dotenv\/config["']|\bprocess\.loadEnvFile\s*\(/;
const CSV_PARSE_RE = /["']csv-parse(\/sync)?["']/;
const LOOP_RE = /\bfor\s*\(\s*(const|let)\s+[^)]*\bof\b|\.forEach\s*\(/;

async function readAll(snap: RepoSnapshot, paths: string[]) {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      const t = await snap.read(p);
      if (t !== null) out.set(p, t);
    }),
  );
  return out;
}

export async function evaluateParameterizeRepo(snap: RepoSnapshot): Promise<ParameterizeRepoResult> {
  const paths = snap.paths.filter((p) => !SKIP_RE.test(p));
  const configs = paths.filter((p) => PW_CONFIG_RE.test(p)).slice(0, 5);
  const sources = paths.filter((p) => SOURCE_RE.test(p) && !PW_CONFIG_RE.test(p)).slice(0, 120);
  const csvs = paths.filter((p) => CSV_RE.test(p));
  const texts = await readAll(snap, [...configs, ...sources]);
  const code = (p: string) => stripComments(texts.get(p) ?? "");
  const c = configs[0];
  const cfg = c ? code(c) : "";

  // 1) An option fixture, and 2+ projects in the config that set it.
  let option: RepoCheck;
  const optFiles = sources.map((p) => ({ p, names: [...code(p).matchAll(OPTION_RE)].map((m) => m[1]) })).filter((x) => x.names.length);
  if (!optFiles.length) option = { ok: false, message: "No option fixture found. In a fixture file add person: ['John', { option: true }] to test.extend.", found: [] };
  else if (!c) option = { ok: false, message: "No playwright.config file found in the repository.", found: [optFiles[0].p] };
  else {
    const names = [...new Set(optFiles.flatMap((x) => x.names))];
    const set = names.find((n) => (cfg.match(new RegExp(`\\buse\\s*:\\s*\\{[^}]*\\b${n}\\s*:`, "g")) ?? []).length >= 2);
    option = set
      ? { ok: true, message: `${optFiles[0].p} defines the ${set} option; ${c} sets it in two or more projects.`, found: [optFiles[0].p, c] }
      : { ok: false, message: `${c} doesn't set ${names.join(" or ")} in two projects. Add projects like { name: 'alice', use: { ${names[0]}: 'Alice' } }.`, found: [optFiles[0].p, c] };
  }

  // 2) The config loads .env with dotenv and reads process.env; .env itself is not committed.
  const committedEnv = paths.filter((p) => ENV_FILE_RE.test(p));
  let env: RepoCheck;
  if (!c) env = { ok: false, message: "No playwright.config file found in the repository.", found: [] };
  else if (committedEnv.length) env = { ok: false, message: `${committedEnv[0]} is committed. Remove it, add .env to .gitignore and commit .env.example instead.`, found: committedEnv };
  else if (!DOTENV_RE.test(cfg)) env = { ok: false, message: `${c} doesn't load .env. Add dotenv.config({ path: path.resolve(__dirname, '.env') }).`, found: [c] };
  else if (!/\bprocess\.env\.\w+/.test(cfg)) env = { ok: false, message: `${c} loads .env but never reads process.env. Use it, e.g. baseURL: process.env.STAGING === '1' ? … : ….`, found: [c] };
  else env = { ok: true, message: `${c} loads .env with dotenv and reads process.env; .env is not committed.`, found: [c] };

  // 3) A committed CSV file and a spec that parses it with csv-parse and loops over the rows.
  const csvSpec = sources.find((p) => CSV_PARSE_RE.test(code(p)) && /\.csv["'`]/.test(code(p)) && LOOP_RE.test(code(p)));
  let csv: RepoCheck;
  if (!csvs.length) csv = { ok: false, message: "No .csv file is committed. Add input.csv with a header row and one row per test case.", found: [] };
  else if (!csvSpec) csv = { ok: false, message: "No file reads the CSV with csv-parse and loops over its records to make tests.", found: csvs.slice(0, 3) };
  else csv = { ok: true, message: `${csvSpec} builds tests from ${csvs[0]} with csv-parse.`, found: [csvSpec, csvs[0]] };

  return { "repo-prm-option": option, "repo-prm-env": env, "repo-prm-csv": csv };
}
