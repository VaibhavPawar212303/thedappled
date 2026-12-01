import { TIMEOUTS } from "@/lib/assignments";
import { evaluateTimeoutsReport } from "@/lib/tmo-report";
import { reportHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

export const POST = reportHandler(TIMEOUTS, evaluateTimeoutsReport);
