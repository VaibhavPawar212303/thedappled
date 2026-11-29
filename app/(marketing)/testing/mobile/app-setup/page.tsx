import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { CodeBlock } from "@/app/(marketing)/dsa/_components/code-block";
import { APP_SETUP_QUIZ, APPIUM_STEPS } from "@/lib/appium-lessons";
import { AppiumQuiz } from "../_components/appium-quiz";

// Appium step 2 of the Mobile testing track: set up Java, the Android SDK, an emulator and Appium on your own PC,
// point Appium at your own .apk and run a smoke test. Every command and output was run on Windows 10 (Appium 4.0.2,
// UiAutomator2 10.4.1) on 2026-11-29; the problems table lists what went wrong on that run.
// Design: Penpot "26 - Testing Learning Path", page "Mobile 2 – App setup", board "Appium 2 — Set up Appium for your app — desktop (new)".

export const metadata: Metadata = {
  title: "Set up Appium for your app – Java, Android SDK, emulator, Appium and a smoke test",
  description:
    "Mobile testing step 2: install JDK 17, the Android SDK and an emulator, install Appium and UiAutomator2 in your project, point Appium at your own .apk and run a first smoke test, with the problems you are likely to hit and a 5-question check.",
  alternates: { canonical: "/testing/mobile/app-setup" },
};

const TOC = [
  { id: "what-you-install", label: "What you install" },
  { id: "java-sdk", label: "Java and the Android SDK" },
  { id: "emulator", label: "Create an emulator" },
  { id: "install-appium", label: "Install Appium in the project" },
  { id: "your-app", label: "Point Appium at your app" },
  { id: "smoke-test", label: "Run a smoke test" },
  { id: "troubleshooting", label: "When it goes wrong" },
];

const CHAIN = [
  { t: "JDK 17", d: "Java for the SDK tools" },
  { t: "Android SDK", d: "adb, platform, emulator" },
  { t: "Emulator", d: "a test phone" },
  { t: "Appium + driver", d: "in your project", mine: true },
  { t: "Your app", d: "an .apk file", mine: true },
];

const PIECES = [
  { p: "JDK (Eclipse Temurin)", v: "17.0.21", s: "~300 MB" },
  { p: "Android command-line tools", v: "16111833", s: "155 MB" },
  { p: "Platform, build tools, adb, emulator", v: "android-36 · 36.0.0 · 37.x", s: "~700 MB" },
  { p: "Emulator image", v: "android-34, google_apis, x86_64", s: "~1.5 GB" },
  { p: "Appium + UiAutomator2", v: "4.0.2 · 10.4.1", s: "~80 MB" },
];

const JAVA_SDK = `# 1. Java 17
winget install --id EclipseAdoptium.Temurin.17.JDK -e --silent

# 2. unzip the command-line tools to C:\\Android\\cmdline-tools\\latest
#    (the folder must be called "latest")

# 3. tell every tool where Java and the SDK are, then open a NEW terminal
[Environment]::SetEnvironmentVariable("JAVA_HOME", "<your JDK folder>", "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "C:\\Android", "User")
# and add cmdline-tools\\latest\\bin, platform-tools and emulator to Path

# 4. the SDK packages
android --sdk=C:\\Android sdk install platform-tools emulator \`
    platforms/android-36 build-tools/36.0.0 \`
    system-images/android-34/google_apis/x86_64`;

const EMULATOR = `emulator -accel-check                    # WHPX (...) is installed and usable
avdmanager create avd -n appium-test -d pixel_6 \`
    -k "system-images;android-34;google_apis;x86_64"
emulator -avd appium-test -no-snapshot -no-boot-anim

adb wait-for-device
adb shell getprop sys.boot_completed       # repeat until it prints 1
adb devices                                # emulator-5554   device`;

const INSTALL = `npm install -D appium appium-uiautomator2-driver webdriverio
npx appium driver list --installed        # uiautomator2@10.4.1 [installed (npm)]
npx appium driver doctor uiautomator2
# ### Diagnostic completed, 0 required fixes needed, 3 optional fixes possible. ###`;

const AAPT = `$aapt = "$env:ANDROID_HOME\\build-tools\\36.0.0\\aapt.exe"
& $aapt dump badging apps\\your-app.apk | Select-String "package:|launchable-activity"
# package: name='com.example.app' ...
# launchable-activity: name='com.example.app.MainActivity' ...`;

const CAPS = `{
  "android": {
    "platformName": "Android",
    "appium:automationName": "UiAutomator2",
    "appium:avd": "appium-test",
    "appium:app": "apps/your-app.apk",
    "appium:appPackage": "com.example.app",
    "appium:appActivity": ".MainActivity",
    "appium:noReset": false
  }
}`;

