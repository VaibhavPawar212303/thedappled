import Image from "next/image";
import Link from "next/link";
import { MANUAL_TESTING } from "@/lib/assignments";
import type { AllTracksRow } from "@/lib/leaderboard";
import type { TrackProgress } from "@/lib/my-progress";
import { TOOL_LABEL, TOOLS, type Tool } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { EditNameDialog } from "./edit-name-dialog";

// Cards of the learner dashboard. Design: Penpot "04 - Dashboard" → board "Learner dashboard".

function Bar({ value, max, className, track = "bg-slate-200" }: { value: number; max: number; className: string; track?: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className={cn("h-2 rounded-full overflow-hidden", track)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className={cn("h-full rounded-full", className)} style={{ width: `${Math.max(pct, value ? 4 : 0)}%` }} />
    </div>
  );
}

export function ContinueCard({ track, tool }: { track: TrackProgress | null; tool: Tool }) {
  return (
    <section className="rounded-xl bg-slate-900 text-white overflow-hidden">
      <div className="p-7">
        <p className="text-[11px] font-semibold tracking-wider text-slate-400">CONTINUE LEARNING{track && track.slug !== MANUAL_TESTING && ` · ${TOOL_LABEL[tool].toUpperCase()}`}</p>
        <h2 className="mt-2 text-2xl font-bold">{track ? track.label : "You've finished every stage"}</h2>
        {track && (
          <div className="mt-4 flex items-center gap-3">
            <Bar value={track.done} max={track.total} className="bg-green-500" track="bg-slate-700 w-64" />
            <span className="text-xs text-slate-300">{track.done} of {track.total} checks verified</span>
          </div>
        )}
        <div className="mt-6 flex gap-3">
          <Link href={track?.href ?? `/testing?tool=${tool}`} className="rounded-lg bg-green-500 px-5 py-2.5 text-sm font-bold text-green-950 hover:bg-green-400">
            {track ? (track.state === "not-started" ? "Start" : "Continue") : "Open learning path"}
          </Link>
          <Link href={`/testing/leaderboard?tool=${tool}`} className="rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold hover:bg-slate-700">
            View leaderboard
          </Link>
        </div>
      </div>
      <p className="bg-slate-800 px-7 py-2 text-xs text-slate-300">Part of the Testing learning path</p>
    </section>
  );
}

const STATE = {
  done: { label: "Done", badge: "bg-green-100 text-green-800", bar: "bg-green-500" },
  "in-progress": { label: "In progress", badge: "bg-blue-100 text-blue-800", bar: "bg-blue-500" },
  "not-started": { label: "Not started", badge: "bg-slate-100 text-slate-600", bar: "bg-blue-500" },
} as const;

export function MyTracks({ tracks, tool }: { tracks: TrackProgress[]; tool: Tool }) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-bold">My tracks</h2>
        <Link href={`/testing?tool=${tool}`} className="text-sm font-semibold text-blue-600 hover:underline">Open learning path →</Link>
      </div>
      <ul className="m-0 list-none p-0 rounded-xl border bg-white divide-y divide-slate-100 dark:bg-transparent dark:divide-slate-800">
        {tracks.map((t) => (
          <li key={t.slug}>
            <Link href={t.href} className="flex items-center gap-4 px-5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:w-56 sm:flex-none">{t.label}</p>
              <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
                <Bar value={t.done} max={t.total} className={STATE[t.state].bar} track="bg-slate-200 dark:bg-slate-700 w-full max-w-xs" />
                <span className="w-12 shrink-0 text-xs text-slate-500">{t.done} / {t.total}</span>
              </div>
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold shrink-0", STATE[t.state].badge)}>{STATE[t.state].label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type ProfileProps = {
  name: string;
  imageUrl: string | null;
  firstName: string;
  lastName: string;
  me: AllTracksRow | null;
  learners: number;
  max: number;
  tool: Tool;
};

export function ProfileCard({ name, imageUrl, firstName, lastName, me, learners, max, tool }: ProfileProps) {
  const points = me?.total ?? 0;
  const pct = max ? Math.round((points / max) * 100) : 0;
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">My progress</h2>
        <nav aria-label="Tool" className="flex rounded-full bg-slate-100 p-0.5 text-xs font-bold">
          {TOOLS.map((t) => (
            <Link key={t} href={`/dashboard?tool=${t}`} aria-current={t === tool ? "page" : undefined}
              className={cn("rounded-full px-3 py-1", t === tool ? "bg-white border shadow-sm" : "text-slate-500")}>
              {TOOL_LABEL[t]}
            </Link>
          ))}
        </nav>
      </div>
      <div className="rounded-xl border bg-white p-5">
        <div className="flex items-start gap-4">
          {imageUrl ? (
            <Image src={imageUrl} alt="" width={56} height={56} className="rounded-full" />
          ) : (
            <div className="h-14 w-14 rounded-full bg-rose-600 text-white grid place-items-center font-bold" aria-hidden>{name.slice(0, 2).toUpperCase()}</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xl font-bold truncate">{name}</p>
            <EditNameDialog firstName={firstName} lastName={lastName} />
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">Points</p>
            <p><span className="text-3xl font-bold">{points}</span> <span className="text-sm text-slate-500">/ {max} checks</span></p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Rank</p>
            <p>
              <span className="text-3xl font-bold">{me ? `#${me.rank}` : "–"}</span>{" "}
              <span className="text-sm text-slate-500">{me ? `of ${learners} learners` : "start a stage to join"}</span>
            </p>
          </div>
        </div>
        <div className="mt-5">
          <Bar value={points} max={max} className="bg-green-500" />
          <p className="mt-2 text-xs text-slate-500">{pct}% of the {TOOL_LABEL[tool]} path verified</p>
        </div>
      </div>
    </section>
  );
}

const MEDAL = ["bg-amber-500 text-white", "bg-slate-400 text-white", "bg-amber-700 text-white"];

export function LeaderboardCard({ rows, tool }: { rows: AllTracksRow[]; tool: Tool }) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-bold">Leaderboard</h2>
        <Link href={`/testing/leaderboard?tool=${tool}`} className="text-sm font-semibold text-blue-600 hover:underline">See all →</Link>
      </div>
      <div className="rounded-xl border bg-white p-2">
        {rows.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No one is on the {TOOL_LABEL[tool]} board yet. Pass a check to be first.</p>
        ) : (
          <ol>
            {rows.map((r) => (
              <li key={r.rank} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5", r.isYou && "bg-blue-50 ring-1 ring-blue-200")}>
                <span className={cn("h-6 w-6 rounded-full grid place-items-center text-xs font-bold", MEDAL[r.rank - 1] ?? "bg-slate-100 text-slate-600")}>{r.rank}</span>
                <span className={cn("flex-1 truncate text-sm", r.isYou && "font-bold")}>{r.name}{r.isYou && " (you)"}</span>
                <span className="text-sm font-semibold">{r.total} pts</span>
              </li>
            ))}
          </ol>
        )}
        <p className="px-3 pt-2 pb-1 text-[11px] text-slate-400">Ranked by verified checks · updates every 30 s</p>
      </div>
    </section>
  );
}

// Design: Penpot "04 - Dashboard" → "Learner dashboard" (My courses) and "Learner dashboard · My courses empty state".
export function MyCourses({ inProgress, completed, children }: { inProgress: number; completed: number; children: React.ReactNode }) {
  const plural = (n: number) => `${n} ${n === 1 ? "course" : "courses"}`;
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-bold">My courses</h2>
        <Link href="/search" className="text-sm font-semibold text-blue-600 hover:underline">Browse courses →</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-blue-100 px-5 py-4 dark:bg-blue-950/50">
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">In progress</p>
          <p className="mt-1 text-xl font-bold text-blue-700 dark:text-blue-300">{plural(inProgress)}</p>
        </div>
        <div className="rounded-xl bg-green-100 px-5 py-4 dark:bg-green-950/50">
          <p className="text-sm font-semibold text-green-900 dark:text-green-200">Completed</p>
          <p className="mt-1 text-xl font-bold text-green-700 dark:text-green-300">{plural(completed)}</p>
        </div>
      </div>
      <div className="mt-4">
        {inProgress + completed > 0 ? (
          children
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 dark:bg-transparent">
            <p className="font-bold">You haven&apos;t started a course yet</p>
            <p className="mt-1 text-sm text-slate-500">Courses you open show up here with your progress.</p>
            <Link href="/search" className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900">
              Browse courses
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
