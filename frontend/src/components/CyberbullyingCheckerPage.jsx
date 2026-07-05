import { useState } from "react";

export default function CyberbullyingCheckerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const analyze = () => {
    const normalized = text.toLowerCase();
    const flags = [];
    if (/hate|stupid|worthless|idiot|ugly/i.test(normalized)) flags.push("Harsh wording");
    if (/you should|everyone knows/i.test(normalized)) flags.push("Pressure language");
    const safeReply = flags.length
      ? "Try a calmer response: 'I'd prefer we speak respectfully.'"
      : "The message seems supportive and safe.";
    setResult({
      flags,
      safeReply,
      summary: flags.length ? "This text may be hurtful or aggressive." : "This text looks respectful.",
    });
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Cyberbullying checker</p>
          <h2>Review a message before you send it</h2>
        </div>
      </div>

      <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste a comment, message, or caption..." />
      <button type="button" onClick={analyze}>Analyze</button>

      {result && (
        <div className="page-card">
          <h3>Result</h3>
          <p>{result.summary}</p>
          <p><strong>Flags:</strong> {result.flags.length ? result.flags.join(", ") : "None"}</p>
          <p><strong>Safe reply:</strong> {result.safeReply}</p>
        </div>
      )}
    </div>
  );
}