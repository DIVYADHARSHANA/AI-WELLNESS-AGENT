import { useEffect, useState } from "react";

const STORAGE_KEY = "wellness-journal";

export default function JournalPage() {
  const [entry, setEntry] = useState("");
  const [history, setHistory] = useState([]);
  const [analysis, setAnalysis] = useState("");

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      setHistory(stored);
    } catch {
      setHistory([]);
    }
  }, []);

  const saveEntry = () => {
    if (!entry.trim()) return;
    const nextEntry = { id: Date.now(), text: entry.trim(), createdAt: new Date().toISOString() };
    const nextHistory = [nextEntry, ...history];
    setHistory(nextHistory);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
    setEntry("");
  };

  const analyzeMood = () => {
    const normalized = entry.toLowerCase();
    if (/happy|joy|calm|peace|relaxed/i.test(normalized)) {
      setAnalysis("Your note carries a calm and upbeat tone.");
    } else if (/sad|stressed|overwhelmed|angry|tired/i.test(normalized)) {
      setAnalysis("Your note suggests a heavier emotional load, and a gentle break may help.");
    } else {
      setAnalysis("Your note feels balanced and reflective.");
    }
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Journal</p>
          <h2>Write and reflect</h2>
        </div>
      </div>

      <textarea value={entry} onChange={(event) => setEntry(event.target.value)} placeholder="Write about your day, your mood, or what you need..." />
      <div className="button-row">
        <button type="button" onClick={saveEntry}>Save</button>
        <button type="button" className="secondary" onClick={analyzeMood}>AI mood analysis</button>
      </div>

      {analysis && <div className="page-card"><h3>AI mood analysis</h3><p>{analysis}</p></div>}

      <div className="page-card">
        <h3>View history</h3>
        {history.length === 0 ? (
          <p>No journal entries yet.</p>
        ) : (
          <ul className="history-list">
            {history.map((item) => (
              <li key={item.id}>
                <strong>{item.text}</strong>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
