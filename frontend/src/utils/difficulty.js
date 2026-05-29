export function difficultyPillClass(difficulty) {
  const d = (difficulty || "").toLowerCase();
  switch (d) {
    case "easy":
      return "text-[#22c55e] bg-[#22c55e]/10";
    case "medium":
      return "text-[#ef9900] bg-[#ef9900]/10";
    case "hard":
      return "text-[#ffb4ab] bg-[#93000a]/20";
    default:
      return "text-on-surface-variant bg-surface-container-low";
  }
}

export function difficultyLabel(difficulty) {
  if (!difficulty) return "Unknown";
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}

export function difficultyBadgeInline(difficulty) {
  return `inline-flex items-center px-2 py-0.5 rounded text-body-md font-medium ${difficultyPillClass(difficulty)}`;
}
