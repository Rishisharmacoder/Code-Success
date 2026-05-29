import { useState, useEffect } from "react";
import { QUIZ_QUESTIONS } from "../../utils/gameData";
import Icon from "../stitch/Icon";

export default function QuizBlitz({ onScore, onBack }) {
  const [questions] = useState(() => [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [locked, setLocked] = useState(false);

  const current = questions[index];

  useEffect(() => {
    if (done || locked) return;
    if (timeLeft <= 0) {
      handleSelect(-1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done, locked]);

  const handleSelect = (optIdx) => {
    if (locked) return;
    setLocked(true);
    setSelected(optIdx);
    if (optIdx === current.answer) setScore((s) => s + 10);
  };

  const next = () => {
    if (index >= questions.length - 1) {
      onScore(score);
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setTimeLeft(15);
    setLocked(false);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <Icon name="emoji_events" className="text-5xl text-warning" />
        <h2 className="font-headline-md">Quiz Blitz Complete!</h2>
        <p className="font-body-lg">Score: {score}/{questions.length * 10}</p>
        <button onClick={onBack} className="rounded-lg bg-primary px-6 py-2 text-on-primary">Back to Games</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-label-caps text-on-surface-variant">Q{index + 1} / {questions.length}</span>
        <div className="flex items-center gap-3">
          <span className="text-primary">{score} pts</span>
          <span className={`font-code-md ${timeLeft <= 5 ? "text-error" : "text-on-surface-variant"}`}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <p className="font-headline-sm">{current.question}</p>

      <div className="space-y-2">
        {current.options.map((opt, i) => {
          let cls = "border-outline-variant bg-surface-container hover:bg-surface-container-high";
          if (locked) {
            if (i === current.answer) cls = "border-primary bg-primary/10";
            else if (i === selected && selected !== current.answer) cls = "border-error bg-error/10";
            else cls = "border-outline-variant bg-surface-container opacity-50";
          }
          return (
            <button key={i} onClick={() => handleSelect(i)} disabled={locked}
              className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left font-body-md transition-colors ${cls}`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant font-label-caps">{String.fromCharCode(65 + i)}</span>
              {opt}
            </button>
          );
        })}
      </div>

      {locked && (
        <button onClick={next} className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-on-primary">
          {index < questions.length - 1 ? "Next Question" : "See Results"}
        </button>
      )}
    </div>
  );
}
