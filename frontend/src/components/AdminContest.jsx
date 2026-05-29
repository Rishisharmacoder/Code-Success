import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import axiosClient from "../utils/axiosClient";
import AppLayout from "./layout/AppLayout";
import DifficultyBadge from "./ui/DifficultyBadge";
import Icon from "./ui/Icon";
import Loading from "./ui/Loading";

function toDatetimeLocal(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminContest() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [problems, setProblems] = useState([]);
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [startsAt, setStartsAt] = useState(() => toDatetimeLocal(new Date()));
  const [endsAt, setEndsAt] = useState(() => {
    const end = new Date();
    end.setDate(end.getDate() + 7);
    return toDatetimeLocal(end);
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [problemsRes, contestsRes] = await Promise.all([
        axiosClient.get("/problem/getAllProblem"),
        axiosClient.get("/contest/all"),
      ]);
      setProblems(Array.isArray(problemsRes.data) ? problemsRes.data : []);
      setContests(Array.isArray(contestsRes.data) ? contestsRes.data : []);
    } catch (err) {
      console.error("Load error:", err);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImageFile(null);
    setImagePreview("");
    setImageUrl("");
    setStartsAt(toDatetimeLocal(new Date()));
    const end = new Date();
    end.setDate(end.getDate() + 7);
    setEndsAt(toDatetimeLocal(end));
    setSelectedIds([]);
    setEditingId(null);
  };

  const toggleProblem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const selectAll = () => {
    if (selectedIds.length === problems.length) setSelectedIds([]);
    else setSelectedIds(problems.map((p) => p._id));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl("");
  };

  const uploadImage = async () => {
    if (!imageFile) return imageUrl || "";
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", imageFile);
      const res = await axiosClient.post("/contest/upload-image", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImageUrl(res.data.url);
      return res.data.url;
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed");
      return imageUrl || "";
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (c) => {
    setEditingId(c._id);
    setTitle(c.title);
    setDescription(c.description || "");
    setImageFile(null);
    setImagePreview(c.image || "");
    setImageUrl(c.image || "");
    setStartsAt(toDatetimeLocal(c.startsAt));
    setEndsAt(toDatetimeLocal(c.endsAt));
    setSelectedIds(c.problemIds?.map((p) => (typeof p === "string" ? p : p._id)) || []);
    setError(null);
    setSuccess(null);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete contest "${title}"? This cannot be undone.`)) return;
    try {
      await axiosClient.delete(`/contest/delete/${id}`);
      setSuccess(`Contest "${title}" deleted`);
      if (editingId === id) resetForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete contest");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Contest title is required");
      return;
    }
    if (selectedIds.length === 0) {
      setError("Select at least one problem");
      return;
    }
    if (new Date(endsAt) <= new Date(startsAt)) {
      setError("End time must be after start time");
      return;
    }

    setSubmitting(true);
    try {
      let finalImage = imageUrl;
      if (imageFile && !imageUrl.startsWith("http")) {
        const uploaded = await uploadImage();
        if (!uploaded) { setSubmitting(false); return; }
        finalImage = uploaded;
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        image: finalImage,
        problemIds: selectedIds,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
      };

      if (editingId) {
        await axiosClient.put(`/contest/update/${editingId}`, payload);
        setSuccess("Contest updated successfully");
      } else {
        await axiosClient.post("/contest/create", payload);
        setSuccess("Contest created successfully");
      }
      resetForm();
      fileRef.current && (fileRef.current.value = "");
      await load();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || "Operation failed";
      setError(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Loading />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6 flex items-center gap-2">
        <NavLink to="/admin" className="text-on-surface-variant hover:text-primary">
          <Icon name="arrow_back" size={20} />
        </NavLink>
        <h1 className="text-headline-xl text-on-surface">{editingId ? "Edit Contest" : "Create Contest"}</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="cs-card max-w-xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-md text-on-surface">{editingId ? "Edit contest" : "New contest"}</h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-code-sm text-on-surface-variant hover:text-primary">
                + New instead
              </button>
            )}
          </div>

          {error && (
            <div className="rounded border border-error/40 bg-error/10 px-3 py-2 text-body-md text-error">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded border border-primary/40 bg-primary/10 px-3 py-2 text-body-md text-primary">
              {success}
            </div>
          )}

          <div>
            <label className="cs-label" htmlFor="contest-title">Title</label>
            <input id="contest-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly Challenge #1" className="cs-input" required />
          </div>

          <div>
            <label className="cs-label" htmlFor="contest-desc">Description</label>
            <textarea id="contest-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contest details for participants..." rows={3} className="cs-input resize-y" />
          </div>

          <div>
            <label className="cs-label">Contest Image</label>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            {imagePreview ? (
              <div className="relative mb-2 overflow-hidden rounded-lg">
                <img src={imagePreview} alt="Preview" className="h-40 w-full object-cover" />
                <button type="button" onClick={() => { setImageFile(null); setImagePreview(""); setImageUrl(""); fileRef.current && (fileRef.current.value = ""); }} className="absolute right-2 top-2 rounded-full bg-error/80 p-1 text-on-error hover:bg-error">
                  <Icon name="close" size={16} />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-low text-on-surface-variant transition-colors hover:border-primary hover:bg-surface-container">
                <div className="flex flex-col items-center gap-1">
                  <Icon name="add_photo_alternate" size={28} />
                  <span className="text-code-sm">Click to upload image</span>
                </div>
              </button>
            )}
            {uploading && <p className="mt-1 text-code-sm text-on-surface-variant">Uploading...</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="cs-label" htmlFor="starts-at">Starts at</label>
              <input id="starts-at" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="cs-input" required />
            </div>
            <div>
              <label className="cs-label" htmlFor="ends-at">Ends at</label>
              <input id="ends-at" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="cs-input" required />
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <label className="cs-label mb-0">Problems ({selectedIds.length} selected)</label>
              <button type="button" onClick={selectAll} className="text-code-sm text-secondary hover:underline" disabled={problems.length === 0}>
                {selectedIds.length === problems.length ? "Deselect all" : "Select all"}
              </button>
            </div>
            {problems.length === 0 ? (
              <p className="text-on-surface-variant">
                No problems in database. <NavLink to="/admin/create" className="text-primary hover:underline">Create a problem first</NavLink>.
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto rounded border border-outline-variant p-2">
                {problems.map((p) => (
                  <div key={p._id} onClick={() => toggleProblem(p._id)} className={`flex cursor-pointer items-center gap-3 rounded px-3 py-2 transition-colors hover:bg-surface-container-high ${selectedIds.includes(p._id) ? "bg-surface-container-high border border-primary/30" : ""}`}>
                    <input type="checkbox" readOnly checked={selectedIds.includes(p._id)} className="pointer-events-none h-4 w-4 rounded border-outline-variant text-primary" />
                    <span className="flex-1 text-body-md">{p.title}</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button type="submit" disabled={submitting || problems.length === 0} className="cs-btn">
              {submitting ? "Saving..." : editingId ? `Update Contest (${selectedIds.length} problems)` : `Create Contest (${selectedIds.length} problems)`}
            </button>
            <button type="button" onClick={() => navigate("/contests")} className="rounded border border-outline-variant px-4 py-2 text-on-surface hover:border-primary">
              View contests page
            </button>
          </div>
        </form>

        <section className="cs-card">
          <h2 className="mb-4 text-headline-md text-on-surface">Existing contests ({contests.length})</h2>
          {contests.length === 0 ? (
            <p className="text-on-surface-variant">No contests yet. Create one using the form.</p>
          ) : (
            <ul className="max-h-[32rem] space-y-3 overflow-y-auto">
              {contests.map((c) => (
                <li key={c._id} className="rounded-lg border border-outline-variant bg-surface-container-low p-4">
                  {c.image && <img src={c.image} alt={c.title} className="mb-3 h-32 w-full rounded-lg object-cover" />}
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-medium text-on-surface">{c.title}</span>
                    <span className={`rounded px-2 py-0.5 text-code-sm uppercase ${c.status === "live" ? "bg-primary/10 text-primary" : c.status === "upcoming" ? "bg-tertiary/10 text-tertiary" : "bg-surface-variant text-on-surface-variant"}`}>
                      {c.status}
                    </span>
                  </div>
                  {c.description && <p className="mb-2 text-body-md text-on-surface-variant line-clamp-2">{c.description}</p>}
                  <p className="text-code-sm text-on-surface-variant">
                    {new Date(c.startsAt).toLocaleString()} → {new Date(c.endsAt).toLocaleString()}
                  </p>
                  <p className="mt-1 text-code-sm text-on-surface-variant">
                    {c.problemIds?.length || 0} problems · {c.registeredCount} registered
                  </p>
                  <div className="mt-3 flex gap-2 border-t border-outline-variant pt-3">
                    <button type="button" onClick={() => handleEdit(c)} className="flex items-center gap-1 text-code-sm text-secondary hover:text-primary">
                      <Icon name="edit" size={16} /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(c._id, c.title)} className="flex items-center gap-1 text-code-sm text-error hover:text-error">
                      <Icon name="delete" size={16} /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
