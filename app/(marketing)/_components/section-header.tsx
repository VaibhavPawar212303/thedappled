import Link from "next/link";

// Compact header for a section landing (/testing, /dsa) inside the signed-in app shell, in place of
// the marketing hero. Same band as the stage and lesson headers.
// Design: Penpot file 26 / 27 → page "Signed-in layout" → "Page header".
export function SectionHeader({ title, subtitle, children }: { title: string; subtitle: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="bg-slate-50 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <Link href="/dashboard" className="hover:text-foreground hover:underline">Dashboard</Link> / <span aria-current="page">{title}</span>
        </nav>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">{subtitle}</p>
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
