// Copy for the Playwright-only stages (annotations, fixtures, parallel runs, parameterized tests, timeouts, global setup, Allure reports), shared by their card and assignment view.
// Design: Penpot "26 - Testing Learning Path", pages "Stage 4 – Annotations", "Stage 7 – Advanced annotations", "Stage 6 – Advanced fixtures", "Stage 8 – Parallel runs & workers", "Stage 9 – Parameterized tests", "Stage 10 – Timeouts", "Stage 11 – Global setup & teardown", "Stage 12 – Allure reports".
import { ADVANCED_STEPS, ANNOTATION_STEPS, FIXTURE_STEPS, PARALLEL_STEPS, PARAMETERIZE_STEPS, TIMEOUT_STEPS, GLOBAL_SETUP_STEPS, ALLURE_STEPS, type StepId } from "@/lib/assignments";

export const ANN_EXAMPLE = `// tests/practice-page.spec.ts
import { test, expect } from '@playwright/test';

test.describe('annotations practice page', { tag: '@practice' }, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(\`/testing/annotations/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`);
  });

  test('SAVE10 takes 10% off', {
    tag: '@smoke',
    annotation: { type: 'issue', description: 'SAVE10 gives 20% off' },
  }, async ({ page }) => {
    test.fail(); // known bug
    await page.getByTestId('coupon-input').fill('SAVE10');
    await page.getByTestId('coupon-apply').click();
    await expect(page.getByTestId('order-total')).toHaveText('$72.00');
  });

  test('export CSV', { tag: '@regression' }, async ({ page }) => {
    test.slow(); // 90 s instead of 30 s
    await page.getByTestId('export-button').click();
    await expect(page.getByTestId('export-status'))
      .toHaveText('Export ready', { timeout: 45_000 });
  });

  test.fixme('dark-mode export', async () => {});

  test('copy link', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Clipboard is not supported on WebKit');
    test.info().annotations.push({ type: 'browser', description: browserName });
    await page.getByTestId('copy-link').click();
    await expect(page.getByTestId('copy-status')).toHaveText('Link copied');
  });
});

// playwright.config.ts
export default defineConfig({
  forbidOnly: !!process.env.CI,
  use: { baseURL: process.env.BASE_URL },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
  ],
});

# run, then upload results.json
npx playwright test --reporter=json > results.json

# .github/workflows/tests.yml
      - run: npx playwright test --grep @smoke
        env:
          BASE_URL: \${{ secrets.BASE_URL }}
          ASSIGNMENT_TOKEN: \${{ secrets.ASSIGNMENT_TOKEN }}`;

export const ADV_EXAMPLE = `// tests/advanced.spec.ts
import { test, expect } from '@playwright/test';

const practicePage = () => \`/testing/annotations-advanced/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`;

test.describe('charts', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Charts need Chromium');
  test.beforeEach(async ({ page }) => { await page.goto(practicePage()); });

  test('revenue chart shows 6 months', async ({ page }) => {
    await expect(page.getByTestId('chart-bar')).toHaveCount(6);
  });
});

test.describe('settings', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.fixme(isMobile, 'Settings are not on mobile yet');
    await page.goto(practicePage());
  });

  test('turn on email alerts', async ({ page }) => {
    await page.getByTestId('setting-email').click();
    await expect(page.getByTestId('setting-email')).toBeChecked();
  });
});

test.describe('reports', {
  annotation: { type: 'category', description: 'report' },
}, () => {
  test.beforeEach(async ({ page }) => { await page.goto(practicePage()); });

  test('daily summary @fast', {
    annotation: [
      { type: 'issue', description: 'https://github.com/you/app/issues/58' },
      { type: 'owner', description: 'reports team' },
    ],
  }, async ({ page }) => {
    test.info().annotations.push({ type: '_runId', description: String(Date.now()) });
    await expect(page.getByTestId('report-daily')).toBeVisible();
  });

  test('full year report @slow', async ({ page }) => {
    await expect(page.getByTestId('report-year')).toBeVisible();
  });

  test.skip('export to PDF', async ({ page }) => {
    // written, not ready to run
  });
});

// playwright.config.ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'mobile',   use: { ...devices['Pixel 7'] } },
],

