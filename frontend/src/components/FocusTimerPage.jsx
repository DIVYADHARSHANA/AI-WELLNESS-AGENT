import { useEffect, useState } from "react";

export default function FocusTimerPage() {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState("Pomodoro");

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const formatTime = (value) => `${Math.floor(value / 60).toString().padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(mode === "Pomodoro" ? 25 * 60 : 5 * 60);
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Focus timer</p>
          <h2>Stay present for one session</h2>
        </div>
      </div>

      <div className="page-card">
        <h3>{mode}</h3>
        <div className="score-display">{formatTime(secondsLeft)}</div>
        <div className="button-row">
          <button type="button" onClick={() => setIsRunning(true)}>Start</button>
          <button type="button" className="secondary" onClick={() => setIsRunning(false)}>Pause</button>
          <button type="button" className="secondary" onClick={resetTimer}>Reset</button>
        </div>
      </div>

      <div className="page-card">
        <h3>Modes</h3>
        <div className="button-row">
          <button type="button" className={mode === "Pomodoro" ? "active" : "secondary"} onClick={() => { setMode("Pomodoro"); setSecondsLeft(25 * 60); }}>Pomodoro</button>
          <button type="button" className={mode === "Short break" ? "active" : "secondary"} onClick={() => { setMode("Short break"); setSecondsLeft(5 * 60); }}>Short break</button>
        </div>
      </div>
    </div>
  );
}
