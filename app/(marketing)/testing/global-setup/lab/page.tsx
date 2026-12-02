import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AssignmentBanner } from "../../ui-automation/_components/assignment-banner";
import { MembersLab } from "../_components/members-lab";

export const metadata: Metadata = {
  title: "Members area practice page – global setup assignment",
  robots: { index: false, follow: false },
};

// Design: Penpot "26 - Testing Learning Path", page "Stage 11 – Global setup & teardown", board D.
export default function GlobalSetupLabPage() {
  return (
    <div className="min-h-[70vh] bg-slate-50 dark:bg-slate-900/40">
      <React.Suspense fallback={null}>
        <AssignmentBanner />
      </React.Suspense>
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/testing" className="hover:text-foreground">Testing</Link>
          <span aria-hidden="true">/</span>
          <Link href="/testing/global-setup" className="hover:text-foreground">Global setup &amp; teardown</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-foreground">Practice page</span>
        </nav>
        <React.Suspense fallback={null}>
          <MembersLab />
        </React.Suspense>
      </div>
    </div>
  );
}
