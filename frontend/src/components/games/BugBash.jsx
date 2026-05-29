import { useState, useEffect, useRef } from "react";
import { BUG_SNIPPETS } from "../../utils/gameData";
import Icon from "../stitch/Icon";

export default function BugBash({ onScore, onBack }) {
  const [snippets] = useState(() => [...BUG_SNIPPETS].sort(() => Math.random() - 0.5).slice(0, 5));
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [done, setDone] = useState(false);
  const [hasBug, setHasBug] = useState(null);
  const inputRef = useRef(null);

  const current = snippets[index];

  useEffect(() => { inputRef.current?.focus(); }, [index]);

  const submitGuess = (guess) => {
    if (showAnswer) return;
    setHasBug(guess);
    setShowAnswer(true);
    const isNoBug = current.bug === "No bug — this code is correct";
    if ((guess && !isNoBug) || (!guess && isNoBug)) {
      setScore((s) => s + 10);
    } else {
      setLives((l) => l - 1);
    }
  };

  const next = () => {
    if (lives <= 0 || index >= snippets.length - 1) {
      onScore(score);
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setShowAnswer(false);
    setHasBug(null);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <Icon name="emoji_events" className="text-5xl text-warning" />
        <h2 className="font-headline-md">Bug Bash Complete!</h2>
        <p className="font-body-lg">Score: {score}/50</p>
        <button onClick={onBack} className="rounded-lg bg-primary px-6 py-2 text-on-primary">Back to Games</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-label-caps text-on-surface-variant">Round {index + 1} / {snippets.length}</span>
        <div className="flex items-center gap-3 font-body-sm">
          <span className="text-primary">{score} pts</span>
          <span className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Icon key={i} name="favorite" size={16} className={i < lives ? "text-error" : "text-outline-variant"} />
            ))}
          </span>
        </div>
      </div>

      <pre className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-high p-4 font-code-sm">{current.code}</pre>

      <p className="font-body-sm text-on-surface-variant">Language: {current.language}</p>

      {!showAnswer ? (
        <div className="flex gap-3">
          <button onClick={() => submitGuess(true)} className="flex-1 rounded-lg bg-error px-4 py-3 font-medium text-on-error hover:bg-error/90">
            Has a Bug
          </button>
          <button onClick={() => submitGuess(false)} className="flex-1 rounded-lg bg-primary px-4 py-3 font-medium text-on-primary hover:bg-primary-fixed-dim">
            No Bug
          </button>
        </div>
      ) : (
        <div className="space-y-3 rounded-lg border border-outline-variant bg-surface-container p-4">
          <p className={`font-body-sm ${hasBug === (current.bug !== "No bug — this code is correct") ? "text-primary" : "text-error"}`}>
            {hasBug === (current.bug !== "No bug — this code is correct") ? "Correct!" : "Wrong!"}
          </p>
          <p className="font-body-sm"><span className="text-warning">Bug:</span> {current.bug}</p>
          <p className="font-body-sm"><span className="text-primary">Fix:</span> {current.fix}</p>
          <button onClick={next} className="rounded-lg bg-surface-container-high px-6 py-2 font-medium hover:bg-outline-variant">
            {lives > 0 && index < snippets.length - 1 ? "Next" : "See Results"}
          </button>
        </div>
      )}
    </div>
  );
}
