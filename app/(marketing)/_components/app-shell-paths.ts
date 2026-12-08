// Practice pages that learners' automated tests drive (e.g. /testing/ui-automation/login): their DOM
// must stay exactly as the tests expect, so they keep the landing frame even for signed-in learners.
const DEMO_PAGE = /^\/testing\/[^/]+\/(lab|shop|login|signup)(\/|$)/;

// True when a signed-in learner on this path gets the app shell (sidebar + navbar) like /dashboard.
// Design: Penpot file 26 / 27 → page "Signed-in layout".
export function usesAppShell(pathname: string, signedIn: boolean): boolean {
  if (!signedIn || DEMO_PAGE.test(pathname)) return false;
  return /^\/(testing|dsa)(\/|$)/.test(pathname);
}
