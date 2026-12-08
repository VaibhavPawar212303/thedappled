import { getDashboardCourses } from "@/actions/get-dashboard-courses";
import { CoursesList } from "@/components/courses-list";
import { currentUser } from "@clerk/nextjs/server";
import { CheckCircle, Clock } from "lucide-react";
import { redirect } from "next/navigation";
import { formatName, getAllTracksBoard } from "@/lib/leaderboard";
import { getMyTracks } from "@/lib/my-progress";
import { chosenTool } from "@/lib/tool-choice";
import { InfoCard } from "./_components/info-card";
import { ContinueCard, LeaderboardCard, MyTracks, ProfileCard } from "./_components/learner-cards";

// Learner dashboard. Design: Penpot "04 - Dashboard" → board "Learner dashboard".
// ?tool=playwright|cypress picks which path's points and leaderboard to show (as on the leaderboard page).
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const user = await currentUser();
  if (!user) return redirect("/");

  const tool = await chosenTool((await searchParams).tool);
  const [{ completedCourses, coursesInProgress }, board, tracks] = await Promise.all([
    getDashboardCourses(user.id),
    getAllTracksBoard(user.id, tool),
    getMyTracks(user.id, tool),
  ]);

  const me = board.rows.find((r) => r.isYou) ?? null;
  // Top 5, plus the learner's own row when they are further down.
  const top = board.rows.slice(0, 5);
  const leaderboard = me && me.rank > 5 ? [...top, me] : top;
  const next = tracks.find((t) => t.state === "in-progress") ?? tracks.find((t) => t.state === "not-started") ?? null;
  const email = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress;
  const name = formatName(user.firstName, user.lastName, user.id, { username: user.username, email });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome back, {name.split(" ")[0]}. Keep your streak of verified checks going.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_368px]">
        <div className="space-y-8 min-w-0">
          <ContinueCard track={next} tool={tool} />
          <MyTracks tracks={tracks} tool={tool} />
        </div>
        <div className="space-y-8">
          <ProfileCard
            name={name}
            imageUrl={user.hasImage ? user.imageUrl : null}
            firstName={user.firstName ?? ""}
            lastName={user.lastName ?? ""}
            me={me}
            learners={board.learners}
            max={board.max}
            tool={tool}
          />
          <LeaderboardCard rows={leaderboard} tool={tool} />
        </div>
      </div>
      <section className="space-y-4">
        <h2 className="text-lg font-bold">My courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoCard icon={Clock} label="In Progress" numberOfItems={coursesInProgress.length} />
          <InfoCard variant="success" icon={CheckCircle} label="Completed" numberOfItems={completedCourses.length} />
        </div>
        <CoursesList items={[...coursesInProgress, ...completedCourses]} />
      </section>
    </div>
  );
}
