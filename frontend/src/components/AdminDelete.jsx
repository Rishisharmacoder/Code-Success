import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import axiosClient from "../utils/axiosClient";
import AppLayout from "./layout/AppLayout";
import DifficultyBadge from "./ui/DifficultyBadge";
import Icon from "./ui/Icon";
import Loading from "./ui/Loading";

export default function AdminDelete() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get("/problem/getAllProblem");
      setProblems(data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch problems");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this problem permanently?")) return;
    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems((p) => p.filter((x) => x._id !== id));
    } catch {
      setError("Failed to delete problem");
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center gap-2">
        <NavLink to="/admin" className="text-on-surface-variant hover:text-primary">
          <Icon name="arrow_back" size={20} />
        </NavLink>
        <h1 className="text-headline-xl">Delete Problems</h1>
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <p className="text-error">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant">
          <table className="w-full text-left text-body-md">
            <thead className="bg-surface-container-high text-label-caps text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Tags</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/50">
              {problems.map((problem, index) => (
                <tr key={problem._id} className="hover:bg-surface-container">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">{problem.title}</td>
                  <td className="px-4 py-3">
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </td>
                  <td className="px-4 py-3 text-code-sm text-secondary">{problem.tags}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => handleDelete(problem._id)} className="cs-btn-danger">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
