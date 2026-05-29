import { useState } from "react";
import { motion } from "framer-motion";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import AnimatedBackground from "../components/ui/AnimatedBackground";
import BugBash from "../components/games/BugBash";
import CodeTyper from "../components/games/CodeTyper";
import QuizBlitz from "../components/games/QuizBlitz";
import CodeSprint from "../components/games/CodeSprint";

const GAMES = [
  { id: "sprint", label: "Code Sprint", icon: "timer", desc: "Solve random problems against the clock. 5-minute rounds." },
  { id: "bugbash", label: "Bug Bash", icon: "bug_report", desc: "Spot the bug in code snippets. 3 lives, 5 rounds." },
  { id: "typer", label: "Code Typer", icon: "keyboard", desc: "Type code snippets as fast as you can. Test your WPM." },
  { id: "quiz", label: "Quiz Blitz", icon: "quiz", desc: "10 rapid-fire coding MCQs. 15 seconds each." },
];

export default function GameMode() {
  const [activeGame, setActiveGame] = useState(null);

  const handleScore = (score) => {
    console.log(`${activeGame} score:`, score);
  };

  if (activeGame) {
    return (
      <div className="relative min-h-screen bg-background text-on-background antialiased">
        <AnimatedBackground />
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
          <div className="mb-6 flex items-center gap-3">
            <Icon name={GAMES.find((g) => g.id === activeGame)?.icon || "gamepad"} className="text-3xl text-primary" />
            <h1 className="font-headline-lg">{GAMES.find((g) => g.id === activeGame)?.label}</h1>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container p-6">
            {activeGame === "bugbash" && <BugBash onScore={handleScore} onBack={() => setActiveGame(null)} />}
            {activeGame === "typer" && <CodeTyper onScore={handleScore} onBack={() => setActiveGame(null)} />}
            {activeGame === "quiz" && <QuizBlitz onScore={handleScore} onBack={() => setActiveGame(null)} />}
            {activeGame === "sprint" && <CodeSprint onScore={handleScore} onBack={() => setActiveGame(null)} />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <><AnimatedBackground />
    <StitchLayout active="game">
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-8 md:px-margin-desktop">
        <div className="mb-10 text-center">
          <Icon name="stadia_controller" className="mx-auto mb-3 text-5xl text-primary" />
          <h1 className="mb-2 font-headline-xl">Coding Games</h1>
          <p className="mx-auto max-w-xl font-body-lg text-on-surface-variant">
            Sharpen your skills through fun coding challenges — timed sprints, bug hunting, typing races, and quizzes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((game, i) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              onClick={() => setActiveGame(game.id)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-surface-container p-6 text-left transition-colors hover:border-primary hover:bg-surface-container-high"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <Icon name={game.icon} size={28} />
              </div>
              <h3 className="font-headline-sm">{game.label}</h3>
              <p className="text-center font-body-sm text-on-surface-variant">{game.desc}</p>
            </motion.button>
          ))}
        </div>
      </motion.main>
    </StitchLayout></>
  );
}
