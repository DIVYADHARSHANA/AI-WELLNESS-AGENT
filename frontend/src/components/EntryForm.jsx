import { useState } from "react";
import api from "../api";

const moodOptions = [
  { value: "happy", label: "😊 Happy" },
  { value: "calm", label: "😌 Calm" },
  { value: "neutral", label: "😐 Neutral" },
  { value: "anxious", label: "😟 Anxious" },
  { value: "sad", label: "😢 Sad" },
  { value: "angry", label: "😡 Angry" },
];

export default function EntryForm({ userId, onSaved, entries = [] }) {
  const [mood, setMood] = useState("neutral");
  const [screenTime, setScreenTime] = useState("");
  const [triggers, setTriggers] = useState("");
  const [selfCareActions, setSelfCareActions] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("saving");
    try {
      await api.post("/api/entries", {
        userId,
        title: `Mood: ${mood}`,
        content: notes,
        category: "daily-entry",
        mood,
        screenTime,
        triggers,
        selfCareActions,
        notes,
      });
      setStatus("saved");
      setMood("neutral");
      setScreenTime("");
      setTriggers("");
      setSelfCareActions("");
      setNotes("");
      onSaved?.();
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Daily entry</p>
          <h2>Log today’s mood and habits</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="form-stack">
        <label>Mood</label>
        <div className="emoji-picker">
          {moodOptions.map((option) => (
            <button key={option.value} type="button" className={mood === option.value ? "chip active" : "chip"} onClick={() => setMood(option.value)}>
              {option.label}
            </button>
          ))}
        </div>

        <label>Screen time</label>
        <input value={screenTime} onChange={(event) => setScreenTime(event.target.value)} placeholder="e.g. 2 hours" />

        <label>Triggers</label>
        <input value={triggers} onChange={(event) => setTriggers(event.target.value)} placeholder="e.g. social comparison" />

        <label>Self-care actions</label>
        <input value={selfCareActions} onChange={(event) => setSelfCareActions(event.target.value)} placeholder="e.g. went for a walk" />

        <label>Notes</label>
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Anything else you want to journal?" />

        <button type="submit">Save entry</button>
      </form>

      {status === "saved" && <p className="success">Saved! Your new entry is now visible in your history.</p>}
      {status === "error" && <p className="error">Something went wrong while saving.</p>}

      <div className="page-card">
        <h3>Mood history</h3>
        {entries.length === 0 ? (
          <p>No entries yet. Save your first one above.</p>
        ) : (
          <ul className="history-list">
            {entries.map((entry) => (
              <li key={entry._id || entry.id}>
                <strong>{entry.mood || "neutral"}</strong>
                <span>{entry.screenTime || "No screen-time logged"}</span>
                <small>{new Date(entry.createdAt).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}