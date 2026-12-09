import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AssignmentBanner } from "../../ui-automation/_components/assignment-banner";
import { CheckoutLab } from "../_components/checkout-lab";

export const metadata: Metadata = {
  title: "Checkout desk practice page – Allure reports assignment",
  robots: { index: false, follow: false },
};

// Design: Penpot "26 - Testing Learning Path", page "Stage 12 – Allure reports", board D.
export default function AllureLabPage() {
  return (
    <div className="min-h-[70vh] bg-slate-50 dark:bg-slate-900/40">
      <React.Suspense fallback={null}>
        <AssignmentBanner />
      </React.Suspense>
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/testing" className="hover:text-foreground">Testing</Link>
          <span aria-hidden="true">/</span>
          <Link href="/testing/allure-reports" className="hover:text-foreground">Allure reports</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-foreground">Practice page</span>
        </nav>
        <React.Suspense fallback={null}>
          <CheckoutLab />
        </React.Suspense>
      </div>
    </div>
  );
}
