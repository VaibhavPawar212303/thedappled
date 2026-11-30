import { prisma } from "@/lib/db";
import { getAssignmentForUser, MANUAL_TESTING, type StepId } from "@/lib/assignments";
import type { QuizResult } from "@/lib/manual-quizzes";
import { NO_TOOL } from "@/lib/tools";

export type ManualProgress = { done: StepId[] };

// The signed-in learner's completed Manual testing steps, or null when signed out. A missing record
// (no quiz attempted yet) is an empty list. Database errors fall back to "no progress shown".
export async function getManualProgress(userId: string | null): Promise<ManualProgress | null> {
  if (!userId) return null;
  const a = await getAssignmentForUser(userId, MANUAL_TESTING).catch(() => null);
  return { done: a ? a.steps.filter((s) => s.done).map((s) => s.id) : [] };
}

// The learner's saved pass for one lesson (their answers and tries), or null if they haven't passed it.
// A pass from before answers were kept has no answers; the lesson then shows the correct ones.
export async function getManualQuizResult(userId: string | null, step: StepId): Promise<QuizResult | null> {
  if (!userId) return null;
  try {
    const a = await prisma.assignment.findUnique({
      where: { userId_slug_tool: { userId, slug: MANUAL_TESTING, tool: NO_TOOL } },
      select: { events: { where: { name: step, verified: true }, select: { signals: true, createdAt: true } } },
    });
    const e = a?.events[0];
    if (!e) return null;
    const s = (e.signals ?? {}) as { answers?: unknown; tries?: unknown; hints?: unknown; at?: unknown };
    const nums = (v: unknown) => (Array.isArray(v) && v.every((n) => Number.isInteger(n)) ? (v as number[]) : null);
    return {
      answers: nums(s.answers) ?? [],
      tries: nums(s.tries),
      hints: typeof s.hints === "number" ? s.hints : 0,
      at: typeof s.at === "string" ? s.at : e.createdAt.toISOString(),
    };
  } catch {
    return null; // database unavailable: the quiz shows as usual
  }
}
