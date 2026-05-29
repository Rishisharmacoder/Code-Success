import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import { motion } from "framer-motion";
import AnimatedBackground from "../components/ui/AnimatedBackground";

function formatCountdown(endsAt) {
  const diff = new Date(endsAt) - Date.now();
  if (diff <= 0) return "Ended";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(d).padStart(2, "0")}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

export default function Contests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regMsg, setRegMsg] = useState(null);

  const load = () => {
    setLoading(true);
    axiosClient
      .get("/contest/all")
      .then((r) => setContests(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const register = async (id) => {
    setRegMsg(null);
    try {
      await axiosClient.post(`/contest/register/${id}`);
      setRegMsg({ type: "success", text: "Registration successful! You're now registered for this contest." });
      load();
    } catch (e) {
      setRegMsg({ type: "error", text: e.response?.data?.message || "Registration failed. Please try again." });
    }
    setTimeout(() => setRegMsg(null), 4000);
  };

  const live = contests.filter((c) => c.status === "live");
  const upcoming = contests.filter((c) => c.status === "upcoming");
  const past = contests.filter((c) => c.status === "past");

  return (
    <><AnimatedBackground />
    <StitchLayout active="contests">
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-12 px-margin-mobile py-8 md:px-margin-desktop">
        {regMsg && (
          <div className={`rounded-lg border px-4 py-3 text-body-md ${regMsg.type === "success" ? "border-primary/40 bg-primary/10 text-primary" : "border-error/40 bg-error/10 text-error"}`}>
            {regMsg.text}
          </div>
        )}
        {loading ? (
          <p className="text-center text-on-surface-variant">Loading contests...</p>
        ) : contests.length === 0 ? (
          <div className="rounded-xl border border-outline-variant bg-surface-container p-12 text-center">
            <Icon name="emoji_events" className="mx-auto mb-4 text-5xl text-tertiary" />
            <h2 className="font-headline-md text-on-surface mb-2">No contests yet</h2>
            <p className="text-on-surface-variant">
              An admin can create contests from the admin panel. Check back soon.
            </p>
          </div>
        ) : (
          <>
            {live[0] && (
              <section className="grid grid-cols-1 gap-gutter md:grid-cols-12">
                <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-xl border border-outline-variant bg-surface-container md:col-span-8">
                  {live[0].image && (
                    <div className="absolute inset-0">
                      <img src={live[0].image} alt="" className="h-full w-full object-cover opacity-25" />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container to-transparent" />
                    </div>
                  )}
                  <div className="relative z-10 flex h-full flex-col justify-between p-8">
                    <div>
                      <span className="mb-4 inline-block rounded bg-primary-container px-2 py-1 font-label-caps text-label-caps text-on-primary-container">
                        FEATURED · LIVE
                      </span>
                      <h1 className="mb-2 font-headline-xl text-headline-xl">{live[0].title}</h1>
                      <p className="max-w-2xl font-body-lg text-on-surface-variant">{live[0].description || "Compete on platform problems."}</p>
                    </div>
                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <button
                        type="button"
                        onClick={() => register(live[0]._id)}
                        disabled={live[0].isRegistered}
                        className="rounded-lg bg-primary px-6 py-3 font-medium text-on-primary shadow-[0_0_15px_rgba(75,226,119,0.2)] hover:bg-surface-tint disabled:opacity-70"
                      >
                        {live[0].isRegistered ? "Registered" : "Register Now"}
                      </button>
                      <div>
                        <span className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant">Ends In</span>
                        <span className="font-code-md text-primary">{formatCountdown(live[0].endsAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-gutter md:col-span-4">
                  <div className="flex flex-1 flex-col justify-center rounded-xl border border-outline-variant bg-surface-container p-6">
                    <span className="mb-2 flex items-center gap-2 font-label-caps text-label-caps uppercase text-on-surface-variant">
                      <Icon name="group" size={18} /> Registered
                    </span>
                    <div className="font-headline-xl">{live[0].registeredCount}</div>
                  </div>
                  <div className="flex flex-1 flex-col justify-center rounded-xl border border-outline-variant bg-surface-container p-6">
                    <span className="mb-2 flex items-center gap-2 font-label-caps text-label-caps uppercase text-on-surface-variant">
                      <Icon name="code" size={18} /> Problems
                    </span>
                    <div className="font-headline-xl">{live[0].problemIds?.length || 0}</div>
                  </div>
                </div>
              </section>
            )}

            {upcoming.length > 0 && (
              <section>
                <h2 className="mb-6 border-b border-outline-variant pb-2 font-headline-md">Upcoming Contests</h2>
                <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
                  {upcoming.map((c) => (
                    <ContestCard key={c._id} contest={c} onRegister={register} />
                  ))}
                </div>
              </section>
            )}

            {past.length > 0 && (
              <section>
                <h2 className="mb-6 border-b border-outline-variant pb-2 font-headline-md">Past Contests</h2>
                <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest">
                  {past.map((c) => (
                    <div
                      key={c._id}
                      className="flex flex-col gap-1 border-b border-outline-variant p-3 last:border-0 hover:bg-surface-container md:grid md:grid-cols-12 md:items-center md:gap-4"
                    >
                      <div className="font-medium md:col-span-5">{c.title}</div>
                      <div className="text-code-sm text-on-surface-variant md:col-span-3">
                        {new Date(c.endsAt).toLocaleDateString()}
                      </div>
                      <div className="text-code-sm text-on-surface-variant md:col-span-2 md:text-right">
                        {c.registeredCount} joined
                      </div>
                      <div className="md:col-span-2 md:text-right">
                        {c.problemIds?.[0] && (
                          <NavLink to={`/problem/${c.problemIds[0]._id}`} className="text-primary text-code-sm hover:underline">
                            Practice
                          </NavLink>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </motion.main>
    </StitchLayout></>
  );
}

function ContestCard({ contest, onRegister }) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low transition-colors hover:bg-surface-container">
      {contest.image && (
        <div className="relative h-36 overflow-hidden">
          <img src={contest.image} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low to-transparent" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-4 font-headline-md transition-colors group-hover:text-primary">{contest.title}</h3>
        <p className="mb-4 flex-grow text-code-sm text-on-surface-variant">
          <Icon name="schedule" size={16} className="mr-1 inline align-middle" />
          {new Date(contest.startsAt).toLocaleString()}
        </p>
        <p className="mb-4 text-code-sm text-on-surface-variant">{contest.registeredCount} registered · {contest.problemIds?.length || 0} problems</p>
        <div className="mt-auto flex items-center justify-between border-t border-outline-variant pt-4">
          <button type="button" onClick={() => onRegister(contest._id)} className="font-label-caps text-primary uppercase hover:underline">
            {contest.isRegistered ? "Registered" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
