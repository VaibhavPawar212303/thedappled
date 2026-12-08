import { auth } from "@clerk/nextjs/server";
import { MarketingFrame } from "./_components/marketing-frame";

// Signed-in learners see Testing and DSA inside the app shell; everyone else gets the landing navbar.
// Reading auth here (not on the client) avoids a flash of the wrong frame on first paint.
const MarketingLayout = async ({ children }: { children: React.ReactNode }) => {
  const { userId } = await auth();
  return <MarketingFrame signedIn={Boolean(userId)}>{children}</MarketingFrame>;
};

export default MarketingLayout;
