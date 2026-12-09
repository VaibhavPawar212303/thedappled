import { ALLURE_REPORTS } from "@/lib/assignments";
import { evaluateAllureReport } from "@/lib/alr-report";
import { reportHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

export const POST = reportHandler(ALLURE_REPORTS, evaluateAllureReport);
