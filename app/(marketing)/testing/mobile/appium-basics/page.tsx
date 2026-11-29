import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { CodeBlock } from "@/app/(marketing)/dsa/_components/code-block";
import { APPIUM_BASICS_QUIZ, APPIUM_STEPS } from "@/lib/appium-lessons";
import { AppiumQuiz } from "../_components/appium-quiz";

// Appium step 1 of the Mobile testing track. The code follows a real Appium framework: TypeScript + Mocha,
// WebdriverIO as the client only (remote()), Appium 3 with UiAutomator2, the WebdriverIO demo app.
// Design: Penpot "26 - Testing Learning Path", page "Mobile 1 – Appium basics", board "Appium 1 — Appium basics — desktop (new)".

export const metadata: Metadata = {
  title: "Appium basics – what Appium is, capabilities, sessions, locators and your first test",
  description:
    "Mobile testing step 1: how a test reaches an Android phone through the Appium server and UiAutomator2, capabilities, your first session with WebdriverIO, which locator to use, and a first Mocha test, with a 5-question check.",
  alternates: { canonical: "/testing/mobile/appium-basics" },
};

const TOC = [
  { id: "what-is-appium", label: "What is Appium?" },
  { id: "how-it-works", label: "How a test reaches the phone" },
  { id: "what-you-need", label: "What you need" },
  { id: "capabilities", label: "Capabilities" },
  { id: "first-session", label: "Your first session" },
  { id: "locators", label: "Finding elements" },
  { id: "first-test", label: "Your first test" },
];

const APP_KINDS = [
  { t: "Native app", d: "Built for the phone (Kotlin, Swift). Installed from an .apk or .ipa." },
  { t: "Hybrid app", d: "A native shell with web pages inside (a WebView)." },
  { t: "Mobile web", d: "A website in Chrome on Android or Safari on iOS." },
];

const FLOW = [
  { t: "Your test", d: "TypeScript + Mocha", tone: "blue" },
  { t: "Appium server", d: "127.0.0.1:4723", tone: "green" },
  { t: "UiAutomator2", d: "Android driver", tone: "green" },
  { t: "Emulator", d: "emulator-5554", tone: "slate" },
  { t: "The app", d: "com.wdiodemoapp", tone: "slate" },
] as const;

