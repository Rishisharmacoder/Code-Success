import { difficultyLabel, difficultyPillClass } from "../../utils/difficulty";

export default function DifficultyBadge({ difficulty, className = "" }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-code-sm border ${difficultyPillClass(difficulty)} ${className}`}
    >
      {difficultyLabel(difficulty)}
    </span>
  );
}
