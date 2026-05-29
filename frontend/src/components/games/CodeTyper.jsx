import { useState, useEffect, useRef, useCallback } from "react";
import { TYPING_SNIPPETS } from "../../utils/gameData";
import Icon from "../stitch/Icon";

export default function CodeTyper({ onScore, onBack }) {
  const [snippets] = useState(() => [...TYPING_SNIPPETS].sort(() => Math.random() - 0.5).slice(0, 3));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [timing, setTiming] = useState({ wpm: 0, accuracy: 100 });
  const [done, setDone] = useState(false);
  const [totalWpm, setTotalWpm] = useState(0);
  const [rounds, setRounds] = useState(0);
  const inputRef = useRef(null);

  const current = snippets[index];

  useEffect(() => { inputRef.current?.focus(); }, [index]);

  const start = useCallback(() => {
    if (!startTime) setStartTime(Date.now());
  }, [startTime]);

  const calcTiming = useCallback(() => {
    if (!startTime) return;
    const elapsed = (Date.now() - startTime) / 1000 / 60;
    if (elapsed < 0.01) return;
    const words = input.trim().split(/\s+/).length;
    const wpm = Math.round(words / elapsed);
    let correct = 0;
    for (let i = 0; i < input.length && i < current.length; i++) {
      if (input[i] === current[i]) correct++;
    }
    const accuracy = current.length > 0 ? Math.round((correct / current.length) * 100) : 0;
    setTiming({ wpm, accuracy });
  }, [input, startTime, current]);

  useEffect(() => { calcTiming(); }, [input, calcTiming]);

  const submitSnippet = () => {
    setTotalWpm((w) => w + timing.wpm);
    setRounds((r) => r + 1);

    if (index >= snippets.length - 1) {
      const avgWpm = Math.round((totalWpm + timing.wpm) / (rounds + 1));
      onScore(avgWpm);
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setInput("");
      setStartTime(null);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <Icon name="speed" className="text-5xl text-primary" />
        <h2 className="font-headline-md">Code Typer Complete!</h2>
        <p className="font-body-lg">Average Speed: {Math.round(totalWpm / rounds)} WPM</p>
        <p className="font-body-sm text-on-surface-variant">Accuracy: {timing.accuracy}%</p>
        <button onClick={onBack} className="rounded-lg bg-primary px-6 py-2 text-on-primary">Back to Games</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-label-caps text-on-surface-variant">Snippet {index + 1} / {snippets.length}</span>
        <div className="flex gap-4 font-body-sm">
          <span className="text-primary">{timing.wpm} WPM</span>
          <span className="text-on-surface-variant">{timing.accuracy}% acc</span>
        </div>
      </div>

      <pre className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-high p-4 font-code-sm leading-relaxed">
        {current.split("").map((char, i) => {
          let color = "text-on-surface-variant";
          if (i < input.length) {
            color = input[i] === char ? "text-primary" : "text-error";
          }
          return <span key={i} className={color}>{char}</span>;
        })}
      </pre>

      <textarea
        ref={inputRef}
        value={input}
        onChange={(e) => { setInput(e.target.value); start(); }}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitSnippet(); } }}
        placeholder="Type the code above..."
        rows={4}
        className="w-full resize-none rounded-lg border border-outline-variant bg-surface-container-high p-3 font-code-sm outline-none focus:border-primary"
      />
      <button
        onClick={submitSnippet}
        disabled={input.length < 5}
        className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-on-primary hover:bg-primary-fixed-dim disabled:opacity-40"
      >
        Submit Typing
      </button>
    </div>
  );
}
