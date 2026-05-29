import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { NavLink, useParams } from "react-router";
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from "../components/ChatAi";
import Editorial from "../components/Editorial";
import DifficultyBadge from "../components/ui/DifficultyBadge";
import Icon from "../components/ui/Icon";
import Loading from "../components/ui/Loading";

const langMap = { cpp: "C++", java: "Java", javascript: "JavaScript", python: "Python" };

function Tab({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-3 text-body-md border-b-2 transition-colors ${
        active
          ? "border-primary text-primary font-medium"
          : "border-transparent text-on-surface-variant hover:text-on-surface"
      }`}
    >
      {children}
    </button>
  );
}

export default function ProblemPage() {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState("description");
  const [activeRightTab, setActiveRightTab] = useState("code");
  const editorRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const { problemId } = useParams();

  const toggleFullscreen = () => setFullscreen((f) => !f);

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        const entry = response.data.startCode.find(
          (sc) => sc.language === langMap[selectedLanguage],
        );
        setProblem(response.data);
        setCode(entry?.initialCode || "");
      } catch (error) {
        console.error("Error fetching problem:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (problem) {
      const entry = problem.startCode.find(
        (sc) => sc.language === langMap[selectedLanguage],
      );
      setCode(entry?.initialCode || "");
    }
  }, [selectedLanguage, problem]);

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage,
      });
      setRunResult(response.data);
      setActiveRightTab("testcase");
    } catch (error) {
      setRunResult({ success: false, error: "Internal server error" });
      setActiveRightTab("testcase");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code,
        language: selectedLanguage,
      });
      setSubmitResult(response.data);
      setActiveRightTab("result");
    } catch (error) {
      setSubmitResult(null);
      setActiveRightTab("result");
    } finally {
      setLoading(false);
    }
  };

  const getLanguageForMonaco = (lang) => {
    if (lang === "java") return "java";
    if (lang === "cpp") return "cpp";
    if (lang === "python") return "python";
    return "javascript";
  };

  if (loading && !problem) {
    return <Loading fullScreen />;
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-outline-variant bg-surface px-4">
        <div className="flex items-center gap-4 min-w-0">
          <NavLink to="/problems" className="flex items-center gap-1 text-on-surface-variant hover:text-primary">
            <Icon name="arrow_back" size={20} />
            <span className="hidden sm:inline text-body-md">Problems</span>
          </NavLink>
          {problem && (
            <>
              <span className="text-on-surface font-medium truncate">{problem.title}</span>
              <DifficultyBadge difficulty={problem.difficulty} />
            </>
          )}
        </div>
        <NavLink to="/problems" className="text-headline-md text-primary tracking-tight hidden md:block">
          Code Success
        </NavLink>
      </header>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <div className="flex w-full lg:w-1/2 flex-col border-b lg:border-b-0 lg:border-r border-outline-variant lg:min-h-0">
          <div className="flex overflow-x-auto border-b border-outline-variant bg-surface-container px-2">
            {[
              ["description", "Description"],
              ["editorial", "Editorial"],
              ["solutions", "Solutions"],
              ["submissions", "Submissions"],
              ["chatAI", "AI Tutor"],
            ].map(([key, label]) => (
              <Tab key={key} active={activeLeftTab === key} onClick={() => setActiveLeftTab(key)}>
                {label}
              </Tab>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {problem && activeLeftTab === "description" && (
              <div>
                <div className="prose prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-body-md leading-relaxed text-on-surface-variant">
                    {problem.description}
                  </div>
                </div>

                {problem.constraints && (
                  <>
                    <h3 className="mt-8 text-headline-md text-on-surface mb-4">Constraints</h3>
                    <ul className="list-disc pl-5 space-y-1 text-body-md text-on-surface-variant">
                      {problem.constraints.split('\n').filter(Boolean).map((c, i) => (
                        <li key={i}><code className="text-code-sm bg-surface-container-high px-1.5 py-0.5 rounded">{c.trim()}</code></li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {problem.tags && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-primary px-3 py-0.5 text-code-sm font-medium text-primary">
                      {problem.tags}
                    </span>
                  )}
                  {problem.companies && problem.companies.split(',').map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-high px-3 py-0.5 text-code-sm text-on-surface-variant">
                      <Icon name="business" size={14} /> {c.trim()}
                    </span>
                  ))}
                </div>

                <h3 className="mt-8 text-headline-md text-on-surface mb-4">Examples</h3>
                <div className="space-y-4">
                  {problem.visibleTestCases.map((ex, i) => (
                    <div key={i} className="rounded-lg border border-outline-variant bg-surface-container p-4">
                      <h4 className="font-medium text-on-surface mb-2">Example {i + 1}</h4>
                      <div className="space-y-1 text-code-md text-on-surface-variant">
                        <div><strong>Input:</strong> {ex.input}</div>
                        <div><strong>Output:</strong> {ex.output}</div>
                        {ex.explanation && <div><strong>Explanation:</strong> {ex.explanation}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {problem && activeLeftTab === "editorial" && (
              <Editorial
                secureUrl={problem.secureUrl}
                thumbnailUrl={problem.thumbnailUrl}
                duration={problem.duration}
              />
            )}
            {problem && activeLeftTab === "solutions" && (
              <div className="space-y-4">
                {problem.referenceSolution?.length ? (
                  problem.referenceSolution.map((sol, i) => (
                    <div key={i} className="rounded-lg border border-outline-variant overflow-hidden">
                      <div className="bg-surface-container-high px-4 py-2 text-body-md font-medium">
                        {sol.language}
                      </div>
                      <pre className="overflow-x-auto bg-surface-container-lowest p-4 text-code-md">
                        <code>{sol.completeCode}</code>
                      </pre>
                    </div>
                  ))
                ) : (
                  <p className="text-on-surface-variant">No reference solutions available.</p>
                )}
              </div>
            )}
            {problem && activeLeftTab === "submissions" && <SubmissionHistory problemId={problemId} />}
            {problem && activeLeftTab === "chatAI" && <ChatAi problem={problem} />}
          </div>
        </div>

        <div className={`flex w-full flex-col min-h-[50vh] lg:min-h-0 ${fullscreen ? "fixed inset-0 z-50 bg-background" : "lg:w-1/2"}`}>
          <div className="flex border-b border-outline-variant bg-surface-container px-2">
            <Tab active={activeRightTab === "code"} onClick={() => setActiveRightTab("code")}>Code</Tab>
            <Tab active={activeRightTab === "testcase"} onClick={() => setActiveRightTab("testcase")}>Testcase</Tab>
            <Tab active={activeRightTab === "result"} onClick={() => setActiveRightTab("result")}>Result</Tab>
          </div>
          <div className="flex flex-1 flex-col min-h-0">
            {activeRightTab === "code" && (
              <>
                <div className="flex items-center justify-between border-b border-outline-variant p-3">
                  <div className="relative">
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="appearance-none rounded border border-outline-variant bg-surface px-8 py-1.5 pr-8 text-code-sm text-on-surface transition-colors hover:border-primary focus:border-primary focus:outline-none cursor-pointer"
                    >
                      {["javascript", "java", "cpp", "python"].map((lang) => (
                        <option key={lang} value={lang}>
                          {lang === "cpp" ? "C++" : lang.charAt(0).toUpperCase() + lang.slice(1)}
                        </option>
                      ))}
                    </select>
                    <Icon name="expand_more" size={16} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                  </div>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="flex items-center gap-1 rounded px-2 py-1 text-code-sm text-on-surface-variant hover:text-primary transition-colors"
                    title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    <Icon name={fullscreen ? "fullscreen_exit" : "fullscreen"} size={18} />
                  </button>
                </div>
                <div className="flex-1 min-h-[200px]">
                  <Editor
                    height="100%"
                    language={getLanguageForMonaco(selectedLanguage)}
                    value={code}
                    onChange={(v) => setCode(v || "")}
                    onMount={(e) => { editorRef.current = e; }}
                    theme="vs-dark"
                    options={{
                      fontSize: 14,
                      fontFamily: "JetBrains Mono",
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      wordWrap: "on",
                    }}
                  />
                </div>
                <div className="flex justify-end gap-2 border-t border-outline-variant p-3">
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={loading}
                    className="rounded border border-outline-variant px-4 py-1.5 text-body-md hover:border-primary disabled:opacity-50"
                  >
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitCode}
                    disabled={loading}
                    className="rounded bg-primary px-4 py-1.5 text-body-md font-medium text-on-primary hover:bg-primary-fixed-dim disabled:opacity-50"
                  >
                    Submit
                  </button>
                </div>
              </>
            )}
            {activeRightTab === "testcase" && (
              <div className="flex-1 overflow-y-auto p-4">
                <h3 className="text-headline-md mb-4">Test Results</h3>
                {!runResult ? (
                  <p className="text-on-surface-variant">Click Run to test against visible cases.</p>
                ) : runResult.success ? (
                  <div className="rounded-lg border border-primary/40 bg-primary/10 p-4">
                    <p className="text-primary font-medium">All test cases passed</p>
                    <p className="text-code-sm mt-2">Runtime: {runResult.runtime} sec · Memory: {runResult.memory} KB</p>
                    <div className="mt-4 space-y-2">
                      {runResult.testCases?.map((tc, i) => (
                        <div key={i} className="rounded bg-surface-container p-3 text-code-sm">
                          <div>Input: {tc.stdin}</div>
                          <div>Expected: {tc.expected_output}</div>
                          <div>Output: {tc.stdout}</div>
                          <div className="text-primary">Passed</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-error/40 bg-error/10 p-4">
                    <p className="text-error font-medium">Some tests failed</p>
                    <div className="mt-4 space-y-2">
                      {runResult.testCases?.map((tc, i) => (
                        <div key={i} className="rounded bg-surface-container p-3 text-code-sm">
                          <div>Input: {tc.stdin}</div>
                          <div>Expected: {tc.expected_output}</div>
                          <div>Output: {tc.stdout}</div>
                          <div className={tc.status_id === 3 ? "text-primary" : "text-error"}>
                            {tc.status_id === 3 ? "Passed" : "Failed"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeRightTab === "result" && (
              <div className="flex-1 overflow-y-auto p-4">
                <h3 className="text-headline-md mb-4">Submission Result</h3>
                {!submitResult ? (
                  <p className="text-on-surface-variant">Click Submit to evaluate on hidden tests.</p>
                ) : submitResult.accepted ? (
                  <div className="rounded-lg border border-primary/40 bg-primary/10 p-4">
                    <p className="text-headline-md text-primary">Accepted</p>
                    <p className="text-code-sm mt-2">
                      {submitResult.passedTestCases}/{submitResult.totalTestCases} tests passed
                    </p>
                    <p className="text-code-sm">Runtime: {submitResult.runtime} sec · Memory: {submitResult.memory} KB</p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-error/40 bg-error/10 p-4">
                    <p className="text-error font-medium">{submitResult.error || "Wrong Answer"}</p>
                    <p className="text-code-sm mt-2">
                      {submitResult.passedTestCases}/{submitResult.totalTestCases} tests passed
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
