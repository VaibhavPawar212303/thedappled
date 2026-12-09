"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useAssignmentReporter } from "../../ui-automation/_components/assignment-reporter";

// Design: Penpot "26 - Testing Learning Path", page "Stage 12 – Allure reports", board D.
// A short checkout flow worth splitting into steps: pick a plan, apply a coupon, place the order, screenshot the receipt.

const PLANS = [
  { id: "starter", name: "Starter", price: 10 },
  { id: "team", name: "Team", price: 40 },
] as const;
const COUPON = "SAVE10";
const INPUT = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-purple-500";

type Order = { id: string; plan: string; coupon: string | null; total: number };
const money = (n: number) => `$${n.toFixed(2)}`;

export function CheckoutLab() {
  const { token, report } = useAssignmentReporter();
  const [plan, setPlan] = React.useState<(typeof PLANS)[number]["id"]>("starter");
  const [code, setCode] = React.useState("");
  const [applied, setApplied] = React.useState(false);
  const [error, setError] = React.useState("");
  const [order, setOrder] = React.useState<Order | null>(null);
  const [placed, setPlaced] = React.useState(0);

  // Each page load by the learner's tests counts as a lab visit.
  React.useEffect(() => {
    if (!token) return;
    const id = setTimeout(() => report("alr-lab"), 400);
    return () => clearTimeout(id);
  }, [token, report]);

  const chosen = PLANS.find((p) => p.id === plan)!;
  const total = applied ? chosen.price * 0.9 : chosen.price;

  const apply = () => {
    if (code.trim().toUpperCase() !== COUPON) {
      setApplied(false);
      setError(`“${code.trim() || " "}” isn't a valid coupon. Try ${COUPON}.`);
      return;
    }
    setError("");
    setApplied(true);
  };

  const place = () => {
    setPlaced((n) => n + 1);
    setOrder({ id: `A-${1042 + placed}`, plan: chosen.name, coupon: applied ? COUPON : null, total });
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">Checkout desk</h1>
      <p className="mt-2 text-muted-foreground">
        A practice page for your Allure tests. Open it from your tests with the link on your assignment page, not by hand. Pick a plan, apply a coupon,
        place the order, then screenshot the receipt.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section data-testid="panel-order" className="min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-extrabold">Your order</h2>
          <fieldset className="mt-5 space-y-3">
            <legend className="sr-only">Plan</legend>
            {PLANS.map((p) => (
              <label
                key={p.id}
                data-testid={`plan-${p.id}`}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${plan === p.id ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30" : ""}`}
              >
                <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => { setPlan(p.id); setOrder(null); }} className="accent-purple-600" />
                {p.name} · {money(p.price)} / month
              </label>
            ))}
          </fieldset>

          <div className="mt-6 space-y-1.5">
            <label htmlFor="coupon" className="text-sm font-semibold">Coupon</label>
            <div className="flex gap-3">
              <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value); setApplied(false); }} maxLength={20} className={INPUT} />
              <Button type="button" variant="outline" data-testid="apply-coupon" onClick={apply} className="h-10 px-5">Apply</Button>
            </div>
            {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
            {applied && <p data-testid="coupon-status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{COUPON} applied: 10% off</p>}
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">Total <span data-testid="order-total" className="ml-1 text-base font-bold text-foreground">{money(total)}</span></p>
            <Button type="button" data-testid="place-order" onClick={place} className="h-10 bg-blue-600 px-5 text-white hover:bg-blue-700">Place order</Button>
          </div>
        </section>

        <section data-testid="receipt" className="min-w-0 rounded-2xl border bg-card p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-extrabold">Receipt</h2>
          <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            allure.attachment → screenshot this
          </span>
          {order ? (
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 text-[15px]">
              <dt className="text-muted-foreground">Order</dt>
              <dd data-testid="receipt-order" className="font-bold">{order.id}</dd>
              <dt className="text-muted-foreground">Plan</dt>
              <dd data-testid="receipt-plan" className="font-bold">{order.plan}</dd>
              <dt className="text-muted-foreground">Coupon</dt>
              <dd data-testid="receipt-coupon" className="font-bold">{order.coupon ? `${order.coupon} (−10%)` : "None"}</dd>
              <dt className="text-muted-foreground">Total</dt>
              <dd data-testid="receipt-total" className="font-bold">{money(order.total)}</dd>
            </dl>
          ) : (
            <p data-testid="receipt-empty" role="status" className="mt-6 text-sm text-muted-foreground">No order yet. Place one to see the receipt.</p>
          )}
        </section>
      </div>
    </div>
  );
}
