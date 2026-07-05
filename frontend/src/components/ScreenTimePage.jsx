import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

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

export default function ScreenTimePage({ logs = [] }) {
  const sortedLogs = useMemo(() => [...logs].sort((a, b) => new Date(a.date) - new Date(b.date)), [logs]);
  const weeklyData = useMemo(() => {
    const recent = sortedLogs.slice(-7);
    return recent.map((log) => ({
day: new Date(log.date || log.createdAt).toLocaleDateString(undefined, { weekday: "short" }),      hours: parseHours(log.screenTime || 0),
    }));
  }, [sortedLogs]);

  const totalHours = weeklyData.reduce((sum, item) => sum + item.hours, 0);
  const averageHours = weeklyData.length ? totalHours / weeklyData.length : 0;
  const highestDay = weeklyData.reduce((best, item) => (item.hours > best.hours ? item : best), { day: "—", hours: 0 });

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Screen Time</p>
          <h2>Daily usage overview</h2>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Today</h3>
          <div className="stat-value">{parseHours(logs[0]?.screenTime || 0).toFixed(1)}h</div>
          <p>Latest logged usage</p>
        </div>
        <div className="stat-card">
          <h3>Average</h3>
          <div className="stat-value">{averageHours.toFixed(1)}h</div>
          <p>Across your recent week</p>
        </div>
        <div className="stat-card">
          <h3>Highest day</h3>
          <div className="stat-value">{highestDay.hours.toFixed(1)}h</div>
          <p>{highestDay.day}</p>
        </div>
      </div>

      <div className="page-card chart-card">
        <h3>Weekly screen time</h3>
        {weeklyData.length === 0 ? (
          <p>No screen-time data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="hours" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
