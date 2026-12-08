"use client";

import { usePathname } from "next/navigation";
import { LandingNavbar } from "@/app/_components/landing-navbar";
import { AppShell } from "@/app/(dashboard)/_components/app-shell";
import { usesAppShell } from "./app-shell-paths";

export function MarketingFrame({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  if (usesAppShell(pathname, signedIn)) return <AppShell flush>{children}</AppShell>;
  return (
    <div className="h-full">
      <LandingNavbar />
      <main className="pt-20 h-full">{children}</main>
    </div>
  );
}
