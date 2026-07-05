import { useEffect, useMemo, useState } from "react";
import api from "../api";

const parseHours = (value) => {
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

export default function WellnessScorePage({ logs = [], userName = "there", userId }) {
  const [suggestion, setSuggestion] = useState("A calm reset and a lighter scroll session could help your energy today.");
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(72);
  const [scoreExplanation, setScoreExplanation] = useState("Add a few entries to build a more refined wellness score.");

  const latestLog = logs[0];

  useEffect(() => {
    const loadScore = async () => {
      if (!userId) {
        if (!latestLog) return;

        const moodMap = { happy: 1, calm: 0.8, neutral: 0.6, anxious: 0.4, sad: 0.2 };
        const moodValue = moodMap[latestLog.mood?.toLowerCase()] ?? 0.6;
        const screenHours = parseHours(latestLog.screenTime || 0);
        const screenFactor = Math.max(0, 1 - screenHours / 8);
        const triggerFactor = latestLog.triggers ? 0.9 : 1;

        const computed = Math.round(60 + moodValue * 20 + screenFactor * 15 + triggerFactor * 5);
        setScore(Math.max(0, Math.min(100, computed)));
        setScoreExplanation(`Based on your latest reflection about ${latestLog.mood || "your mood"}.`);
        return;
      }

      try {
        const response = await api.get(`/api/wellness-score/${userId}`);
        setScore(response?.data?.score ?? 72);
        setScoreExplanation(response?.data?.explanation || "Add a few entries to build a more refined wellness score.");
      } catch (error) {
        console.error(error);
      }
    };

    loadScore();
  }, [latestLog, userId]);

  useEffect(() => {
    const buildSuggestion = async () => {
      if (!userId) return;
      try {
        setLoading(true);
        const response = await api.get(`/api/weekly-insight/${userId}`);
        if (response?.data?.insight) {
          setSuggestion(response.data.insight.replace(/\n/g, " ").trim());
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    buildSuggestion();
  }, [userId]);

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Wellness score</p>
          <h2>Hi {userName}, here’s your current outlook</h2>
        </div>
      </div>

      <div className="score-display">{score}</div>
      <p>{scoreExplanation}</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Mood factor</h3>
          <div className="stat-value">{latestLog?.mood || "—"}</div>
          <p>Recent emotional balance</p>
        </div>
        <div className="stat-card">
          <h3>Screen-time factor</h3>
          <div className="stat-value">{latestLog?.screenTime || "—"}</div>
          <p>Based on your latest usage</p>
        </div>
        <div className="stat-card">
          <h3>Trigger factor</h3>
          <div className="stat-value">{latestLog?.triggers ? "Noted" : "Clear"}</div>
          <p>Context from your entries</p>
        </div>
      </div>

      <div className="page-card">
        <h3>AI suggestion</h3>
        <p>{loading ? "Generating a tailored suggestion..." : suggestion}</p>
      </div>
    </div>
  );
}