const FLOW_TONE = {
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const NEEDS = [
  { t: "Node.js 20.19 or newer", d: "Appium 3 runs on Node." },
  { t: "Android SDK and ANDROID_HOME", d: "Gives you adb and the emulator." },
  { t: "An emulator or a phone", d: "It must show as “device” in adb devices." },
  { t: "Appium + the UiAutomator2 driver", d: "Installed in the project with npm, no global install." },
  { t: "The app file", d: "An .apk, for example the WebdriverIO demo app in apps/." },
];

const TERMINAL_SETUP = `# is the emulator connected?
adb devices
# emulator-5554   device

# install Appium, the Android driver and the test tools into the project
npm install -D appium appium-uiautomator2-driver webdriverio mocha chai tsx`;

const CAPS = `{
  "android": {
    "platformName": "Android",
    "appium:automationName": "UiAutomator2",
    "appium:udid": "emulator-5554",
    "appium:app": "apps/android.wdio.native.app.v2.2.0.apk",
    "appium:appPackage": "com.wdiodemoapp",
    "appium:appActivity": ".MainActivity",
    "appium:newCommandTimeout": 240,
    "appium:autoGrantPermissions": true
  }
}`;

const CAP_NOTES = [
  { k: "platformName", d: "Android or iOS" },
  { k: "automationName", d: "which driver runs the commands" },
  { k: "udid", d: "which device, as adb devices shows it" },
  { k: "app", d: "the .apk to install" },
  { k: "appPackage / appActivity", d: "the app's id and its first screen" },
  { k: "newCommandTimeout", d: "seconds without a command before Appium ends the session" },
  { k: "autoGrantPermissions", d: "accepts camera and location pop-ups for you" },
];

const FIRST_SESSION = `import { readFileSync } from 'node:fs';
import { remote } from 'webdriverio';

const caps = JSON.parse(readFileSync('capabilities/android.json', 'utf-8')).android;

const driver = await remote({
    hostname: '127.0.0.1',
    port: 4723, // the Appium server
    capabilities: caps, // from capabilities/android.json
});
await driver.$('~Home-screen').waitForDisplayed(); // the app is open
await driver.$('~Login').click(); // tap the Login tab
await driver.deleteSession(); // always close it`;

const LIFECYCLE = [
  { t: "Start Appium", d: "npm run appium" },
  { t: "Open a session", d: "remote({ capabilities })" },
  { t: "Send commands", d: "$('~Login').click()" },
  { t: "Close it", d: "deleteSession()" },
];

const LOCATORS = [
  { t: "Accessibility id", ex: "$('~Login')", d: "Best: set on purpose by the developers, works on Android and iOS." },
  { t: "Resource id", ex: "$('id:com.app:id/submit')", d: "Good: the Android view id." },
  { t: "UiSelector", ex: "$('android=new UiSelector().text(\"Login\")')", d: "Android only; can also scroll to an element." },
  { t: "XPath", ex: "$('//android.widget.Button[@text=\"Login\"]')", d: "Last resort: slow, and breaks when the layout changes." },
];

const FRAMEWORK = [
  { f: "capabilities/android.json", d: "device and app (section 4)" },
  { f: "src/core/appiumServer.ts", d: "starts Appium on port 4723" },
  { f: "src/core/driver.ts", d: "the remote() session, $ and $$" },
  { f: "src/hooks/rootHooks.ts", d: "one session per run, a screenshot when a test fails" },
  { f: "tests/screenobjects/", d: "one class per screen — you write these", mine: true },
  { f: "tests/specs/", d: "your Mocha tests — you write these", mine: true },
];

const HOME_SCREEN = `import { $ } from '../../src/core/driver.js';
import AppScreen from './AppScreen.js';

class HomeScreen extends AppScreen {
    constructor () {
        super('~Home-screen'); // root element
    }

    private get loginTab () {return $('~Login');}

    async openLogin () {
        await this.loginTab.click();
    }
}

export default new HomeScreen();`;

const LOGIN_SCREEN = `import AppScreen from './AppScreen.js';

class LoginScreen extends AppScreen {
    constructor () {
        super('~Login-screen');
    }
}

export default new LoginScreen();`;

const SPEC = `import HomeScreen from '../screenobjects/HomeScreen.js';
import LoginScreen from '../screenobjects/LoginScreen.js';
import { relaunchApp } from '../helpers/Utils.js';

describe('Home screen', () => {
    before(async () => {
        await relaunchApp(); // start every spec from a fresh app
    });

    it('opens Login from the tab bar', async () => {
        await HomeScreen.waitForIsShown();
        await HomeScreen.openLogin();
        await LoginScreen.waitForIsShown(); // fails the test if Login never appears
    });
});`;

const RUN = `npm test                                  # starts Appium, runs every spec
npx mocha tests/specs/app.home.spec.ts    # just this one`;

function SectionHead({ n, id, title }: { n: number; id: string; title: string }) {
  return (
    <>
      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Section {n}</p>
      <h2 id={id} className="mt-1 scroll-mt-24 text-3xl font-extrabold tracking-tight">
        {title}
      </h2>
    </>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-[17px] leading-relaxed text-slate-700 dark:text-slate-300">{children}</p>;
}

function KeyIdea({ title = "Key idea", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-xl border border-emerald-200 border-l-[6px] border-l-emerald-600 bg-emerald-50 p-5 dark:border-emerald-900 dark:border-l-emerald-500 dark:bg-emerald-950/40">
      <p className="font-bold text-emerald-700 dark:text-emerald-300">{title}</p>
      <p className="mt-1 text-emerald-900 dark:text-emerald-200">{children}</p>
    </div>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-2xl border bg-card p-5">
      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{title}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{children}</p>
    </div>
  );
}

const code = "rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-slate-800";

export default function AppiumBasicsPage() {
  const next = APPIUM_STEPS.find((s) => s.n === 2);
  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        <div className="pointer-events-none absolute -right-16 top-12 h-72 w-72 rounded-full bg-emerald-200/60 blur-2xl dark:bg-emerald-900/20" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/testing" className="hover:text-foreground">Testing</Link>
            <span aria-hidden="true">/</span>
            <Link href="/testing/mobile" className="hover:text-foreground">Mobile testing</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="font-semibold text-foreground">1. Appium basics</span>
          </nav>
          <span className="mt-5 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Mobile · Appium · Step 1 of {APPIUM_STEPS.length}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Appium basics</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            What Appium is, how a test reaches a phone, the capabilities that start a session, how to find elements, and your first test in a
            real Appium framework.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> About 25 minutes</span>
            <span aria-hidden="true">·</span>
            <span>{TOC.length} short sections</span>
            <span aria-hidden="true">·</span>
            <span>5-question check at the end</span>
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:px-8 lg:grid-cols-[1fr_280px]">
        <article className="min-w-0 space-y-16">
          <section>
            <SectionHead n={1} id="what-is-appium" title="What is Appium?" />
            <P>
              Appium is a free, open-source tool that drives a mobile app the way a person would: it taps, types, swipes and reads the screen.
              Your test sends the commands; Appium carries them out on an emulator or a real phone. You never change the app to test it.
            </P>
            <Note title="Real world">
              A food-delivery app ships every week and runs on thousands of Android phone models. Nobody can tap through login, search and
              checkout on each one by hand before every release. An Appium test does it in minutes, on every build.
            </Note>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {APP_KINDS.map((k) => (
                <div key={k.t} className="rounded-2xl border bg-card p-5">
                  <p className="font-extrabold">{k.t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{k.d}</p>
                </div>
              ))}
            </div>
            <KeyIdea>One API for Android and iOS: the same commands drive both, only the driver underneath changes.</KeyIdea>
          </section>

          <section>
            <SectionHead n={2} id="how-it-works" title="How a test reaches the phone" />
            <P>
              Appium is a server. Your test talks to it over HTTP using the W3C WebDriver protocol, the same protocol Selenium uses for
              browsers. The server passes each command to a driver that knows one platform: UiAutomator2 for Android, XCUITest for iOS.
            </P>
            <ol data-testid="appium-flow" className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-5">
              {FLOW.map((b, i) => (
                <li key={b.t} className="relative">
                  <div className={`flex h-full flex-col items-center justify-center rounded-xl px-2 py-4 text-center ${FLOW_TONE[b.tone]}`}>
                    <span className="font-extrabold">{b.t}</span>
                    <span className={`mt-1 text-xs ${i > 0 ? "font-mono" : ""}`}>{b.d}</span>
                  </div>
                  {i < FLOW.length - 1 && (
                    <ArrowRight className="mx-auto my-1 h-4 w-4 rotate-90 text-slate-400 sm:absolute sm:-right-3 sm:top-1/2 sm:my-0 sm:-translate-y-1/2 sm:rotate-0" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
            <Note title="Think of a restaurant">
              You (the test) order from the waiter (the Appium server), who tells the right kitchen (the driver) what to cook.
            </Note>
          </section>

          <section>
            <SectionHead n={3} id="what-you-need" title="What you need" />
            <ul className="m-0 mt-6 list-none space-y-3 p-0">
              {NEEDS.map((n) => (
                <li key={n.t} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="font-bold">{n.t}</span>
                    <span className="block text-sm text-muted-foreground">{n.d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <CodeBlock file="Terminal" code={TERMINAL_SETUP} copy />
            </div>
          </section>

          <section>
            <SectionHead n={4} id="capabilities" title="Capabilities: what to start, and where" />
            <P>
              Capabilities are the settings sent when a session starts. They tell Appium which platform, which driver, which device and which
              app. In the framework they live in one file, <code className={code}>capabilities/android.json</code>, so the tests and Appium
              tools read the same settings.
            </P>
            <div className="mt-6 grid gap-6 md:grid-cols-[1fr_250px]">
              <div className="min-w-0">
                <CodeBlock file="capabilities/android.json" code={CAPS} copy />
              </div>
              <dl className="m-0 space-y-3">
                {CAP_NOTES.map((c) => (
                  <div key={c.k}>
                    <dt className="font-mono text-[13px] font-bold text-emerald-700 dark:text-emerald-400">{c.k}</dt>
                    <dd className="m-0 text-sm text-muted-foreground">{c.d}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/40">
              <p className="font-bold text-amber-800 dark:text-amber-300">Watch the prefix</p>
              <p className="mt-1 text-amber-900 dark:text-amber-200">
                Only standard capabilities like <code className={code}>platformName</code> go without a prefix. Appium&apos;s own need{" "}
                <code className={code}>appium:</code>, or the new session is refused.
              </p>
            </div>
          </section>

          <section>
            <SectionHead n={5} id="first-session" title="Your first session" />
            <P>
              A session is one conversation between your test and one device. <code className={code}>remote()</code> opens it, installs and
              launches the app; every command after that runs inside it; <code className={code}>deleteSession()</code> closes it. WebdriverIO is
              used here only as the client library that sends the commands.
            </P>
            <div className="mt-6">
              <CodeBlock file="first-session.ts" code={FIRST_SESSION} copy />
            </div>
            <ol className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {LIFECYCLE.map((s, i) => (
                <li key={s.t} className="rounded-xl border bg-card p-4">
                  <p className="flex items-center gap-2 font-bold">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">{i + 1}</span>
                    {s.t}
                  </p>
                  <p className="mt-2 break-words font-mono text-xs text-muted-foreground">{s.d}</p>
                </li>
              ))}
            </ol>
            <KeyIdea title="One device, one session">
              The framework opens ONE session for the whole run in its Mocha root hooks, and never runs specs in parallel.
            </KeyIdea>
          </section>

          <section>
            <SectionHead n={6} id="locators" title="Finding elements" />
            <P>
              A locator tells Appium which element you mean. Use the most stable one the app gives you. Find them with Appium Inspector (
              <code className={code}>npx start-appium-inspector</code>), never by guessing.
            </P>
            <ol data-testid="locator-order" className="m-0 mt-6 list-none divide-y overflow-hidden rounded-xl border bg-card p-0">
              {LOCATORS.map((l, i) => (
                <li key={l.t} className="grid gap-2 p-4 sm:grid-cols-[40px_1fr_1.2fr] sm:items-center">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                      i === LOCATORS.length - 1
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-bold">{l.t}</span>
                    <span className="block text-sm text-muted-foreground">{l.d}</span>
                  </span>
                  <code className="break-all font-mono text-[13px] text-slate-800 dark:text-slate-200">{l.ex}</code>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <SectionHead n={7} id="first-test" title="Your first test" />
            <P>
              The framework turns the steps above into files. You write only the screen objects and the spec; capabilities, the server and the
              session are handled for you.
            </P>
            <div className="mt-6 rounded-2xl border bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Framework map</p>
              <ul className="m-0 mt-3 grid list-none gap-3 p-0 sm:grid-cols-2">
                {FRAMEWORK.map((f) => (
                  <li key={f.f}>
                    <span className={`block font-mono text-[13px] font-bold ${f.mine ? "text-emerald-700 dark:text-emerald-400" : ""}`}>{f.f}</span>
                    <span className="block text-sm text-muted-foreground">{f.d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <P>
              A screen object extends the framework&apos;s <code className={code}>AppScreen</code>. The selector passed to{" "}
              <code className={code}>super()</code> is the screen&apos;s root element, which <code className={code}>waitForIsShown()</code> waits for.
            </P>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="min-w-0">
                <CodeBlock file="tests/screenobjects/HomeScreen.ts" code={HOME_SCREEN} copy />
              </div>
              <div className="min-w-0">
                <CodeBlock file="tests/screenobjects/LoginScreen.ts" code={LOGIN_SCREEN} copy />
              </div>
            </div>
            <div className="mt-4">
              <CodeBlock file="tests/specs/app.home.spec.ts" code={SPEC} copy />
            </div>
            <div className="mt-4">
              <CodeBlock file="Terminal" code={RUN} copy />
            </div>
            <KeyIdea title="Why relaunchApp()?">
              All specs share one session, so each spec closes and reopens the app first. That way no test depends on where the last one left off.
            </KeyIdea>
          </section>

          <section>
            <h2 id="quiz" className="scroll-mt-24 text-3xl font-extrabold tracking-tight">Check your understanding</h2>
            <AppiumQuiz
              questions={APPIUM_BASICS_QUIZ}
              next={next?.href ? { label: `Next: ${next.title}`, href: next.href } : { label: "Back to Mobile testing", href: "/testing/mobile" }}
            />
          </section>

          <nav aria-label="Step navigation" className="grid items-center gap-6 border-t pt-8 sm:grid-cols-2">
            <Link href="/testing/mobile" className="font-bold text-emerald-700 hover:underline dark:text-emerald-400">
              ← Back to Mobile testing
            </Link>
            {next?.href ? (
              <Link href={next.href} className="group sm:text-right">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Next</p>
                <p className="text-lg font-bold text-emerald-700 group-hover:underline dark:text-emerald-400">
                  {next.n}. {next.title} →
                </p>
              </Link>
            ) : next && (
              <div className="sm:text-right">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Next · Coming soon</p>
                <p className="text-lg font-bold text-slate-400">
                  {next.n}. {next.title}
                </p>
              </div>
            )}
          </nav>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl border bg-card p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">On this page</p>
              <ol className="m-0 mt-4 list-none space-y-3 p-0 text-sm">
                {TOC.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-slate-700 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400">
                      {i + 1}. {s.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#quiz" className="text-slate-700 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400">
                    Check your understanding
                  </a>
                </li>
              </ol>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Built from a real framework</p>
              <p className="mt-2 text-sm text-muted-foreground">TypeScript + Mocha, WebdriverIO as the client, Appium 3 and UiAutomator2 on Android.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
