import { ALLURE_REPORTS } from "@/lib/assignments";
import { statusHandlers } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

// Stage 12 is Playwright only: any ?tool= is ignored.
const handlers = statusHandlers(ALLURE_REPORTS);
export const GET = handlers.GET;
export const POST = handlers.POST;
