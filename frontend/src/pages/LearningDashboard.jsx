import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import { difficultyPillClass, difficultyLabel } from "../utils/difficulty";

export default function LearningDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get("/user/dashboard")
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <StitchLayout active="dashboard">
        <main className="p-8 text-center text-on-surface-variant">Loading dashboard...</main>
      </StitchLayout>
    );
  }

  if (!data) {
    return (
      <StitchLayout>
        <main className="p-8 text-center text-error">Could not load dashboard data.</main>
      </StitchLayout>
    );
  }

  const { user, totals, byDifficulty, continueLearning, recommended, recentSubmissions, gameStats } = data;

  return (
    <StitchLayout active="dashboard">
      <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-8 lg:grid-cols-12 md:px-margin-desktop">
        <div className="flex flex-col gap-8 lg:col-span-8">
          <header>
            <h1 className="font-headline-xl text-headline-xl text-on-surface">
              Welcome back, {user?.firstName || "Developer"}.
            </h1>
            <p className="mt-2 flex items-center gap-2 font-body-lg text-on-surface-variant">
              <Icon name="local_fire_department" filled className="text-tertiary-container" />
              {totals.solved} problems solved · {totals.completionPct}% complete
            </p>
          </header>

          <section className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-6">
            <h2 className="font-headline-md">Continue Learning</h2>
            {continueLearning?.length === 0 && recommended?.length === 0 ? (
              <p className="text-on-surface-variant">No problems yet. Start from the problem list.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(continueLearning?.length ? continueLearning : recommended)
                  .slice(0, 2)
                  .map((p) => {
                    const total = byDifficulty[p.difficulty]?.total || 1;
                    const solved = byDifficulty[p.difficulty]?.solved || 0;
                    const pct = Math.round((solved / total) * 100);
                    return (
                      <NavLink
                        key={p._id}
                        to={`/problem/${p._id}`}
                        className="group block rounded border border-outline-variant bg-surface-container-low p-4 transition-colors hover:border-primary"
                      >
                        <div className="mb-2 flex justify-between">
                          <h3 className="font-body-lg group-hover:text-primary">{p.title}</h3>
                          <span className={`rounded px-2 py-1 font-label-caps text-label-caps ${difficultyPillClass(p.difficulty)}`}>
                            {difficultyLabel(p.difficulty)}
                          </span>
                        </div>
                        <p className="mb-4 font-body-md text-on-surface-variant">{p.tags}</p>
                        <div className="h-1 overflow-hidden rounded-full bg-surface-dim">
                          <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </NavLink>
                    );
                  })}
              </div>
            )}
          </section>

          {recommended?.length > 0 && (
            <section>
              <h2 className="mb-4 font-headline-md">Recommended for You</h2>
              <ul className="divide-y divide-outline-variant rounded-lg border border-outline-variant">
                {recommended.map((p) => (
                  <li key={p._id}>
                    <NavLink to={`/problem/${p._id}`} className="flex justify-between px-4 py-3 hover:bg-surface-container">
                      <span>{p.title}</span>
                      <span className={`rounded px-2 py-0.5 font-label-caps ${difficultyPillClass(p.difficulty)}`}>
                        {difficultyLabel(p.difficulty)}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:col-span-4">
          <div className="rounded-lg border border-outline-variant bg-surface-container p-6 text-center">
            <h3 className="mb-4 font-body-lg">Your Progress</h3>
            <div className="font-headline-xl text-primary">{totals.solved}</div>
            <p className="text-on-surface-variant">of {totals.total} problems</p>
          </div>

          <div className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container p-6">
            <h3 className="font-body-lg">Problem Progress</h3>
            {["easy", "medium", "hard"].map((d) => {
              const row = byDifficulty[d] || { solved: 0, total: 0 };
              const pct = row.total ? (row.solved / row.total) * 100 : 0;
              const color = d === "easy" ? "bg-primary" : d === "medium" ? "bg-tertiary-container" : "bg-error";
              return (
                <div key={d}>
                  <div className="mb-1 flex justify-between font-code-sm">
                    <span className="capitalize">{d}</span>
                    <span className="text-on-surface-variant">
                      {row.solved} / {row.total}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-dim">
                    <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
            <h3 className="mb-2 font-body-lg">Game Stats</h3>
            <p className="font-code-md text-on-surface-variant">XP: {gameStats?.xp ?? 0}</p>
            <p className="font-code-md text-on-surface-variant">Wins: {gameStats?.roundsWon ?? 0}</p>
          </div>

          {recentSubmissions?.length > 0 && (
            <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
              <h3 className="mb-3 font-body-lg">Recent Submissions</h3>
              <ul className="space-y-2 text-code-sm">
                {recentSubmissions.slice(0, 5).map((s) => (
                  <li key={s._id} className="flex justify-between gap-2">
                    <span className="truncate">{s.problemId?.title || "Problem"}</span>
                    <span className={s.status === "accepted" ? "text-primary" : "text-error"}>{s.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </main>
    </StitchLayout>
  );
}
