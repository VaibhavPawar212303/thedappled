import { GLOBAL_SETUP } from "@/lib/assignments";
import { checkGlobalSetupRepoForAssignment } from "@/lib/framework-repo-check";
import { repoHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export const POST = repoHandler(GLOBAL_SETUP, checkGlobalSetupRepoForAssignment);
