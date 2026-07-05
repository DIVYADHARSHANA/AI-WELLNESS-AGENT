import { useState } from "react";
import api from "../api";
import parseAIResponse from "../utils/aiResponseParser";

export default function FeedAnalyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/api/analyze-feed", { text: text.trim() });
      const raw = response?.data?.result;
      const parsed = parseAIResponse(raw);

      if (typeof parsed === "string") {
        setResult({ summary: parsed, flags: [] });
      } else if (parsed && typeof parsed === "object") {
        setResult({ summary: parsed.summary || "", flags: parsed.flags || [] });
      } else {
        setResult({ summary: "The analysis is currently unavailable, but a pause and a check-in can still help.", flags: [] });
      }
    } catch (err) {
      console.error(err);
      setError("The AI analysis service is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Feed analyzer</p>
          <h2>Check a caption or comment</h2>
        </div>
      </div>

      <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste a social media caption, comment, or post here..." />
      <button type="button" onClick={handleAnalyze} disabled={loading}>{loading ? "Analyzing..." : "Analyze"}</button>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="page-card">
          <h3>Result</h3>
          <p>{result.summary}</p>
          {result.flags.length === 0 ? (
            <p>No obvious warning flags detected.</p>
          ) : (
            <ul className="flag-list">
              {result.flags.map((flag, idx) => {
                const label = typeof flag === "string" ? flag : flag.label || flag.name || `flag-${idx}`;
                const explanation = typeof flag === "string" ? "" : flag.explanation || "";
                return (
                  <li key={label + idx}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <span className="chip">{label}</span>
                    </div>
                    {explanation && <p className="flag-explanation">{explanation}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
