export const getDifficultyBadgeClass = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case "easy":
      return "bg-[#10f4a8]/10 text-[#10f4a8] border border-[#10f4a8]/30 font-mono";
    case "medium":
      return "bg-[#f59e0b]/10 text-[#fbbf24] border border-[#f59e0b]/30 font-mono";
    case "hard":
      return "bg-[#fb7185]/10 text-[#fb7185] border border-[#fb7185]/30 font-mono";
    default:
      return "bg-slate-800/80 text-slate-300 border border-slate-700 font-mono";
  }
};