const CAP_NOTES = [
  { k: "appium:avd", d: "starts this emulator for you if it is not running" },
  { k: "appium:app", d: "installs this exact .apk at the start of the session" },
  { k: "appium:noReset: false", d: "clears the app's data, so every run starts fresh" },
];

const SERVER = `npx appium
# Appium REST http interface listener started on http://127.0.0.1:4723`;

const SMOKE = `import { readFileSync } from 'node:fs';
import { remote } from 'webdriverio';

const caps = JSON.parse(readFileSync('capabilities/android.json', 'utf-8')).android;
const driver = await remote({
    hostname: '127.0.0.1', port: 4723, capabilities: caps,
});
try {
    console.log('package:', await driver.getCurrentPackage());
    // an element on YOUR first screen
    await driver.$('~Home-screen').waitForDisplayed({ timeout: 20000 });
    console.log('PASS: the app is open');
} finally {
    await driver.deleteSession();
}`;

const RUN = `npx tsx smoke.ts
# package: com.example.app
# PASS: the app is open`;

const PROBLEMS = [
  { see: "\"Package platforms not found\"", fix: "Use / in package names, not ;" },
  { see: "adb / emulator \"not recognized\"", fix: "Open a new terminal after setting Path" },
  { see: "Start-Process appium: \"not a valid Win32 application\"", fix: "Run npx appium in its own terminal" },
  { see: "Element not found; quick settings on screen", fix: "adb shell cmd statusbar collapse" },
  { see: "\"System UI isn't responding\"", fix: "Tap Wait; it happens in the first minutes after a boot" },
  { see: "Blank white screen, test times out", fix: "Free memory: close apps, keep 2 GB+ free" },
];

const TESTED_ON = ["Windows 10 Pro, 16 GB RAM", "Appium 4.0.2 · UiAutomator2 10.4.1", "JDK 17 · Android 14 emulator", "Node 26 · WebdriverIO 10"];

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

function Warn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="font-bold text-amber-800 dark:text-amber-300">{title}</p>
      <p className="mt-1 text-amber-900 dark:text-amber-200">{children}</p>
    </div>
  );
}

const code = "rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-slate-800";
const th = "px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-muted-foreground";

