import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { PARAMETERIZE, getAssignmentForUser } from "@/lib/assignments";
import { getRankFor } from "@/lib/leaderboard";
import { PLAYWRIGHT } from "@/lib/tools";
import { SITE_URL } from "@/lib/seo";
import { AnnView } from "../../annotations/_components/ann-view";

export const metadata: Metadata = {
  title: "Parameterized tests assignment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 9 – Parameterized tests", board C.
export default async function ParameterizeAssignmentPage() {
  const { userId } = await auth();
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/testing/parameterize/assignment")}`);

  const assignment = await getAssignmentForUser(userId, PARAMETERIZE, PLAYWRIGHT);
  if (!assignment) redirect("/testing/parameterize");

  const rank = await getRankFor(userId, PARAMETERIZE, PLAYWRIGHT).catch(() => null);
  return <AnnView slug="parameterize" initial={assignment} env={{ BASE_URL: SITE_URL, ASSIGNMENT_TOKEN: assignment.token }} rank={rank} />;
}
