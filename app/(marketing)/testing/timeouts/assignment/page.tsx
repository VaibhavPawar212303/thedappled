import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { TIMEOUTS, getAssignmentForUser } from "@/lib/assignments";
import { getRankFor } from "@/lib/leaderboard";
import { PLAYWRIGHT } from "@/lib/tools";
import { SITE_URL } from "@/lib/seo";
import { AnnView } from "../../annotations/_components/ann-view";

export const metadata: Metadata = {
  title: "Timeouts assignment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 10 – Timeouts", board C.
export default async function TimeoutsAssignmentPage() {
  const { userId } = await auth();
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/testing/timeouts/assignment")}`);

  const assignment = await getAssignmentForUser(userId, TIMEOUTS, PLAYWRIGHT);
  if (!assignment) redirect("/testing/timeouts");

  const rank = await getRankFor(userId, TIMEOUTS, PLAYWRIGHT).catch(() => null);
  return <AnnView slug="timeouts" initial={assignment} env={{ BASE_URL: SITE_URL, ASSIGNMENT_TOKEN: assignment.token }} rank={rank} />;
}
