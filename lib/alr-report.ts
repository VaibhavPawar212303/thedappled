// Checks a learner's Playwright JSON report for the Allure reports assignment (stage 12). Pure: no I/O.
// allure-playwright (v3) puts each runtime call (allure.epic, allure.severity…) into the JSON report as an
// attachment of type "application/vnd.allure.message+json" whose base64 body is { type: "metadata", data: { labels } }.
// allure.step runs test.step, so steps show up in each result's steps tree.

import { flattenReport, type ReportCheck } from "@/lib/ann-report";

export type AllureReportStep = "alr-labels" | "alr-severity" | "alr-steps" | "alr-attach";
export type AllureReportResult = { checks: Record<AllureReportStep, ReportCheck>; tests: number; startTime: Date | null };

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const ALLURE_MESSAGE = "application/vnd.allure.message+json";

type AllureTest = { title: string; labels: Map<string, string>; nested: string | null; image: string | null };

function decode(body: string): Record<string, unknown> {
  try {
    return obj(JSON.parse(Buffer.from(body, "base64").toString("utf8")));
  } catch {
    return {};
  }
}

// The first step that has a step inside it, e.g. "Place the order › Pay".
function nestedStep(steps: unknown[]): string | null {
  for (const s of steps.map(obj)) {
    const kids = arr(s.steps).map(obj);
    if (kids.length) return `${str(s.title)} › ${str(kids[0].title)}`;
  }
  return null;
}

function allureTests(report: unknown): AllureTest[] {
  const out: AllureTest[] = [];
  const walk = (suite: Record<string, unknown>) => {
    for (const sp of arr(suite.specs).map(obj))
      for (const t of arr(sp.tests).map(obj)) {
        const results = arr(t.results).map(obj);
        const last = results[results.length - 1] ?? {};
        const labels = new Map<string, string>();
        let image: string | null = null;
        for (const a of arr(last.attachments).map(obj)) {
          const type = str(a.contentType);
          if (type === ALLURE_MESSAGE && typeof a.body === "string") {
            const msg = decode(a.body);
            if (msg.type === "metadata") for (const l of arr(obj(msg.data).labels).map(obj)) if (str(l.name) && str(l.value).trim()) labels.set(str(l.name), str(l.value));
          } else if (type.startsWith("image/") && !image) image = str(a.name) || "screenshot";
        }
        out.push({ title: str(sp.title), labels, nested: nestedStep(arr(last.steps)), image });
      }
    for (const child of arr(suite.suites).map(obj)) walk(child);
  };
  for (const s of arr(obj(report).suites).map(obj)) walk(s);
  return out;
}

export function evaluateAllureReport(report: unknown): AllureReportResult {
  const count = flattenReport(report).length;
  const start = obj(obj(report).stats).startTime;
  const startTime = typeof start === "string" && !Number.isNaN(Date.parse(start)) ? new Date(start) : null;
  const tests = allureTests(report);
  const name = (t: AllureTest) => `“${t.title}”`;
  const anyAllure = tests.some((t) => t.labels.size);
  const noAllure = "No Allure labels in this report. Add 'allure-playwright' to reporter in your config and import * as allure from 'allure-js-commons'.";

  // 1) epic + feature + story on one test.
  const bdd = ["epic", "feature", "story"];
  const labelsT = tests.find((t) => bdd.every((k) => t.labels.has(k)));
  const mostBdd = [...tests].sort((a, b) => bdd.filter((k) => b.labels.has(k)).length - bdd.filter((k) => a.labels.has(k)).length)[0];
  const labels: ReportCheck = labelsT
    ? { ok: true, message: `${name(labelsT)}: ${bdd.map((k) => labelsT.labels.get(k)).join(" › ")}.` }
    : !anyAllure
      ? { ok: false, message: noAllure }
      : { ok: false, message: `${name(mostBdd)} is missing ${bdd.filter((k) => !mostBdd.labels.has(k)).join(" and ")}. Call allure.epic(), allure.feature() and allure.story() in one test.` };

  // 2) severity + owner on one test.
  const sevT = tests.find((t) => t.labels.has("severity") && t.labels.has("owner"));
  const severity: ReportCheck = sevT
    ? { ok: true, message: `${name(sevT)} is ${sevT.labels.get("severity")}, owned by ${sevT.labels.get("owner")}.` }
    : !anyAllure
      ? { ok: false, message: noAllure }
      : { ok: false, message: "No test has both a severity and an owner. Add await allure.severity('critical') and await allure.owner('your-team')." };

  // 3) A step with a nested step.
  const stepT = tests.find((t) => t.nested);
  const steps: ReportCheck = stepT
    ? { ok: true, message: `${name(stepT)} has a nested step: ${stepT.nested}.` }
    : { ok: false, message: "No step has a step inside it. Wrap an allure.step('Pay', …) inside allure.step('Place the order', …)." };

  // 4) An image attachment (allure.attachment, testInfo.attach or screenshot: 'on').
  const imgT = tests.find((t) => t.image);
  const attach: ReportCheck = imgT
    ? { ok: true, message: `${name(imgT)} has a screenshot attached: “${imgT.image}”.` }
    : { ok: false, message: "No screenshot attached. Add await allure.attachment('receipt', await page.screenshot(), 'image/png') after placing the order." };

  return { checks: { "alr-labels": labels, "alr-severity": severity, "alr-steps": steps, "alr-attach": attach }, tests: count, startTime };
}
