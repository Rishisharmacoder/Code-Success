import { useEffect, useState } from "react";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get("/user/leaderboard")
      .then((r) => setUsers(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <StitchLayout active="leaderboard">
      <main className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-8 md:px-margin-desktop">
        <div className="mb-8 text-center">
          <h1 className="font-headline-xl text-headline-xl">Leaderboard</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Ranked by problems solved</p>
        </div>
        {loading ? (
          <div className="flex justify-center py-20">
            <Icon name="progress_activity" size={32} className="animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-outline-variant">
            <table className="w-full text-left">
              <thead className="border-b border-outline-variant bg-surface-container">
                <tr className="text-label-caps text-on-surface-variant">
                  <th className="px-4 py-4 w-16">Rank</th>
                  <th className="px-4 py-4">User</th>
                  <th className="px-4 py-4 text-center">Level</th>
                  <th className="px-4 py-4 text-center">XP</th>
                  <th className="px-4 py-4 text-center">Solved</th>
                  <th className="px-4 py-4 text-center">Submissions</th>
                  <th className="px-4 py-4 text-center">Streak</th>
                  <th className="px-4 py-4 text-center">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u.rank} className="hover:bg-surface-variant transition-colors">
                    <td className="px-4 py-4">
                      <span className={`font-headline-md ${u.rank <= 3 ? "text-primary" : "text-on-surface"}`}>
                        {u.rank <= 3 ? ["🥇", "🥈", "🥉"][u.rank - 1] : `#${u.rank}`}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <img src={u.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                        <span className="font-body-lg text-on-surface">{u.firstName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="rounded bg-primary/10 px-2 py-0.5 text-code-sm text-primary">{u.level}</span>
                    </td>
                    <td className="px-4 py-4 text-center font-code-md text-secondary">{u.xp.toLocaleString()}</td>
                    <td className="px-4 py-4 text-center font-code-md text-on-surface">{u.solved}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-on-surface-variant text-code-sm">{u.totalSubmissions}</span>
                      {u.acceptedSubmissions > 0 && (
                        <span className="ml-1 text-success text-code-xs">({u.acceptedSubmissions} acc)</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      {u.streak > 0 && <span className="text-tertiary">🔥 {u.streak}</span>}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-code-sm">
                        {u.badges}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </StitchLayout>
  );
}
