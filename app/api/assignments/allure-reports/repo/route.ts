import { ALLURE_REPORTS } from "@/lib/assignments";
import { checkAllureRepoForAssignment } from "@/lib/framework-repo-check";
import { repoHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export const POST = repoHandler(ALLURE_REPORTS, checkAllureRepoForAssignment);
