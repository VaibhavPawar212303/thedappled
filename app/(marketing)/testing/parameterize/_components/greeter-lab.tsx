"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAssignmentReporter } from "../../ui-automation/_components/assignment-reporter";

// Design: Penpot "26 - Testing Learning Path", page "Stage 9 – Parameterized tests", board D.
//   Greeting  → ?name=… shows "Hello, <name>!" (loop over names)
//   Chat room → "User Name" + "Enter chat room" (an option fixture sets the person per project)
//   Coupons   → one test per CSV row: code in, total or "Invalid coupon" out

const SUBTOTAL = 100;
const COUPONS: Record<string, number> = { SAVE10: 0.1, SAVE25: 0.25, HALF: 0.5 };
const money = (n: number) => `$${n.toFixed(2)}`;

function Panel({ title, tag, tone, testid, children, className = "" }: { title: string; tag: string; tone: string; testid: string; children: React.ReactNode; className?: string }) {
  return (
    <section data-testid={testid} className={`min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7 ${className}`}>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{tag}</span>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const INPUT = "h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-purple-500";

export function GreeterLab() {
  const { token, report } = useAssignmentReporter();
  const name = (useSearchParams().get("name") ?? "").trim().slice(0, 60);

  // Each page load by the learner's tests counts as a lab visit (the server decides whether it was automated).
  React.useEffect(() => {
    if (!token) return;
    const id = setTimeout(() => report("prm-lab"), 400);
    return () => clearTimeout(id);
  }, [token, report]);

  const [user, setUser] = React.useState("");
  const [room, setRoom] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [result, setResult] = React.useState<{ ok: boolean; text: string } | null>(null);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const off = COUPONS[code.trim().toUpperCase()];
    setResult(off === undefined ? { ok: false, text: "Invalid coupon" } : { ok: true, text: `Total: ${money(SUBTOTAL * (1 - off))}` });
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Greeter</h1>
      <p className="mt-2 text-muted-foreground">A practice page for your Playwright tests. Open it from your tests with the link on your assignment page, not by hand. Here: greet a name, enter a chat room as a person, and apply coupons.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Panel testid="panel-greeting" title="Greeting" tag="Loop over names → &name=Alice" tone="bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
          <h3 data-testid="greeting" className="break-words text-3xl font-extrabold">
            {name ? `Hello, ${name}!` : "Hello, stranger!"}
          </h3>
          <p className="mt-3 text-xs text-muted-foreground">Add &amp;name=… to your link. Each name gets its own greeting.</p>
        </Panel>

        <Panel testid="panel-chat" title="Chat room" tag="Option fixture → a person per project" tone="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setRoom(user.trim() || null);
            }}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <label htmlFor="chat-user" className="text-sm font-semibold">User Name</label>
              <input id="chat-user" data-testid="chat-user" value={user} onChange={(e) => setUser(e.target.value)} maxLength={60} className={INPUT} />
            </div>
            <Button type="submit" data-testid="chat-enter" className="h-10 bg-blue-600 px-5 text-white hover:bg-blue-700">Enter chat room</Button>
          </form>
          {room && (
            <p data-testid="chat-welcome" role="status" className="mt-4 break-words text-base font-bold text-emerald-700 dark:text-emerald-400">
              Welcome to the chat, {room}!
            </p>
          )}
        </Panel>

        <Panel testid="panel-coupons" title="Coupons" tag="Rows from a CSV file → one test per coupon" tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" className="md:col-span-2">
          <p className="text-sm font-semibold">Subtotal {money(SUBTOTAL)}</p>
          <form className="mt-3 flex max-w-md flex-wrap gap-3" onSubmit={apply}>
            <label htmlFor="coupon-code" className="sr-only">Coupon code</label>
            <input id="coupon-code" data-testid="coupon-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SAVE10" maxLength={30} className={`${INPUT} font-mono`} />
            <Button type="submit" data-testid="coupon-apply" className="h-10 bg-blue-600 px-5 text-white hover:bg-blue-700">Apply</Button>
          </form>
          {result && (
            <p data-testid="coupon-result" role={result.ok ? "status" : "alert"} className={`mt-4 text-lg font-extrabold ${result.ok ? "" : "text-red-600"}`}>
              {result.text}
            </p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Coupons: SAVE10, SAVE25 and HALF. Anything else shows “Invalid coupon”.</p>
        </Panel>
      </div>
    </div>
  );
}
