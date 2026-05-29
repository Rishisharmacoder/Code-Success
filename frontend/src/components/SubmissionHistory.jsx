import { useState, useEffect } from "react";
import axiosClient from "../utils/axiosClient";
import Loading from "./ui/Loading";

const statusStyle = (status) => {
  switch (status) {
    case "accepted":
      return "text-primary border-primary/30 bg-primary/10";
    case "wrong":
      return "text-error border-error/30 bg-error/10";
    default:
      return "text-tertiary border-tertiary/30 bg-tertiary/10";
  }
};

export default function SubmissionHistory({ problemId }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    axiosClient
      .get(`/problem/submittedProblem/${problemId}`)
      .then((r) => {
        setSubmissions(r.data);
        setError(null);
      })
      .catch(() => setError("Failed to fetch submission history"))
      .finally(() => setLoading(false));
  }, [problemId]);

  if (loading) return <Loading />;
  if (error) return <p className="text-error">{error}</p>;

  if (submissions.length === 0) {
    return <p className="text-on-surface-variant">No submissions yet for this problem.</p>;
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-outline-variant">
        <table className="w-full text-left text-code-sm">
          <thead className="bg-surface-container-high text-label-caps text-on-surface-variant">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Lang</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Runtime</th>
              <th className="px-3 py-2">Tests</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/50">
            {submissions.map((sub, i) => (
              <tr key={sub._id} className="hover:bg-surface-container">
                <td className="px-3 py-2">{i + 1}</td>
                <td className="px-3 py-2 font-mono">{sub.language}</td>
                <td className="px-3 py-2">
                  <span className={`inline-block px-2 py-0.5 rounded border text-code-sm ${statusStyle(sub.status)}`}>
                    {sub.status}
                  </span>
                </td>
                <td className="px-3 py-2">{sub.runtime}s</td>
                <td className="px-3 py-2">
                  {sub.testCasesPassed}/{sub.testCasesTotal}
                </td>
                <td className="px-3 py-2 text-on-surface-variant">
                  {new Date(sub.createdAt).toLocaleString()}
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSubmission(sub)}
                    className="text-secondary hover:underline"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-outline-variant bg-surface-container p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-headline-md">{selectedSubmission.language} submission</h3>
              <button type="button" onClick={() => setSelectedSubmission(null)} className="text-on-surface-variant hover:text-on-surface">
                Close
              </button>
            </div>
            {selectedSubmission.errorMessage && (
              <p className="mb-3 text-error text-body-md">{selectedSubmission.errorMessage}</p>
            )}
            <pre className="overflow-x-auto rounded bg-surface-container-lowest p-4 text-code-md">
              <code>{selectedSubmission.code}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
