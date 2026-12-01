"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useAssignmentReporter } from "../../ui-automation/_components/assignment-reporter";
import { EXPORT_MS, REPORT_MS } from "@/lib/tmo-report";

// Design: Penpot "26 - Testing Learning Path", page "Stage 10 – Timeouts", board D.
//   Sales report → ready after 7 s  (past the 5 s expect timeout)
//   Export       → done after 35 s  (past the 30 s test timeout)
//   Sign in      → done after 3 s   (a slow fixture with its own timeout)

const SIGN_IN_MS = 3_000;

// Starts a slow job; `left` counts down in whole seconds while it runs.
function useSlowJob(ms: number) {
  const [state, setState] = React.useState<"idle" | "running" | "done">("idle");
  const [left, setLeft] = React.useState(0);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const start = () => {
    if (state === "running") return;
    timers.current.forEach(clearTimeout);
    const end = Date.now() + ms;
    setState("running");
    setLeft(Math.ceil(ms / 1000));
    const tick = () => {
      const rest = end - Date.now();
      if (rest <= 0) {
        setState("done");
        return;
      }
      setLeft(Math.ceil(rest / 1000));
      timers.current = [setTimeout(tick, Math.min(250, rest))];
    };
    timers.current = [setTimeout(tick, 250)];
  };
  return { state, left, start };
}

function Panel({ title, tag, tone, testid, children }: { title: string; tag: string; tone: string; testid: string; children: React.ReactNode }) {
  return (
    <section data-testid={testid} className="min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{tag}</span>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const BTN = "h-10 bg-blue-600 px-5 text-white hover:bg-blue-700";

export function ReportBuilderLab() {
  const { token, report } = useAssignmentReporter();

  // Each page load by the learner's tests counts as a lab visit (the server decides whether it was automated).
  React.useEffect(() => {
    if (!token) return;
    const id = setTimeout(() => report("tmo-lab"), 400);
    return () => clearTimeout(id);
  }, [token, report]);

  const sales = useSlowJob(REPORT_MS);
  const exp = useSlowJob(EXPORT_MS);
  const signIn = useSlowJob(SIGN_IN_MS);
  const exportSecs = EXPORT_MS / 1000;

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Report builder</h1>
      <p className="mt-2 text-muted-foreground">
        A practice page for your Playwright tests. Open it from your tests with the link on your assignment page, not by hand. Everything here is slow on
        purpose, so default timeouts give up too early.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Panel testid="panel-report" title="Sales report" tag={`Takes ${REPORT_MS / 1000} s → expect timeout`} tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <Button type="button" data-testid="build-report" onClick={sales.start} disabled={sales.state === "running"} className={BTN}>
            Build report
          </Button>
          <p data-testid="report-status" role="status" className={`mt-5 text-lg font-extrabold ${sales.state === "done" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
            {sales.state === "done" ? "Report ready" : sales.state === "running" ? `Building… ${sales.left} s` : "Not built yet"}
          </p>
        </Panel>

        <Panel testid="panel-export" title="Export" tag={`Takes ${exportSecs} s → test timeout`} tone="bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
          <Button type="button" data-testid="export-csv" onClick={exp.start} disabled={exp.state === "running"} className={BTN}>
            Export CSV
          </Button>
          <div
            className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            role="progressbar"
            aria-label="Export progress"
            aria-valuemin={0}
            aria-valuemax={exportSecs}
            aria-valuenow={exp.state === "done" ? exportSecs : exp.state === "running" ? exportSecs - exp.left : 0}
          >
            <div className="h-full bg-purple-500 transition-all" style={{ width: `${exp.state === "done" ? 100 : exp.state === "running" ? ((exportSecs - exp.left) / exportSecs) * 100 : 0}%` }} />
          </div>
          <p data-testid="export-status" role="status" className={`mt-3 text-lg font-extrabold ${exp.state === "done" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
            {exp.state === "done" ? "Export finished" : exp.state === "running" ? `Exporting… ${exportSecs - exp.left} of ${exportSecs} s` : "Not exported yet"}
          </p>
        </Panel>

        <Panel testid="panel-sign-in" title="Sign in" tag={`Takes ${SIGN_IN_MS / 1000} s → fixture timeout`} tone="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          <Button type="button" data-testid="sign-in" onClick={signIn.start} disabled={signIn.state !== "idle"} className={BTN}>
            Sign in
          </Button>
          <p data-testid="sign-in-status" role="status" className={`mt-5 text-lg font-extrabold ${signIn.state === "done" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>
            {signIn.state === "done" ? "Signed in as tester" : signIn.state === "running" ? "Signing in…" : "Signed out"}
          </p>
        </Panel>
      </div>
    </div>
  );
}
