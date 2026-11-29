import type { QuizQuestion } from "@/lib/manual-quizzes";

// The Appium steps of the Mobile testing track. No href = coming soon.
// Used by /testing/mobile, /testing (track card) and the lesson pages.
// Design: Penpot "26 - Testing Learning Path", page "Mobile 1 – Appium basics".
export type AppiumStep = { n: number; title: string; href?: string; isNew?: boolean };

export const APPIUM_STEPS: AppiumStep[] = [
  { n: 1, title: "Appium basics", href: "/testing/mobile/appium-basics", isNew: true },
  { n: 2, title: "Find elements with Appium Inspector" },
  { n: 3, title: "Tap, type, swipe, scroll and long-press" },
  { n: 4, title: "Waits, app state and resetting between tests" },
  { n: 5, title: "Screen objects for each screen" },
  { n: 6, title: "Run on a device cloud or in GitHub Actions" },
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