export default function AppSetupPage() {
  const prev = APPIUM_STEPS.find((s) => s.n === 1);
  const next = APPIUM_STEPS.find((s) => s.n === 3);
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
            <span aria-current="page" className="font-semibold text-foreground">2. Set up Appium for your app</span>
          </nav>
          <span className="mt-5 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Mobile · Appium · Step 2 of {APPIUM_STEPS.length}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">Set up Appium for your app</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Install Java, the Android SDK, an emulator and Appium, point Appium at your own .apk and run a first smoke test. Every command here
            was run on a real Windows 10 PC.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> About 30 minutes</span>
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
            <SectionHead n={1} id="what-you-install" title="What you install" />
            <P>
              Appium sits at the end of a chain. Each piece needs the one before it, so install them in this order. The first time takes about 30
              minutes and 3 GB of downloads.
            </P>
            <ol data-testid="setup-chain" className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-5">
              {CHAIN.map((c, i) => (
                <li key={c.t} className="relative">
                  <div
                    className={`h-full rounded-xl px-4 py-4 ${
                      c.mine ? "bg-emerald-50 dark:bg-emerald-950/40" : "bg-slate-100 dark:bg-slate-800"
                    }`}
                  >
                    <p className="font-extrabold">{c.t}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{c.d}</p>
                  </div>
                  {i < CHAIN.length - 1 && (
                    <ArrowRight className="mx-auto my-1 h-4 w-4 rotate-90 text-slate-400 sm:absolute sm:-right-3 sm:top-1/2 sm:my-0 sm:-translate-y-1/2 sm:rotate-0" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-6 overflow-x-auto rounded-xl border bg-card">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    <th className={th}>Piece</th>
                    <th className={th}>Version we used</th>
                    <th className={th}>Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {PIECES.map((r) => (
                    <tr key={r.p}>
                      <td className="px-4 py-3 font-semibold">{r.p}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{r.v}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{r.s}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <SectionHead n={2} id="java-sdk" title="Java and the Android SDK" />
            <P>
              The Android tools run on Java 17. The SDK command-line tools then install everything else. Commands are for PowerShell on Windows;
              on macOS and Linux the steps are the same with other paths.
            </P>
            <div className="mt-6">
              <CodeBlock file="PowerShell" code={JAVA_SDK} copy />
            </div>
            <Warn title="Watch the package names">
              Older guides write <code className={code}>sdkmanager &quot;platforms;android-36&quot;</code>. In the current tools that fails with
              &quot;Package platforms not found&quot;: write the names with <code className={code}>/</code> instead of{" "}
              <code className={code}>;</code>.
            </Warn>
          </section>

          <section>
            <SectionHead n={3} id="emulator" title="Create an emulator" />
            <P>
              An emulator is a test phone on your PC. Create it once from the image you installed, start it, and wait until Android has finished
              booting before Appium talks to it.
            </P>
            <div className="mt-6">
              <CodeBlock file="PowerShell" code={EMULATOR} copy />
            </div>
            <KeyIdea title="Give it memory">
              The emulator takes about 2 GB of RAM. With less than 1 GB free, Android stalls with &quot;Process system isn&apos;t responding&quot;
              and tests fail for no reason in your app.
            </KeyIdea>
          </section>

          <section>
            <SectionHead n={4} id="install-appium" title="Install Appium in the project" />
            <P>
              Install Appium, the Android driver and the client into the project, as in step 1. Then ask the driver to check that it can find
              Java, adb and the emulator.
            </P>
            <div className="mt-6">
              <CodeBlock file="Terminal" code={INSTALL} copy />
            </div>
            <P>
              The 3 optional fixes (bundletool, ffmpeg, GStreamer) are for app bundles, screen recording and screen streaming. Testing an .apk
              needs none of them.
            </P>
          </section>

          <section>
            <SectionHead n={5} id="your-app" title="Point Appium at your app" />
            <P>
              Appium needs the app file, and it helps to know the app&apos;s package and the screen it opens on. The SDK can read both straight
              from the .apk.
            </P>
            <div className="mt-6">
              <CodeBlock file="PowerShell" code={AAPT} copy />
            </div>
            <div className="mt-6">
              <CodeBlock file="capabilities/android.json" code={CAPS} copy />
            </div>
            <dl data-testid="cap-notes" className="m-0 mt-4 divide-y overflow-hidden rounded-xl border bg-card">
              {CAP_NOTES.map((c) => (
                <div key={c.k} className="grid gap-1 p-4 sm:grid-cols-[220px_1fr] sm:items-center">
                  <dt className="font-mono text-[13px] font-bold text-emerald-700 dark:text-emerald-400">{c.k}</dt>
                  <dd className="m-0 text-sm text-slate-700 dark:text-slate-300">{c.d}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <SectionHead n={6} id="smoke-test" title="Run a smoke test" />
            <P>
              A smoke test only proves the setup: the session opens, your app launches and one element on its first screen appears. Start Appium
              in one terminal and run the test from another.
            </P>
            <div className="mt-6">
              <CodeBlock file="Terminal 1" code={SERVER} copy />
            </div>
            <div className="mt-4">
              <CodeBlock file="smoke.ts" code={SMOKE} copy />
            </div>
            <div className="mt-4">
              <CodeBlock file="Terminal 2" code={RUN} copy />
            </div>
            <KeyIdea title="Why is the first run slow?">
              The first session takes about 90 seconds: Appium installs two helper apps on the phone (Appium Settings and the UiAutomator2
              server). Later runs take about 35 seconds.
            </KeyIdea>
          </section>

          <section>
            <SectionHead n={7} id="troubleshooting" title="When it goes wrong" />
            <P>These are the problems we hit while writing this lesson, in the order you are likely to meet them.</P>
            <div className="mt-6 overflow-x-auto rounded-xl border bg-card">
              <table data-testid="problems" className="w-full min-w-[520px] text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    <th className={th}>What you see</th>
                    <th className={th}>Fix</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {PROBLEMS.map((r) => (
                    <tr key={r.see}>
                      <td className="px-4 py-3 font-semibold">{r.see}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{r.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 id="quiz" className="scroll-mt-24 text-3xl font-extrabold tracking-tight">Check your understanding</h2>
            <AppiumQuiz questions={APP_SETUP_QUIZ} next={{ label: "Back to Mobile testing", href: "/testing/mobile" }} />
          </section>

          <nav aria-label="Step navigation" className="grid items-center gap-6 border-t pt-8 sm:grid-cols-2">
            {prev?.href && (
              <Link href={prev.href} className="font-bold text-emerald-700 hover:underline dark:text-emerald-400">
                ← {prev.n}. {prev.title}
              </Link>
            )}
            {next && (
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
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tested on</p>
              <ul className="m-0 mt-2 list-none space-y-1 p-0 text-sm text-muted-foreground">
                {TESTED_ON.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
