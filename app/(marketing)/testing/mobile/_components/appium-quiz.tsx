"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { QuizQuestion } from "@/lib/manual-quizzes";
import { Feedback, FinishedHead, NextButton, QuizHeader, QuizOption, SubmitButton } from "@/app/(marketing)/dsa/_components/dsa-quiz";

// Self-check at the end of an Appium lesson, one question at a time, using the same slider pieces as the
// DSA and Manual testing quizzes. The Mobile track has no saved progress yet, so the result stays on the page.
// Design: Penpot "26 - Testing Learning Path", page "Mobile 1 – Appium basics".
export function AppiumQuiz({ questions, next }: { questions: QuizQuestion[]; next?: { label: string; href: string } }) {
  const total = questions.length;
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<(number | null)[]>(() => questions.map(() => null));
  const [right, setRight] = React.useState<boolean[]>(() => questions.map(() => false));
  const [wrongPick, setWrongPick] = React.useState<number | null>(null);
  const [finished, setFinished] = React.useState(false);

  const q = questions[idx];
  const sel = picked[idx];
  const isRight = right[idx];
  const isWrong = wrongPick !== null && sel === wrongPick;
  const isLast = idx === total - 1;
  const doneCount = right.filter(Boolean).length;

  const check = () => {
    if (sel === null) return;
    if (sel === q.answer) {
      setRight((r) => r.map((v, i) => (i === idx ? true : v)));
      setWrongPick(null);
    } else setWrongPick(sel);
  };

  const goNext = () => {
    if (isLast) setFinished(true);
    else {
      setIdx(idx + 1);
      setWrongPick(null);
    }
  };

  return (
    <div data-testid="appium-quiz" className="mt-6 rounded-2xl border bg-card p-6 sm:p-8">
      <QuizHeader total={total} idx={idx} right={right} finished={finished} />
      {finished ? (
        <div data-testid="quiz-result" role="status" className="mt-8">
          <FinishedHead total={total} />
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-center">
            <p className="w-full text-sm text-muted-foreground">Progress for the Mobile track will be saved once more Appium steps are live.</p>
            {next && (
              <Link href={next.href} className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700">
                {next.label} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          <fieldset key={idx} data-testid={`quiz-q${idx + 1}`} disabled={isRight} className="mt-6">
            <legend className="text-xl font-extrabold">{q.q}</legend>
            <div className="mt-4 space-y-2">
              {q.options.map((opt, oi) => (
                <QuizOption
                  key={opt}
                  name={`q${idx}`}
                  label={opt}
                  value={oi}
                  selected={sel === oi}
                  right={isRight}
                  wrong={isWrong}
                  onPick={() => setPicked((p) => p.map((v, i) => (i === idx ? oi : v)))}
                />
              ))}
            </div>
            {isWrong && <Feedback ok={false} title="Not quite." text="Choose another answer and submit again." />}
            {isRight && <Feedback ok title="Correct." text={q.why} />}
          </fieldset>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {isRight ? (
              <NextButton last={isLast} onClick={goNext} />
            ) : (
              <>
                <SubmitButton onClick={check} disabled={sel === null || isWrong} />
                <p className="text-sm text-muted-foreground">{isWrong ? "Pick a different answer to submit again" : `${doneCount} of ${total} done`}</p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
