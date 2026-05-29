import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axiosClient from "../../utils/axiosClient";
import Icon from "../stitch/Icon";
import { difficultyPillClass, difficultyLabel } from "../../utils/difficulty";

export default function CodeSprint({ onScore, onBack }) {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(null);
  const [timer, setTimer] = useState(300);
  const [playing, setPlaying] = useState(false);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [totalSolved, setTotalSolved] = useState(0);

  useEffect(() => {
    axiosClient.get("/problem/getAllProblem").then((r) => {
      setProblems(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!playing || timer <= 0) {
      if (timer <= 0 && playing) {
        setPlaying(false);
        onScore(totalSolved);
      }
      return;
    }
    const t = setInterval(() => setTimer((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [playing, timer, onScore, totalSolved]);

  const startRound = () => {
    if (!problems.length) return;
    setRound(problems[Math.floor(Math.random() * problems.length)]);
    setTimer(300);
    setPlaying(true);
  };

  const goSolve = () => {
    if (round) {
      setRoundsPlayed((r) => r + 1);
      setTotalSolved((s) => s + 1);
      navigate(`/problem/${round._id}`);
    }
  };

  const mins = Math.floor(timer / 60);
  const secs = timer % 60;

  if (loading) {
    return <p className="py-8 text-center text-on-surface-variant">Loading problems...</p>;
  }

  if (!playing) {
    return (
      <div className="flex flex-col items-center gap-6 py-8 text-center">
        <Icon name="timer" className="text-5xl text-tertiary" />
        <h2 className="font-headline-md">Code Sprint</h2>
        <p className="text-on-surface-variant">Solve random problems against the clock. 5 minutes per round.</p>
        <p className="font-body-sm">Rounds played: {roundsPlayed} | Solved: {totalSolved}</p>
        <div className="flex gap-3">
          <button onClick={startRound} disabled={!problems.length}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-on-primary disabled:opacity-50"
          >
            <Icon name="play_arrow" filled /> Start Sprint
          </button>
          <button onClick={onBack} className="rounded-lg border border-outline-variant px-6 py-3 font-medium">Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-label-caps text-on-surface-variant">Sprint Round</span>
        <span className={`font-code-lg ${timer <= 60 ? "text-error" : "text-tertiary"}`}>
          {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </span>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container p-6">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
        <div className="relative">
          <h3 className="font-headline-md">{round.title}</h3>
          <span className={`mt-2 inline-block rounded px-2 py-1 font-label-caps ${difficultyPillClass(round.difficulty)}`}>
            {difficultyLabel(round.difficulty)}
          </span>
          <p className="mt-2 font-body-sm text-on-surface-variant">Tag: {round.tags}</p>
          <div className="mt-4 flex gap-3">
            <button onClick={goSolve} className="rounded-lg bg-primary px-6 py-2 font-medium text-on-primary">
              Open & Solve
            </button>
            <button onClick={() => { setPlaying(false); onScore(totalSolved); }} className="rounded-lg border border-outline-variant px-4 py-2 font-medium">
              End Sprint
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
