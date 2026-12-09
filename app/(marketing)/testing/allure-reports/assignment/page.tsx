import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { ALLURE_REPORTS, getAssignmentForUser } from "@/lib/assignments";
import { getRankFor } from "@/lib/leaderboard";
import { PLAYWRIGHT } from "@/lib/tools";
import { SITE_URL } from "@/lib/seo";
import { AnnView } from "../../annotations/_components/ann-view";

export const metadata: Metadata = {
  title: "Allure reports assignment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Design: Penpot "26 - Testing Learning Path", page "Stage 12 – Allure reports", board C.
export default async function AllureAssignmentPage() {
  const { userId } = await auth();
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/testing/allure-reports/assignment")}`);

  const assignment = await getAssignmentForUser(userId, ALLURE_REPORTS, PLAYWRIGHT);
  if (!assignment) redirect("/testing/allure-reports");

  const rank = await getRankFor(userId, ALLURE_REPORTS, PLAYWRIGHT).catch(() => null);
  return <AnnView slug="allure-reports" initial={assignment} env={{ BASE_URL: SITE_URL, ASSIGNMENT_TOKEN: assignment.token }} rank={rank} />;
}
