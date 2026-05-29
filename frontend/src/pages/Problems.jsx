import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import StitchFilterSelect from "../components/stitch/StitchFilterSelect";
import Icon from "../components/stitch/Icon";
import { difficultyLabel, difficultyPillClass } from "../utils/difficulty";
import { motion } from "framer-motion";
import AnimatedBackground from "../components/ui/AnimatedBackground";

const PAGE_SIZE = 10;

function statusIcon(status) {
  if (status === "solved") return { name: "check_circle", filled: true, className: "text-primary" };
  if (status === "attempted") return { name: "timelapse", filled: false, className: "text-tertiary-container" };
  return { name: "circle", filled: false, className: "text-on-surface-variant" };
}

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ difficulty: "", tag: "", status: "" });

  useEffect(() => {
    axiosClient
      .get("/problem/getAllProblem")
      .then((r) => setProblems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tags = useMemo(() => {
    const s = new Set(problems.map((p) => p.tags).filter(Boolean));
    return Array.from(s);
  }, [problems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (filters.difficulty && p.difficulty !== filters.difficulty) return false;
      if (filters.tag && p.tags !== filters.tag) return false;
      if (filters.status && p.userStatus !== filters.status) return false;
      return true;
    });
  }, [problems, search, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    setSearch("");
    setFilters({ difficulty: "", tag: "", status: "" });
    setPage(1);
  };

  return (
    <><AnimatedBackground />
    <StitchLayout active="problems">
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-6 px-margin-mobile md:px-margin-desktop py-8">
        <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="font-headline-xl text-headline-xl text-on-surface">Problem List</h1>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full md:w-64">
              <Icon name="search" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                type="text"
                placeholder="Search problems..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded border border-outline-variant bg-panel py-2 pl-9 pr-3 font-body-md text-on-surface input-glow placeholder:text-on-surface-variant"
              />
            </div>
            <StitchFilterSelect
              value={filters.difficulty}
              onChange={(e) => {
                setFilters((f) => ({ ...f, difficulty: e.target.value }));
                setPage(1);
              }}
            >
              <option value="">Difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </StitchFilterSelect>
            <StitchFilterSelect
              value={filters.status}
              onChange={(e) => {
                setFilters((f) => ({ ...f, status: e.target.value }));
                setPage(1);
              }}
            >
              <option value="">Status</option>
              <option value="todo">Todo</option>
              <option value="solved">Solved</option>
              <option value="attempted">Attempted</option>
            </StitchFilterSelect>
            <StitchFilterSelect
              value={filters.tag}
              onChange={(e) => {
                setFilters((f) => ({ ...f, tag: e.target.value }));
                setPage(1);
              }}
            >
              <option value="">Tags</option>
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </StitchFilterSelect>
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1 rounded border border-transparent px-3 py-2 font-body-md text-on-surface-variant transition-colors hover:border-outline-variant hover:text-on-surface"
            >
              <Icon name="clear_all" size={16} /> Clear
            </button>
          </div>
        </section>

        <section className="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-panel">
          <div className="grid grid-cols-[40px_minmax(200px,1fr)_100px_100px] items-center gap-4 border-b border-outline-variant bg-surface-container-high px-4 py-3 font-label-caps uppercase tracking-wider text-on-surface-variant md:grid-cols-[60px_minmax(300px,1fr)_120px_150px_120px]">
            <div className="text-center">Status</div>
            <div>Title</div>
            <div className="hidden md:block">Acceptance</div>
            <div>Difficulty</div>
            <div className="hidden text-right md:block">Action</div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-on-surface-variant">Loading problems...</p>
          ) : pageItems.length === 0 ? (
            <p className="p-8 text-center text-on-surface-variant">No problems match your filters.</p>
          ) : (
            <div className="flex flex-col divide-y divide-outline-variant">
              {pageItems.map((p, idx) => {
                const ic = statusIcon(p.userStatus);
                return (
                  <NavLink
                    key={p._id}
                    to={`/problem/${p._id}`}
                    className="group grid grid-cols-[40px_minmax(200px,1fr)_100px_100px] items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-container-highest md:grid-cols-[60px_minmax(300px,1fr)_120px_150px_120px]"
                  >
                    <div className={`flex justify-center ${ic.className}`}>
                      <Icon name={ic.name} filled={ic.filled} />
                    </div>
                    <div>
                      <div className="font-body-md text-on-surface transition-colors group-hover:text-primary">
                        {(page - 1) * PAGE_SIZE + idx + 1}. {p.title}
                      </div>
                      {p.tags && (
                        <div className="mt-1 hidden gap-1 md:flex">
                          <span className="rounded-sm bg-surface-container-low px-1.5 py-0.5 font-code-sm text-[10px] text-on-surface-variant">
                            {p.tags}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="hidden font-code-md text-on-surface-variant md:block">
                      {p.acceptanceRate != null ? `${p.acceptanceRate}%` : "—"}
                    </div>
                    <div>
                      <span className={`rounded-sm px-2 py-1 font-label-caps text-label-caps ${difficultyPillClass(p.difficulty)}`}>
                        {difficultyLabel(p.difficulty)}
                      </span>
                    </div>
                    <div className="hidden justify-end opacity-0 transition-opacity group-hover:opacity-100 md:flex">
                      <Icon name="play_arrow" className="text-on-surface group-hover:text-primary" />
                    </div>
                  </NavLink>
                );
              })}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between border-t border-outline-variant bg-surface-container-high px-4 py-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex items-center gap-1 font-body-md text-on-surface-variant transition-colors hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon name="chevron_left" size={18} /> Previous
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 4) }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`flex h-8 w-8 items-center justify-center rounded font-body-md transition-colors ${
                    page === n ? "bg-primary text-on-primary" : "text-on-surface hover:bg-surface-container-highest"
                  }`}
                >
                  {n}
                </button>
              ))}
              {totalPages > 4 && <span className="px-1 text-on-surface-variant">...</span>}
            </div>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex items-center gap-1 font-body-md text-on-surface-variant transition-colors hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next <Icon name="chevron_right" size={18} />
            </button>
          </div>
        </section>
      </motion.main>
    </StitchLayout></>
  );
}