# run all three, then upload results.json
npx playwright test --reporter=json > results.json

# .github/workflows/tests.yml (Linux runner: no escaping needed)
      - run: npx playwright test --grep "@fast|@slow"
# On Windows PowerShell: npx playwright test --grep --% "@fast^|@slow"`;

export const FX_EXAMPLE = `// tests/fixtures/auth.ts — a worker account, shared by every test in that worker
import { test as base } from '@playwright/test';

export const authTest = base.extend<{ account: { email: string } }, { workerAccount: { email: string } }>({
  workerAccount: [async ({}, use, workerInfo) => {
    await use({ email: \`worker-\${workerInfo.workerIndex}@lab.test\` });
  }, { scope: 'worker' }],
  // test-scoped view of it, so the report shows which account each test used
  account: async ({ workerAccount }, use, testInfo) => {
    testInfo.annotations.push({ type: 'account', description: workerAccount.email });
    await use(workerAccount);
  },
});

// tests/fixtures/shop.ts — an option, auto logs, an override and a global worker hook
import { test as base } from '@playwright/test';

export const shopTest = base.extend<{ currency: string; saveLogs: void }, { forEachWorker: void }>({
  currency: ['USD', { option: true }],

  saveLogs: [async ({ page }, use, testInfo) => {
    const logs: string[] = [];
    page.on('console', (m) => logs.push(\`[\${m.type()}] \${m.text()}\`));
    await use();
    await testInfo.attach('console', { body: logs.join('\\n'), contentType: 'text/plain' });  // teardown
  }, { auto: true, box: true }],

  page: async ({ page, currency }, use, testInfo) => {
    testInfo.annotations.push({ type: 'currency', description: currency });
    await page.goto(\`/testing/fixtures-advanced/lab?a=\${process.env.ASSIGNMENT_TOKEN}&currency=\${currency}\`);
    await use(page);
  },

  forEachWorker: [async ({}, use) => {
    // runs once per worker, before any test: a global beforeAll
    await use();
  }, { scope: 'worker', auto: true, title: 'worker setup' }],
});

// tests/fixtures/index.ts
import { mergeTests } from '@playwright/test';
export const test = mergeTests(authTest, shopTest);
export { expect } from '@playwright/test';

// tests/practice-page.spec.ts
import { test, expect } from './fixtures';

test('sign up with the worker account', async ({ page, account }) => {
  await page.getByTestId('signup-email').fill(account.email);
  await page.getByTestId('signup-submit').click();
  await expect(page.getByTestId('signed-in-as')).toHaveText(account.email);
});

test('prices use the project currency', async ({ page, currency }) => {
  await expect(page.getByTestId('store-currency')).toHaveText(currency);
});

// playwright.config.ts
workers: 2,
projects: [
  { name: 'usd', use: { currency: 'USD' } },
  { name: 'eu',  use: { currency: 'EUR' } },
],

# run, then upload results.json
npx playwright test --reporter=json > results.json`;

export const PAR_EXAMPLE = `// tests/practice-page.ts — every spec opens the practice page the same way
export const practicePage = () => \`/testing/parallel-runs/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`;

// tests/reports.spec.ts — four independent tests, run side by side
import { test, expect } from '@playwright/test';
import { practicePage } from './practice-page';
test.describe.configure({ mode: 'parallel' });

