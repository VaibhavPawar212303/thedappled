import { PARAMETERIZE } from "@/lib/assignments";
import { statusHandlers } from "@/lib/ann-routes";

export const dynamic = "force-dynamic";

// Stage 9 is Playwright only: any ?tool= is ignored.
const handlers = statusHandlers(PARAMETERIZE);
export const GET = handlers.GET;
export const POST = handlers.POST;
