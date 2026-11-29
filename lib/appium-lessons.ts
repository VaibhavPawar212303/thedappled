import type { QuizQuestion } from "@/lib/manual-quizzes";

// The Appium steps of the Mobile testing track. No href = coming soon.
// Used by /testing/mobile, /testing (track card) and the lesson pages.
// Design: Penpot "26 - Testing Learning Path", pages "Mobile 1 – Appium basics" and "Mobile 2 – App setup".
export type AppiumStep = { n: number; title: string; href?: string; isNew?: boolean };

export const APPIUM_STEPS: AppiumStep[] = [
  { n: 1, title: "Appium basics", href: "/testing/mobile/appium-basics" },
  { n: 2, title: "Set up Appium for your app", href: "/testing/mobile/app-setup", isNew: true },
  { n: 3, title: "Find elements with Appium Inspector" },
  { n: 4, title: "Tap, type, swipe, scroll and long-press" },
  { n: 5, title: "Waits, app state and resetting between tests" },
  { n: 6, title: "Screen objects for each screen" },
  { n: 7, title: "Run on a device cloud or in GitHub Actions" },
];

export const APPIUM_LIVE = APPIUM_STEPS.filter((s) => s.href).length;

export const APPIUM_BASICS_QUIZ: QuizQuestion[] = [
  {
    q: "What does the UiAutomator2 driver do?",
    options: ["Runs the Appium server on port 4723", "Carries out the commands on Android devices", "Writes the test for you", "Installs Node.js"],
    answer: 1,
    why: "The Appium server receives the commands; UiAutomator2 is the Android driver that performs them on the device. iOS uses the XCUITest driver instead.",
  },
  {
    q: "What are capabilities?",
    options: [
      "The settings sent when a session starts: platform, driver, device and app",
      "The list of features the app has",
      "The assertions at the end of a test",
      "The permissions the app asks the user for",
    ],
    answer: 0,
    why: "Capabilities tell Appium what to start and where. In the framework they live in capabilities/android.json.",
  },
  {
    q: "Why is it \"appium:udid\" and not just \"udid\"?",
    options: [
      "It is only a naming style",
      "Capabilities that are not part of the WebDriver standard need a vendor prefix, or Appium rejects the session",
      "Without it the app is installed twice",
      "The prefix makes the session faster",
    ],
    answer: 1,
    why: "Only standard capabilities such as platformName go without a prefix. Appium-specific ones need appium:, otherwise the new session is refused.",
  },
  {
    q: "The app gives a button an accessibility id and a resource id. Which locator should you try first?",
    options: ["XPath", "UiSelector", "Accessibility id ($('~Login'))", "The button's position on the screen"],
    answer: 2,
    why: "Accessibility ids are set on purpose by the developers, work on Android and iOS and rarely change. XPath is the last resort: slow and easy to break.",
  },
  {
    q: "Why does the framework run specs one after another, never in parallel?",
    options: [
      "Mocha cannot run tests in parallel",
      "One device supports one Appium session at a time, and all specs share that session",
      "Parallel tests are not allowed in TypeScript",
      "Appium only accepts one test file",
    ],
    answer: 1,
    why: "The root hooks open ONE session for the whole run. A second session on the same device would fight the first, so .mocharc.cjs sets parallel: false.",
  },
];

export const APP_SETUP_QUIZ: QuizQuestion[] = [
  {
    q: "Which capability makes Appium start the emulator for you?",
    options: ["appium:udid", "appium:avd", "appium:app", "appium:noReset"],
    answer: 1,
    why: "appium:avd names an emulator (an Android Virtual Device). If it is not running, Appium boots it before the session starts. appium:udid only picks a device that is already connected.",
  },
  {
    q: "sdkmanager \"platforms;android-36\" fails with \"Package platforms not found\". What do you change?",
    options: [
      "Install an older JDK",
      "Write the package name with / instead of ;, as in platforms/android-36",
      "Run the terminal as administrator",
      "Delete the cmdline-tools folder and start again",
    ],
    answer: 1,
    why: "In the current command-line tools, sdkmanager hands over to the new android CLI, and the ; splits the name in two. platforms/android-36 is the same package written the new way.",
  },
  {
    q: "How do you find an app's package and first activity without opening its code?",
    options: [
      "Guess them from the app's name",
      "Read them from the .apk with aapt dump badging",
      "They are always com.app and .Main",
      "Ask Appium Inspector before installing the app",
    ],
    answer: 1,
    why: "aapt, in the SDK's build-tools, prints the package name and the launchable activity straight from the .apk. Those are the values for appPackage and appActivity.",
  },
  {
    q: "appium driver doctor uiautomator2 reports \"0 required fixes, 3 optional fixes\". Can you start testing your .apk?",
    options: [
      "No, every fix must be done first",
      "Yes: the optional ones (bundletool, ffmpeg, GStreamer) are for app bundles, screen recording and streaming",
      "Only after reinstalling Appium",
      "Only on a real phone",
    ],
    answer: 1,
    why: "Required fixes block a session; optional ones only unlock extra features. An .apk test needs none of the three.",
  },
  {
    q: "Your smoke test cannot find an element and the screenshot shows a blank white screen. What is the most likely cause?",
    options: [
      "The locator is wrong",
      "The PC is out of memory, so the emulator has stalled",
      "Appium is the wrong version",
      "The app has no accessibility ids",
    ],
    answer: 1,
    why: "A white screen and \"Process system isn't responding\" mean Android itself has stalled. The emulator needs about 2 GB of free RAM; close other apps and try again before changing the test.",
  },
];
