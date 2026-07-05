import { useEffect, useMemo, useState } from "react";

const breathingPattern = [
  { label: "Inhale", seconds: 4 },
  { label: "Hold", seconds: 4 },
  { label: "Exhale", seconds: 6 },
];

export default function MeditationPage() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(300);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setPhaseIndex((prev) => (prev + 1) % breathingPattern.length);
      setSecondsLeft(breathingPattern[(phaseIndex + 1) % breathingPattern.length].seconds);
      return;
    }

    const interval = window.setInterval(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, secondsLeft, phaseIndex]);

  const currentPhase = breathingPattern[phaseIndex];
  const progressPercent = useMemo(() => Math.round((secondsLeft / Math.max(currentPhase.seconds, 1)) * 100), [secondsLeft, currentPhase]);

  const startBreathing = () => {
    setIsRunning(true);
    setSecondsLeft(currentPhase.seconds);
  };

  const stopBreathing = () => setIsRunning(false);
  const resetBreathing = () => {
    setIsRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(0);
  };

  const formatTime = (value) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Meditation</p>
          <h2>Reset your energy</h2>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Breathing exercise</h3>
          <div className="stat-value">{currentPhase.label}</div>
          <p>{secondsLeft || currentPhase.seconds}s</p>
        </div>
        <div className="stat-card">
          <h3>Relaxation timer</h3>
          <div className="stat-value">{formatTime(timerSeconds)}</div>
          <p>Choose a calm reset window</p>
        </div>
      </div>

      <div className="page-card">
        <div className="breathing-circle" style={{ width: `${Math.max(180, progressPercent * 1.8)}px`, height: `${Math.max(180, progressPercent * 1.8)}px` }} />
        <div className="button-row">
          <button type="button" onClick={startBreathing}>Start</button>
          <button type="button" className="secondary" onClick={stopBreathing}>Pause</button>
          <button type="button" className="secondary" onClick={resetBreathing}>Reset</button>
        </div>
      </div>

      <div className="page-card">
        <h3>Meditation music</h3>
        <p>Try a gentle rain or soft instrumental playlist while you breathe and reset.</p>
        <div className="button-row">
          <button type="button" className="secondary">Rain sounds</button>
          <button type="button" className="secondary">Soft piano</button>
          <button type="button" className="secondary">Nature ambience</button>
        </div>
      </div>
    </div>
  );
}
