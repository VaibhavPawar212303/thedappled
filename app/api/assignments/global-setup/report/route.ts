import { GLOBAL_SETUP } from "@/lib/assignments";
import { evaluateGlobalSetupReport } from "@/lib/gst-report";
import { reportHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

export const POST = reportHandler(GLOBAL_SETUP, evaluateGlobalSetupReport);
