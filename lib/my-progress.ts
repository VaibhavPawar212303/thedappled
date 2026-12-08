import { prisma } from "@/lib/db";
import { automationSlugsFor, countsOnBoard, MANUAL_TESTING, stageNumber, stepsFor, toolKeyFor, type AssignmentSlug } from "@/lib/assignments";
import { STAGE_LABEL } from "@/lib/leaderboard";
import type { Tool } from "@/lib/tools";

export type TrackState = "done" | "in-progress" | "not-started";
export type TrackProgress = { slug: AssignmentSlug; label: string; href: string; done: number; total: number; state: TrackState };

// The learner's own progress on every stage of one tool's path (Manual testing first), counted the
// same way as the leaderboards: only checks that count on the board.
export async function getMyTracks(userId: string, tool: Tool): Promise<TrackProgress[]> {
  const slugs: AssignmentSlug[] = [MANUAL_TESTING, ...automationSlugsFor(tool)];
  const mine = await prisma.assignment.findMany({
    where: { userId, OR: slugs.map((slug) => ({ slug, tool: toolKeyFor(slug, tool) })) },
    select: { slug: true, completedAt: true, events: { select: { name: true, verified: true, signals: true } } },
  });
  const bySlug = new Map(mine.map((a) => [a.slug, a]));

  return slugs.map((slug) => {
    const steps = stepsFor(slug);
    const ids = new Set<string>(steps.map((s) => s.id));
    const a = bySlug.get(slug);
    const done = a ? a.events.filter((e) => countsOnBoard(e) && ids.has(e.name)).length : 0;
    // Opening a stage creates its assignment; it only counts as in progress once a check passes.
    const state: TrackState = a?.completedAt && done >= steps.length ? "done" : done > 0 ? "in-progress" : "not-started";
    const label = slug === MANUAL_TESTING ? STAGE_LABEL[slug] : `${stageNumber(slug, tool)} · ${STAGE_LABEL[slug]}`;
    return { slug, label, href: `/testing/${slug}?tool=${tool}`, done, total: steps.length, state };
  });
}
