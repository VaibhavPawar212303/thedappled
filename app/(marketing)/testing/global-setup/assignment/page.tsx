import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { GLOBAL_SETUP, getAssignmentForUser } from "@/lib/assignments";
import { getRankFor } from "@/lib/leaderboard";
import { PLAYWRIGHT } from "@/lib/tools";
import { SITE_URL } from "@/lib/seo";
import { AnnView } from "../../annotations/_components/ann-view";

export const metadata: Metadata = {
  title: "Global setup & teardown assignment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 11 – Global setup & teardown", board C.
export default async function GlobalSetupAssignmentPage() {
  const { userId } = await auth();
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/testing/global-setup/assignment")}`);

  const assignment = await getAssignmentForUser(userId, GLOBAL_SETUP, PLAYWRIGHT);
  if (!assignment) redirect("/testing/global-setup");

  const rank = await getRankFor(userId, GLOBAL_SETUP, PLAYWRIGHT).catch(() => null);
  return <AnnView slug="global-setup" initial={assignment} env={{ BASE_URL: SITE_URL, ASSIGNMENT_TOKEN: assignment.token }} rank={rank} />;
}