for (const name of ['daily', 'weekly', 'monthly', 'yearly']) {
  test(\`\${name} report\`, async ({ page }) => {
    await page.goto(practicePage());
    await page.getByTestId(\`report-\${name}-generate\`).click();
    await expect(page.getByTestId(\`report-\${name}-status\`)).toHaveText('Ready');
  });
}

// tests/orders.spec.ts — unique data per test, from testInfo.testId
test('create an order', async ({ page }, testInfo) => {
  const id = \`order-\${testInfo.testId}\`;
  testInfo.annotations.push({ type: 'order', description: id });
  await page.goto(practicePage());
  await page.getByTestId('order-id').fill(id);
  await page.getByTestId('order-create').click();
  await expect(page.getByTestId('order-result')).toHaveText(\`Order \${id} created\`);
});

// tests/checkout.spec.ts — steps that depend on each other
test.describe('checkout', () => {
  test.describe.configure({ mode: 'serial' });
  test('cart is ready', async ({ page }) => {
    await page.goto(practicePage());
    await expect(page.getByTestId('checkout-cart')).toHaveText('Ready');
  });
  test('payment goes through', async ({ page }) => {   // fails: the service is down
    await page.goto(practicePage());
    await page.getByTestId('checkout-pay').click();
    await expect(page.getByTestId('checkout-payment')).toHaveText('Paid');
  });
  test('order is confirmed', async ({ page }) => {      // skipped after the failure
    await page.goto(practicePage());
    await expect(page.getByTestId('checkout-confirm')).toHaveText('Confirmed');
  });
});

// playwright.config.ts
fullyParallel: true,
workers: process.env.CI ? 2 : undefined,
maxFailures: process.env.CI ? 10 : undefined,

# .github/workflows/tests.yml
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2]
    steps:
      - run: npx playwright test --shard=\${{ matrix.shard }}/2`;

export const PRM_EXAMPLE = `// tests/practice-page.ts
export const practicePage = (q = '') => \`/testing/parameterize/lab?a=\${process.env.ASSIGNMENT_TOKEN}\${q}\`;

// tests/greet.spec.ts — one test(), one test per name
import { test, expect } from '@playwright/test';
import { practicePage } from './practice-page';

const people = [
  { name: 'Alice', expected: 'Hello, Alice!' },
  { name: 'Bob', expected: 'Hello, Bob!' },
  { name: 'Charlie', expected: 'Hello, Charlie!' },
];

for (const { name, expected } of people) {
  test(\`greets \${name}\`, async ({ page }) => {
    await page.goto(practicePage(\`&name=\${name}\`));
    await expect(page.getByTestId('greeting')).toHaveText(expected);
  });
}

// a describe per value: its beforeEach runs for each name
people.forEach(({ name, expected }) => {
  test.describe(\`greeting \${name}\`, () => {
    test.beforeEach(async ({ page }) => { await page.goto(practicePage(\`&name=\${name}\`)); });
    test('shows the heading', async ({ page }) => {
      await expect(page.getByTestId('greeting')).toHaveText(expected);
    });
  });
});

// tests/fixtures.ts — an option, set per project
import { test as base } from '@playwright/test';
export type TestOptions = { person: string };
export const test = base.extend<TestOptions>({
  person: ['John', { option: true }],
  page: async ({ page, person }, use, testInfo) => {
    testInfo.annotations.push({ type: 'person', description: person });
    await page.goto(practicePage());
    await page.getByLabel('User Name').fill(person);
    await page.getByText('Enter chat room').click();
    await use(page);
  },
});

// tests/chat.spec.ts
import { test } from './fixtures';
import { expect } from '@playwright/test';
test('welcomes the person', async ({ page, person }) => {
  await expect(page.getByTestId('chat-welcome')).toContainText(person);
});

// tests/coupons.spec.ts — one test per CSV row
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { test, expect } from '@playwright/test';
import { practicePage } from './practice-page';
const records = parse(fs.readFileSync(path.join(__dirname, 'coupons.csv')), { columns: true, skip_empty_lines: true });
for (const rec of records) {
  test(\`coupon \${rec.code}\`, async ({ page }) => {
    await page.goto(practicePage());
    await page.getByTestId('coupon-code').fill(rec.code);
    await page.getByTestId('coupon-apply').click();
    await expect(page.getByTestId('coupon-result')).toHaveText(rec.expected);
  });
}

// tests/coupons.csv
code,expected
SAVE10,Total: $90.00
SAVE25,Total: $75.00
BOGUS,Invalid coupon

// playwright.config.ts
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });
export default defineConfig<TestOptions>({
  use: { baseURL: process.env.BASE_URL },
  projects: [
    { name: 'alice', use: { person: 'Alice' } },
    { name: 'bob',   use: { person: 'Bob' } },
  ],
});

# run both projects, then upload results.json
npx playwright test --reporter=json > results.json`;

export const TMO_EXAMPLE = `// tests/practice-page.ts
export const practicePage = () => \`/testing/timeouts/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`;

// tests/fixtures.ts — sign-in takes 3 s, so the fixture gets its own timeout
import { test as base, type Page } from '@playwright/test';
import { practicePage } from './practice-page';
export const test = base.extend<{ signedIn: Page }>({
  signedIn: [async ({ page }, use) => {
    await page.goto(practicePage());
    await page.getByTestId('sign-in').click();
    await page.getByText('Signed in as tester').waitFor({ timeout: 5_000 });
    await use(page);
  }, { timeout: 20_000 }],
});

// tests/timeouts.spec.ts
import { test } from './fixtures';
import { expect } from '@playwright/test';

test('builds the sales report', async ({ signedIn: page }) => {
  await page.getByTestId('build-report').click();
  // takes 7 s: past the 5 s expect timeout
  await expect(page.getByTestId('report-status')).toHaveText('Report ready', { timeout: 10_000 });
});

test('exports the CSV', async ({ signedIn: page }) => {
  test.slow(); // takes 35 s: past the 30 s test timeout
  await page.getByTestId('export-csv').click();
  await expect(page.getByTestId('export-status')).toHaveText('Export finished', { timeout: 45_000 });
});

// playwright.config.ts
export default defineConfig({
  timeout: 30_000,
  globalTimeout: 10 * 60_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: process.env.BASE_URL,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
});

# run, then upload results.json
npx playwright test --reporter=json > results.json`;

export const GST_EXAMPLE = `// tests/practice-page.ts
export const practicePage = () => \`/testing/global-setup/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`;

// tests/global.setup.ts — signs in once, saves the session
import { test as setup, expect } from '@playwright/test';
import { practicePage } from './practice-page';
const authFile = 'playwright/.auth/user.json';

setup('sign in', async ({ page }) => {
  await page.goto(practicePage());
  await page.getByLabel('User Name').fill('tester');
  await page.getByLabel('Password').fill('playwright');
  await page.getByTestId('member-sign-in').click();
  await expect(page.getByTestId('member-status')).toHaveText('Signed in as tester');
  await page.context().storageState({ path: authFile });
});

// tests/members.spec.ts — starts signed in
import { test, expect } from '@playwright/test';
import { practicePage } from './practice-page';
test('opens the account already signed in', async ({ page }) => {
  await page.goto(practicePage());
  await expect(page.getByTestId('session-source')).toHaveText('Restored from saved state');
});

// tests/global.teardown.ts — runs after every project that depends on setup
import { test as teardown } from '@playwright/test';
import { practicePage } from './practice-page';
teardown('sign out', async ({ browser }) => {
  const page = await browser.newPage({ storageState: 'playwright/.auth/user.json' });
  await page.goto(practicePage());
  await page.getByTestId('member-sign-out').click();
});

// playwright.config.ts
export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /global\\.setup\\.ts/, teardown: 'cleanup' },
    { name: 'cleanup', testMatch: /global\\.teardown\\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});

