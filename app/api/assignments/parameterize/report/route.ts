import { PARAMETERIZE } from "@/lib/assignments";
import { evaluateParameterizeReport } from "@/lib/prm-report";
import { reportHandler } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

export const POST = reportHandler(PARAMETERIZE, evaluateParameterizeReport);
