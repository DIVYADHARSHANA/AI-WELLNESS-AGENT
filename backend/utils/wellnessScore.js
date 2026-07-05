const moodScores = {
  happy: 95,
  calm: 88,
  neutral: 74,
  anxious: 58,
  sad: 42,
  angry: 48,
};

const parseScreenHours = (value) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;
  const trimmed = value.toLowerCase();
  const match = trimmed.match(/([0-9.]+)/);
  if (!match) return 0;
  const amount = Number(match[1]);
  if (trimmed.includes("min")) return amount / 60;
  if (trimmed.includes("hr") || trimmed.includes("hour")) return amount;
  return amount;
};

export function calculateWellnessScore(entries = []) {
  if (!entries.length) {
    return {
      score: 72,
      explanation: "Add a few entries to build a more refined wellness score.",
    };
  }

  const recentEntries = entries.slice(0, 7);
  const moodAverage = recentEntries.reduce((sum, entry, index) => {
    const weight = 1 / (index + 1);
    const moodValue = moodScores[entry?.mood?.toLowerCase()] || 72;
    return sum + moodValue * weight;
  }, 0) / recentEntries.reduce((sum, _entry, index) => sum + 1 / (index + 1), 0);

  const screenHours = parseScreenHours(recentEntries[0]?.screenTime || 0);
  const screenPenalty = Math.max(0, Math.min(1, screenHours / 8));
  const screenScore = 100 - screenPenalty * 20;

  const triggerScore = recentEntries.some((entry) => entry?.triggers) ? 92 : 100;
  const score = Math.round(moodAverage * 0.7 + screenScore * 0.2 + triggerScore * 0.1);

  return {
    score: Math.max(0, Math.min(100, score)),
    explanation: `Your recent logs suggest a ${recentEntries[0]?.mood || "balanced"} trend with ${screenHours > 0 ? `about ${screenHours.toFixed(1)} hours of screen time` : "light screen time"} noted.`,
  };
}
