import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const moodEmoji = (mood) => {
  const map = { happy: "😊", calm: "😌", neutral: "😐", anxious: "😟", sad: "😢", angry: "😡" };
  return map[mood?.toLowerCase()] || "😐";
};

const computeScore = (entry) => {
  if (!entry) return 72;
  const moodMap = { happy: 95, calm: 88, neutral: 74, anxious: 58, sad: 42, angry: 48 };
  return moodMap[entry.mood?.toLowerCase()] || 72;
};

export default function Dashboard({ userName, latestEntry, recentEntries = [], moodTrendData = [] }) {
  const score = computeScore(latestEntry);

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>Welcome back, {userName}</h2>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Wellness score</h3>
          <div className="stat-value">{score}</div>
          <p>Based on your latest reflection</p>
        </div>
        <div className="stat-card">
          <h3>Screen time</h3>
          <div className="stat-value">{latestEntry?.screenTime || "—"}</div>
          <p>Most recent log</p>
        </div>
        <div className="stat-card">
          <h3>Mood</h3>
          <div className="stat-value">{moodEmoji(latestEntry?.mood)} {latestEntry?.mood || "neutral"}</div>
          <p>Latest emotional check-in</p>
        </div>
      </div>

      <div className="grid-two">
        <div className="page-card">
          <h3>Recent activities</h3>
          {recentEntries.length === 0 ? (
            <p>No recent entries yet.</p>
          ) : (
            <ul className="history-list">
              {recentEntries.map((entry) => (
                <li key={entry._id || entry.id}>
                  <strong>{entry.mood || "neutral"}</strong>
                  <span>{entry.triggers || entry.notes || "No extra notes"}</span>
                  <small>{new Date(entry.createdAt).toLocaleDateString()}</small>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="page-card chart-card">
          <h3>Weekly mood trend</h3>
          {moodTrendData.length === 0 ? (
            <p>No mood history yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={moodTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[1, 5]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}