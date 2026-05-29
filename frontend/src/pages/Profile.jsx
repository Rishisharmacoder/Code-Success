import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, NavLink } from "react-router";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import { difficultyPillClass, difficultyLabel } from "../utils/difficulty";
import { logoutUser } from "../authSlice";
import { useToast } from "../components/ui/Toast";

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    axiosClient
      .get("/user/profile")
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

  const handleDelete = async () => {
    if (!confirm("Delete your account permanently?")) return;
    setDeleting(true);
    try {
      await axiosClient.delete("/user/deleteProfile");
      dispatch(logoutUser());
      navigate("/");
    } catch (e) {
      console.error(e);
      toast("Failed to delete account.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = () => {
    const u = data?.user || {};
    setForm({
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      bio: u.bio || "",
      socialLinks: { ...u.socialLinks },
    });
    setAvatarFile(null);
    setAvatarPreview(null);
    setEditing(true);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    try {
      setUploading(true);
      if (avatarFile) {
        const fd = new FormData();
        fd.append("avatar", avatarFile);
        const uploadRes = await axiosClient.post("/user/upload-avatar", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        form.avatar = uploadRes.data.avatar;
      }
      const res = await axiosClient.put("/user/update-profile", form);
      setData((prev) => ({ ...prev, user: res.data.user }));
      toast("Profile updated!");
      setEditing(false);
    } catch (e) {
      toast("Failed to update profile", "error");
    } finally {
      setUploading(false);
    }
  };

  const avatarSrc = avatarPreview || data?.user?.avatar;

  if (loading) {
    return (
      <StitchLayout active="profile">
        <main className="flex items-center justify-center p-20">
          <Icon name="progress_activity" size={32} className="animate-spin text-primary" />
        </main>
      </StitchLayout>
    );
  }

  if (!data) {
    return (
      <StitchLayout>
        <main className="p-8 text-center text-error">Failed to load profile.</main>
      </StitchLayout>
    );
  }

  const { user, solved, byDifficulty, accuracy, recentSubmissions, gameStats, problemsSolvedCount } = data;
  const activityDays = Object.entries(data.activityByDay || {}).sort(([a], [b]) => a.localeCompare(b)).slice(-365);

  return (
    <StitchLayout active="profile">
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setEditing(false)}>
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-6 font-headline-md">Edit Profile</h2>
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-3">
                <label className="relative cursor-pointer">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary/20 text-headline-lg text-primary">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt="avatar" className="h-full w-full object-cover" />
                    ) : (
                      (form.firstName || "U").charAt(0).toUpperCase()
                    )}
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                      <Icon name="camera_alt" size={24} className="text-white" />
                    </div>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
                <span className="text-code-sm text-on-surface-variant">Click to change photo</span>
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">First Name</label>
                <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="cs-input" />
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">Last Name</label>
                <input value={form.lastName || ""} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="cs-input" />
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">Bio</label>
                <textarea value={form.bio || ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="cs-input min-h-[80px]" maxLength={200} />
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">GitHub URL</label>
                <input value={form.socialLinks?.github || ""} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })} className="cs-input" />
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">LinkedIn URL</label>
                <input value={form.socialLinks?.linkedin || ""} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} className="cs-input" />
              </div>
              <div>
                <label className="mb-1 block text-label-caps text-on-surface-variant">Website URL</label>
                <input value={form.socialLinks?.website || ""} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, website: e.target.value } })} className="cs-input" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveProfile} disabled={uploading} className="cs-btn flex-1">{uploading ? "Uploading..." : "Save"}</button>
                <button onClick={() => setEditing(false)} className="flex-1 rounded border border-outline-variant py-2">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-8 md:grid-cols-12 md:px-margin-desktop">
        <aside className="md:col-span-3">
          <div className="rounded-lg border border-outline-variant bg-surface-container p-6 text-center">
            <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary/20 text-headline-lg text-primary">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="h-full w-full object-cover" />
              ) : (
                (user?.firstName || "U").charAt(0).toUpperCase()
              )}
            </div>
            <h1 className="font-headline-md">{user?.firstName} {user?.lastName}</h1>
            <p className="mt-1 font-code-sm text-on-surface-variant">{user?.emailId}</p>
            {user?.bio && <p className="mt-2 text-body-md text-on-surface-variant">{user.bio}</p>}
            <span className="mt-3 inline-block rounded border border-secondary/40 bg-secondary/10 px-2 py-0.5 text-code-sm capitalize text-secondary">
              {user?.role}
            </span>

            {gameStats && (
              <div className="mt-4 flex justify-center gap-4 text-center">
                <div>
                  <p className="text-primary font-headline-md">{gameStats.level}</p>
                  <p className="text-code-sm text-on-surface-variant">Level</p>
                </div>
                <div>
                  <p className="text-secondary font-headline-md">{gameStats.streak}</p>
                  <p className="text-code-sm text-on-surface-variant">Streak</p>
                </div>
                <div>
                  <p className="text-tertiary font-headline-md">{gameStats.coins}</p>
                  <p className="text-code-sm text-on-surface-variant">Coins</p>
                </div>
              </div>
            )}

            {user?.socialLinks && (
              <div className="mt-4 flex justify-center gap-3">
                {user.socialLinks.github && <a href={user.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-on-surface-variant hover:text-primary"><Icon name="code" size={20} /></a>}
                {user.socialLinks.linkedin && <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-on-surface-variant hover:text-primary"><Icon name="work" size={20} /></a>}
                {user.socialLinks.website && <a href={user.socialLinks.website} target="_blank" rel="noopener noreferrer" className="text-on-surface-variant hover:text-primary"><Icon name="language" size={20} /></a>}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2">
              <button type="button" onClick={openEdit} className="w-full rounded border border-primary/50 py-2 text-primary hover:bg-primary/10 cursor-pointer">
                Edit Profile
              </button>
              <button type="button" onClick={handleLogout} className="w-full rounded border border-outline-variant py-2 hover:border-primary cursor-pointer">
                Logout
              </button>
              <button type="button" onClick={handleDelete} disabled={deleting} className="w-full rounded border border-error/40 py-2 text-error cursor-pointer">
                {deleting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </aside>

        <div className="flex flex-col gap-8 md:col-span-9">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Problems Solved" value={problemsSolvedCount} />
            <StatCard label="Accuracy" value={`${accuracy}%`} />
            <StatCard label="Total XP" value={gameStats?.xp ?? 0} />
          </div>

          {gameStats?.badges?.length > 0 && (
            <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
              <h2 className="mb-4 font-headline-md">Badges</h2>
              <div className="flex flex-wrap gap-2">
                {gameStats.badges.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-code-sm text-primary">
                    <Icon name="verified" size={14} /> {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
              <h2 className="mb-4 font-headline-md">By Difficulty</h2>
              {["easy", "medium", "hard"].map((d) => {
                const row = byDifficulty[d] || { solved: 0, total: 0 };
                return (
                  <div key={d} className="mb-2 flex justify-between font-code-sm">
                    <span className="capitalize">{d}</span>
                    <span>{row.solved} / {row.total}</span>
                  </div>
                );
              })}
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
              <h2 className="mb-4 font-headline-md">Solved Problems</h2>
              {solved?.length === 0 ? (
                <p className="text-on-surface-variant">No solved problems yet.</p>
              ) : (
                <ul className="max-h-48 space-y-2 overflow-y-auto">
                  {solved.map((p) => (
                    <li key={p._id}>
                      <NavLink to={`/problem/${p._id}`} className="flex justify-between hover:text-primary">
                        <span>{p.title}</span>
                        <span className={`rounded px-1.5 text-label-caps ${difficultyPillClass(p.difficulty)}`}>
                          {difficultyLabel(p.difficulty)}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {activityDays.length > 0 && (
            <ContributionGraph data={activityDays} />
          )}

          <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
            <div className="border-b border-outline-variant p-6">
              <h2 className="font-headline-md">Recent Submissions</h2>
            </div>
            {recentSubmissions?.length === 0 ? (
              <p className="p-6 text-on-surface-variant">No submissions yet.</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {recentSubmissions.map((s) => (
                  <li key={s._id} className="flex items-center justify-between px-6 py-4 hover:bg-surface-variant">
                    <div>
                      <NavLink to={s.problemId?._id ? `/problem/${s.problemId._id}` : "/problems"} className="font-body-lg hover:text-primary">
                        {s.problemId?.title || "Unknown"}
                      </NavLink>
                      <p className="text-body-md text-on-surface-variant">{new Date(s.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`rounded px-2 py-1 font-label-caps ${s.status === "accepted" ? "text-primary bg-primary/10" : "text-error bg-error/10"}`}>
                      {s.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </StitchLayout>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container p-6">
      <p className="text-body-lg text-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline-xl">{value}</p>
    </div>
  );
}

const DAYS_SHORT = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ContributionGraph({ data }) {
  const dayMap = {};
  data.forEach(([day, count]) => { dayMap[day] = count; });

  const today = new Date();
  const cells = [];
  const monthLabels = [];
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  start.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const count = dayMap[key] || 0;
    const level = Math.min(5, count);
    const weekIdx = Math.floor(i / 7);
    const dayIdx = d.getDay();
    cells.push({ key, count, level, weekIdx, dayIdx, date: d });

    if (dayIdx === 0 && d.getDate() <= 7) {
      monthLabels.push({ weekIdx, label: MONTHS[d.getMonth()] });
    }
  }
  if (monthLabels.length === 0 || monthLabels[monthLabels.length - 1].weekIdx < Math.floor(364 / 7)) {
    monthLabels.push({ weekIdx: Math.floor(364 / 7), label: MONTHS[today.getMonth()] });
  }

  const totalWeeks = Math.floor(365 / 7) + 1;
  const grouped = [];
  for (let w = 0; w < totalWeeks; w++) {
    const col = cells.filter((c) => c.weekIdx === w).sort((a, b) => a.dayIdx - b.dayIdx);
    grouped.push(col);
  }

  const totalSubs = data.reduce((s, [, c]) => s + c, 0);

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container p-6 overflow-x-auto">
      <div className="mb-1 flex items-baseline gap-2">
        <h2 className="font-headline-md">Submission Activity</h2>
        <span className="text-code-sm text-on-surface-variant">{totalSubs} submissions in the last year</span>
      </div>
      <div className="mt-4 flex gap-1">
        <div className="flex flex-col gap-[3px] pt-[18px]">
          {DAYS_SHORT.map((l, i) => (
            <div key={i} className="flex h-[13px] items-center text-[10px] leading-none text-on-surface-variant">{l}</div>
          ))}
        </div>
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-[3px]" style={{ minWidth: Math.max(totalWeeks * 16, 600) }}>
            {grouped.map((col, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }, (_, di) => {
                  const cell = col.find((c) => c.dayIdx === di);
                  return cell ? (
                    <div
                      key={cell.key}
                      className={`heatmap-cell ${cell.level > 0 ? `level-${cell.level}` : ""}`}
                      title={`${cell.key}: ${cell.count} submissions`}
                    />
                  ) : (
                    <div key={`e-${wi}-${di}`} className="heatmap-cell" />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-[3px]" style={{ minWidth: Math.max(totalWeeks * 16, 600) }}>
            {grouped.map((_, wi) => {
              const m = monthLabels.find((ml) => ml.weekIdx === wi);
              return (
                <div key={wi} className="w-[13px] text-[10px] leading-none text-on-surface-variant">
                  {m ? m.label : ""}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