# .gitignore
playwright/.auth

# run, then upload results.json
npx playwright test --reporter=json > results.json`;

export const ALR_EXAMPLE = `// npm i -D allure-playwright allure-commandline
// tests/checkout.spec.ts
import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';

test('a coupon takes 10% off the Team plan', async ({ page }) => {
  await allure.epic('Shop');
  await allure.feature('Checkout');
  await allure.story('Apply a coupon');
  await allure.severity('critical');
  await allure.owner('qa-team');

  await page.goto(\`/testing/allure-reports/lab?a=\${process.env.ASSIGNMENT_TOKEN}\`);

  await allure.step('Choose the Team plan', async () => {
    await page.getByTestId('plan-team').click();
  });
  await allure.step('Place the order', async () => {
    await allure.step('Apply SAVE10', async () => {
      await page.getByLabel('Coupon').fill('SAVE10');
      await page.getByTestId('apply-coupon').click();
    });
    await allure.step('Pay', async () => {
      await page.getByTestId('place-order').click();
    });
  });

  await expect(page.getByTestId('receipt-total')).toHaveText('$36.00');
  await allure.attachment('receipt', await page.getByTestId('receipt').screenshot(), 'image/png');
});

// playwright.config.ts
reporter: [['list'], ['allure-playwright']],

# .gitignore
allure-results
allure-report

# run with both reporters, then upload results.json
npx playwright test --reporter=json,allure-playwright > results.json
npx allure generate allure-results -o allure-report --clean`;

export type AnnSlug = "annotations" | "annotations-advanced" | "fixtures-advanced" | "parallel-runs" | "parameterize" | "timeouts" | "global-setup" | "allure-reports";

type StageCopy = {
  name: string; // breadcrumb label
  title: string; // assignment page heading
  completeTitle: string;
  completeText: string;
  steps: { id: StepId; group: string; label: string }[];
  reportChecks: number;
  how: string[];
  example: string;
  projects?: { title?: string; note: string; code: string };
  multiReport?: boolean; // several reports, each adding the checks it passes (the commands are in `projects`)
  card: { title: string; blurb: string; points: string[]; checksLine: string; minutes: string };
};

export const ANN_STAGES: Record<AnnSlug, StageCopy> = {
  annotations: {
    name: "Playwright annotations",
    title: "Assignment: Playwright annotations",
    completeTitle: "Annotations assignment complete!",
    completeText: "Every annotation proved itself in a real run, and CI runs your @smoke tests.",
    steps: ANNOTATION_STEPS,
    reportChecks: 6,
    how: [
      "Open your practice page link and write one test per panel",
      "Add the annotation each panel needs",
      "Run all projects with --reporter=json and upload the file",
      "Push, add forbidOnly and a @smoke CI run, then check the repo",
    ],
    example: ANN_EXAMPLE,
    card: {
      title: "Annotate a real test suite",
      blurb: "The annotations practice page has a known bug, a slow export, an unfinished feature and a button WebKit can’t use. Annotate each test, upload your JSON report, and push the suite.",
      points: ["Each built-in annotation proves itself in a real run", "Tags and custom annotations show up in your report", "CI runs a @smoke subset and blocks a stray test.only"],
      checksLine: "1 practice page run · 6 from your report · 3 GitHub checks",
      minutes: "Takes about 45–60 minutes",
    },
  },
  "annotations-advanced": {
    name: "Advanced annotations",
    title: "Assignment: advanced annotations",
    completeTitle: "Advanced annotations complete!",
    completeText: "Your groups skip and fixme per project, and CI combines tags with --grep.",
    steps: ADVANCED_STEPS,
    reportChecks: 5,
    how: [
      "Open your practice page link and write a describe block per area",
      "Skip the charts group off Chromium and fixme settings on mobile",
      "Run chromium, firefox and mobile with --reporter=json, upload the file",
      "Push, add a combined --grep run in CI, then check the repo",
    ],
    example: ADV_EXAMPLE,
    projects: {
      note: "The group checks compare projects: a group must be skipped (or fixme) in one and run in another.",
      code: `projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'mobile',   use: { ...devices['Pixel 7'] } },
],`,
    },
    card: {
      title: "Annotate whole groups",
      blurb: "The advanced practice page has Chromium-only charts, a settings page that doesn’t work on mobile yet and a reports list to tag. Run three projects, upload your report, and push the suite.",
      points: ["Group skip and hook fixme prove themselves per project", "Several annotations, title tags and a hidden one in your report", "CI combines tags with OR or AND in --grep"],
      checksLine: "1 practice page run · 5 from your report · 4 GitHub checks",
      minutes: "Takes about 45–60 minutes · finish stages 4 and 5 first",
    },
  },
  "fixtures-advanced": {
    name: "Advanced fixtures",
    title: "Assignment: advanced fixtures",
    completeTitle: "Advanced fixtures complete!",
    completeText: "Your fixture layer cleans up, shares accounts per worker and changes per project.",
    steps: FIXTURE_STEPS,
    reportChecks: 3,
    how: [
      "Open your practice page link and build fixtures in two files you merge",
      "A worker account, an auto log fixture and a currency option",
      "Run two projects with 2+ workers and --reporter=json, upload the file",
      "Push, then check the repo for teardown, mergeTests, an override and a global hook",
    ],
    example: FX_EXAMPLE,
    projects: {
      note: "The report compares workers (one account each) and projects (one currency each).",
      code: `workers: 2,
projects: [
  { name: 'usd', use: { currency: 'USD' } },
  { name: 'eu',  use: { currency: 'EUR' } },
],`,
    },
    card: {
      title: "Build a fixture layer",
      blurb: "The fixtures practice page has sign-up, a store with prices per currency and a console that logs errors. Give each worker its own account, attach logs to every test, and set the currency per project.",
      points: ["Auto, worker and option fixtures prove themselves in your report", "Your report shows one account per worker", "Teardown, mergeTests and overrides checked on GitHub"],
      checksLine: "1 practice page run · 3 from your report · 4 GitHub checks",
      minutes: "Takes about 60 minutes · finish stage 5 first",
    },
  },
  "parallel-runs": {
    name: "Parallel runs & workers",
    title: "Assignment: parallel runs & workers",
    completeTitle: "Parallel runs complete!",
    completeText: "Your suite runs side by side, keeps its data apart, stops early and shards in CI.",
    steps: PARALLEL_STEPS,
    reportChecks: 5,
    how: [
      "Open your practice page link: a parallel reports file and unique order IDs",
      "A serial checkout that hits the broken payment step",
      "Upload a normal run, a --max-failures=1 run and a --shard=1/2 run",
      "Push a CI shard matrix and the config, then check the repo",
    ],
    example: PAR_EXAMPLE,
    multiReport: true,
    projects: {
      title: "Runs to upload",
      note: "Upload as many reports as you need. Each one adds the checks it passes.",
      code: `# 1. normal run
npx playwright test --reporter=json > run.json
# 2. stop after the payment failure
npx playwright test --max-failures=1 \\
  --reporter=json > stop.json
# 3. one shard
npx playwright test --shard=1/2 \\
  --reporter=json > shard.json`,
    },
    card: {
      title: "Run it fast, keep it stable",
      blurb: "The order desk practice page has orders to create, a checkout in three steps and a payment step that is broken. Run in parallel and in order, stop early, shard, and upload your reports.",
      points: ["Your reports show parallel, serial and sharded runs", "Each test's data comes from its own testId", "CI shards the suite; the config sets workers and maxFailures"],
      checksLine: "1 practice page run · 5 from your reports · 3 GitHub checks",
      minutes: "Takes about 60 minutes · finish stage 7 first",
    },
  },
  parameterize: {
    name: "Parameterized tests",
    title: "Assignment: parameterized tests",
    completeTitle: "Parameterized tests complete!",
    completeText: "One test now covers many values: from a list, from each project, from .env and from a CSV file.",
    steps: PARAMETERIZE_STEPS,
    reportChecks: 3,
    how: [
      "Open your practice page link: greet 3+ names from one test() in a loop",
      "Wrap each name in a describe block with its own beforeEach",
      "Add a person option, set it in two projects, run with --reporter=json and upload",
      "Load .env with dotenv, add coupon tests from a CSV file, push and check the repo",
    ],
    example: PRM_EXAMPLE,
    projects: {
      note: "The option check compares projects: each one must report a different person.",
      code: `projects: [
  { name: 'alice', use: { person: 'Alice' } },
  { name: 'bob',   use: { person: 'Bob' } },
],`,
    },
    card: {
      title: "Test every value, not just one",
      blurb: "The greeter practice page greets any name, opens a chat room as a person and applies coupons. Loop over names, set the person per project, read coupons from a CSV file, and upload your report.",
      points: ["Your report shows one test() running for many values", "An option fixture gives each project its own person", ".env with dotenv and CSV-driven tests checked on GitHub"],
      checksLine: "1 practice page run · 3 from your report · 3 GitHub checks",
      minutes: "Takes about 45–60 minutes · finish stage 6 first",
    },
  },
  timeouts: {
    name: "Timeouts",
    title: "Assignment: timeouts",
    completeTitle: "Timeouts complete!",
    completeText: "Your slow steps get exactly the time they need, and a stuck run can't hold CI forever.",
    steps: TIMEOUT_STEPS,
    reportChecks: 3,
    how: [
      "Open your practice page link and build the sales report: it takes 7 s, so raise that assertion's timeout",
      "Export the CSV: it takes 35 s, so give the test more time with test.slow() or test.setTimeout()",
      "Add globalTimeout to the config, run with --reporter=json and upload results.json",
      "Set timeout, expect.timeout, actionTimeout and navigationTimeout, sign in from a fixture with its own timeout, push and check the repo",
    ],
    example: TMO_EXAMPLE,
    card: {
      title: "Give slow steps the time they need",
      blurb: "The report builder practice page builds a report in 7 seconds, exports in 35 and signs in in 3. Default timeouts fail the first two. Raise the right timeout for each, add a global timeout, and upload your report.",
      points: ["Your report shows an assertion and a test that outlived the defaults", "A global timeout caps the whole run", "Config timeouts and a fixture timeout checked on GitHub"],
      checksLine: "1 practice page run · 3 from your report · 3 GitHub checks",
      minutes: "Takes about 30–45 minutes · finish stage 6 first",
    },
  },
  "global-setup": {
    name: "Global setup & teardown",
    title: "Assignment: global setup & teardown",
    completeTitle: "Global setup & teardown complete!",
    completeText: "Your suite signs in once, every test starts signed in, and a teardown cleans up after the last one.",
    steps: GLOBAL_SETUP_STEPS,
    reportChecks: 2,
    how: [
      "Write global.setup.ts: open your practice page link, sign in (password: playwright) and save storageState",
      "Add a setup project and make your test project depend on it, with use: { storageState }",
      "Give the setup project a teardown project that signs out, run with --reporter=json and upload",
      "Git-ignore playwright/.auth, push and check the repo",
    ],
    example: GST_EXAMPLE,
    projects: {
      note: "The report checks read the order your projects ran in: setup first, teardown last.",
      code: `projects: [
  { name: 'setup', testMatch: /global\\.setup\\.ts/, teardown: 'cleanup' },
  { name: 'cleanup', testMatch: /global\\.teardown\\.ts/ },
  { name: 'chromium', dependencies: ['setup'],
    use: { storageState: 'playwright/.auth/user.json' } },
],`,
    },
    card: {
      title: "Sign in once, for every test",
      blurb: "The members area practice page remembers who signed in. A setup project signs in once and saves storageState, your tests start signed in, and a teardown project signs out after the last one.",
      points: ["The practice page sees your tests arrive already signed in", "Your report shows setup ran first and teardown ran last", "dependencies, teardown and storageState checked on GitHub"],
      checksLine: "2 practice page checks · 2 from your report · 3 GitHub checks",
      minutes: "Takes about 30–45 minutes · finish stage 5 first",
    },
  },
  "allure-reports": {
    name: "Allure reports",
    title: "Assignment: Allure reports",
    completeTitle: "Allure reports complete!",
    completeText: "Your report reads like a story: features, severity, owners, steps and a screenshot, built in CI on every push.",
    steps: ALLURE_STEPS,
    reportChecks: 4,
    how: [
      "Install allure-playwright and allure-commandline, and add the reporter to your config",
      "Open your practice page link and label a checkout test: epic, feature, story, severity and owner",
      "Group it into allure.step blocks, one inside another, and attach a screenshot of the receipt",
      "Run with --reporter=json,allure-playwright and upload results.json, then push a CI job that builds the report",
    ],
    example: ALR_EXAMPLE,
    projects: {
      title: "Run it",
      note: "Use both reporters: JSON for the upload here, allure-playwright for your Allure report. The Allure labels travel inside the JSON report.",
      code: `npx playwright test --reporter=json,allure-playwright > results.json
npx allure generate allure-results -o allure-report --clean`,
    },
    card: {
      title: "Make your report tell the story",
      blurb: "The checkout desk practice page has a plan, a coupon and a receipt. Label your tests by feature and severity, group them into readable steps, attach the receipt, and build the Allure report in CI.",
      points: ["Your report shows epic, feature, story, severity and owner", "Nested steps and a screenshot of the receipt", "Reporter, .gitignore and the CI build checked on GitHub"],
      checksLine: "1 practice page check · 4 from your report · 3 GitHub checks",
      minutes: "Takes about 30–45 minutes · finish stage 4 first",
    },
  },
};
