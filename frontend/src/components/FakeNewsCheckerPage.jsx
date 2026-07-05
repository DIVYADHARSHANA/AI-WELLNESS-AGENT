import { useState } from "react";

const analyzeNews = (text) => {
  const normalized = text.toLowerCase();
  const suspiciousTerms = ["breaking", "shocking", "you won’t believe", "urgent", "viral", "must watch"];
  const flagged = suspiciousTerms.filter((term) => normalized.includes(term));
  const confidence = Math.min(95, 45 + flagged.length * 12 + (text.length > 220 ? 8 : 0));

  return {
    verdict: flagged.length ? "Likely unreliable" : "Seems plausible",
    confidence,
    explanation: flagged.length
      ? "The wording uses sensational cues that often appear in misleading content."
      : "The text reads more neutrally and does not show obvious sensational markers.",
  };
};

export default function FakeNewsCheckerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Fake news checker</p>
          <h2>Check a headline or article excerpt</h2>
        </div>
      </div>

      <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the headline or article text here..." />
      <button type="button" onClick={() => setResult(analyzeNews(text))}>Analyze</button>

      {result && (
        <div className="page-card">
          <h3>Result</h3>
          <p><strong>{result.verdict}</strong></p>
          <p>{result.explanation}</p>
          <p><strong>Confidence:</strong> {result.confidence}%</p>
        </div>
      )}
    </div>
  );
}
