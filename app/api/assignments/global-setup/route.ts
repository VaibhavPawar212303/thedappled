import { GLOBAL_SETUP } from "@/lib/assignments";
import { statusHandlers } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

// Stage 11 is Playwright only: any ?tool= is ignored.
const handlers = statusHandlers(GLOBAL_SETUP);
export const GET = handlers.GET;
export const POST = handlers.POST;
