import type { Metadata } from "next";
import Link from "next/link";
import { Smartphone } from "lucide-react";
import { APPIUM_LIVE, APPIUM_STEPS } from "@/lib/appium-lessons";
import { TrackCard } from "../_components/track-card";
import { TrackHero } from "../_components/track-hero";

export const metadata: Metadata = {
  title: "Mobile testing track – Appium",
  description:
    "The mobile testing track: test Android apps with Appium. Live: Appium basics (capabilities, sessions, locators, a first Mocha test) and setting up Appium for your own app. Next: Inspector, gestures, waits, screen objects and CI.",
  alternates: { canonical: "/testing/mobile" },
};

// Design: Penpot "26 - Testing Learning Path", page "Mobile 2 – App setup", board "Mobile track — with Appium step 2 (new)".
export default function MobileTrackPage() {
  const first = APPIUM_STEPS[0];
  return (
    <div className="bg-background text-foreground">
      <TrackHero
        crumbs={[{ label: "Testing", href: "/testing" }, { label: "Mobile testing" }]}
        label="Track · New · 1 tool"
        title="Mobile testing"
        blurb="Test Android and iOS apps the way mobile teams do. Start with Appium: steps 1 and 2 are live, the next steps are on the way."
        tone="green"
      />
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <div className="grid items-stretch gap-6 md:grid-cols-2">
          <TrackCard
            href={first.href}
            testid="tool-appium"
            tone="green"
            Icon={Smartphone}
            title="Appium"
            meta={`Android · ${APPIUM_LIVE} of ${APPIUM_STEPS.length} steps live`}
            pills={[{ label: `${APPIUM_LIVE} steps live` }]}
            blurb="One WebDriver-based API for native, hybrid and mobile web apps on Android and iOS."
            chips={["Emulators", "Capabilities", "Locators", "Mocha"]}
            cta={`Start step 1: ${first.title}`}
          />
          <div data-testid="appium-steps" className="rounded-3xl border bg-slate-50 p-6 sm:p-7 dark:bg-slate-900/40">
            <h2 className="text-lg font-extrabold">Appium steps</h2>
            <ol className="m-0 mt-5 list-none space-y-4 p-0">
              {APPIUM_STEPS.map((s) => (
                <li key={s.n} className="flex items-center gap-3 text-[15px]">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      s.href ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {s.n}
                  </span>
                  {s.href ? (
                    <Link href={s.href} className="font-bold text-emerald-700 hover:underline dark:text-emerald-400">
                      {s.title}
                    </Link>
                  ) : (
                    <span className="min-w-0 flex-1 font-medium text-muted-foreground">{s.title}</span>
                  )}
                  {s.href && s.isNew && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">New</span>
                  )}
                  {!s.href && <span className="shrink-0 text-xs font-bold text-slate-400">Soon</span>}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-muted-foreground">
              The <Link href="/testing/manual" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">manual testing</Link> and{" "}
              <Link href="/testing/automation" className="font-semibold text-purple-600 hover:underline dark:text-purple-400">automation</Link> tracks are open too.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
