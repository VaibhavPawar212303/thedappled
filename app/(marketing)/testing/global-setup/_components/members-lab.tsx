"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useAssignmentReporter } from "../../ui-automation/_components/assignment-reporter";

// Design: Penpot "26 - Testing Learning Path", page "Stage 11 – Global setup & teardown", board D.
// The session lives in localStorage, which Playwright saves in storageState. A page that loads with a
// session already there was opened from a saved state: that's the "gst-state" check.

const KEY = "dappled-members-session";
const PASSWORD = "playwright";
type Session = { user: string; at: string };

function readSession(): Session | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && typeof v.user === "string" ? { user: v.user.slice(0, 40), at: String(v.at ?? "") } : null;
  } catch {
    return null;
  }
}

const INPUT = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-purple-500";

export function MembersLab() {
  const { token, report } = useAssignmentReporter();
  const [session, setSession] = React.useState<Session | null>(null);
  const [restored, setRestored] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [user, setUser] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");

  // Read the saved session once, on load (localStorage only exists in the browser).
  React.useEffect(() => {
    const s = readSession();
    setSession(s);
    setRestored(Boolean(s));
    setReady(true);
  }, []);

  // Each page load by the learner's tests counts as a lab visit; a load that starts signed in also counts as gst-state.
  React.useEffect(() => {
    if (!token || !ready) return;
    const id = setTimeout(() => {
      report("gst-lab");
      if (restored) report("gst-state");
    }, 400);
    return () => clearTimeout(id);
  }, [token, ready, restored, report]);

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim() || password !== PASSWORD) {
      setError("Wrong user name or password. The password is playwright.");
      return;
    }
    const s = { user: user.trim().slice(0, 40), at: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
    setError("");
    setSession(s);
    setRestored(false);
  };

  const signOut = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
    setSession(null);
    setRestored(false);
    setPassword("");
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Members area</h1>
      <p className="mt-2 text-muted-foreground">
        A practice page for your Playwright tests. Open it from your tests with the link on your assignment page, not by hand. It remembers who signed in,
        so a saved storageState starts your tests signed in.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section data-testid="panel-sign-in" className="min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-extrabold">Sign in</h2>
          <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            global.setup.ts → once per run
          </span>
          {!ready ? null : session ? (
            <p className="mt-6 text-sm text-muted-foreground">You&apos;re signed in. Sign out to try the form again.</p>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={signIn}>
              <div className="space-y-1.5">
                <label htmlFor="member-user" className="text-sm font-semibold">User Name</label>
                <input id="member-user" data-testid="member-user" value={user} onChange={(e) => setUser(e.target.value)} maxLength={40} className={INPUT} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="member-password" className="text-sm font-semibold">Password</label>
                <input id="member-password" data-testid="member-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} maxLength={40} className={INPUT} />
              </div>
              <Button type="submit" data-testid="member-sign-in" className="h-10 bg-blue-600 px-5 text-white hover:bg-blue-700">Sign in</Button>
              {error && (
                <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>
              )}
              <p className="text-xs text-muted-foreground">Any user name works. The password is playwright.</p>
            </form>
          )}
        </section>

        <section data-testid="panel-account" className="min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-extrabold">Your account</h2>
          <span className="mt-2 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            Your tests → already signed in
          </span>
          {!ready ? null : session ? (
            <div className="mt-6">
              <p data-testid="member-status" role="status" className="break-words text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                Signed in as {session.user}
              </p>
              <span
                data-testid="session-source"
                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${restored ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
              >
                {restored ? "Restored from saved state" : "New sign-in"}
              </span>
              <div className="mt-6">
                <Button type="button" variant="outline" data-testid="member-sign-out" onClick={signOut} className="h-10 px-5">Sign out</Button>
              </div>
            </div>
          ) : (
            <p data-testid="member-status" role="status" className="mt-6 text-xl font-extrabold text-muted-foreground">Signed out</p>
          )}
        </section>
      </div>
    </div>
  );
}
