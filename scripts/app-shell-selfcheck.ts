// Checks which pages get the signed-in app shell.  Run: npx tsx scripts/app-shell-selfcheck.ts
import assert from "node:assert/strict";
import { usesAppShell } from "../app/(marketing)/_components/app-shell-paths";

const shell = ["/testing", "/testing/leaderboard", "/testing/ui-automation", "/testing/ui-automation/assignment", "/testing/automation/cypress", "/dsa", "/dsa/foundations/tracing"];
const landing = ["/", "/testingx", "/dsa-old", "/testing/ui-automation/login", "/testing/ui-automation/signup", "/testing/page-objects/shop", "/testing/timeouts/lab", "/testing/cross-browser/shop/cart"];

for (const p of shell) assert.equal(usesAppShell(p, true), true, `${p} should use the app shell`);
for (const p of [...shell, ...landing]) assert.equal(usesAppShell(p, false), false, `${p} signed out should keep the landing frame`);
for (const p of landing) assert.equal(usesAppShell(p, true), false, `${p} should keep the landing frame`);
console.log("app-shell selfcheck: ok");
