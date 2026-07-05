import { useState } from "react";
import api from "../api";
import parseAIResponse from "../utils/aiResponseParser";

export default function ChatPanel() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "I’m your wellness coach. Share what’s on your mind and I’ll help you reflect." },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!draft.trim()) return;

    const userMessage = draft.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setDraft("");
    setLoading(true);

    try {
      const relevantResponse = await api.get(`/api/relevant?query=${encodeURIComponent(userMessage)}`);
      const contexts = (relevantResponse.data?.recommendations || []).slice(0, 3).map((item) => item.prompt).join("\n");
      const prompt = `You are a supportive wellness coach. Use these past reflections for context if relevant:\n${contexts}\nUser message: ${userMessage}`;
      const response = await api.post("/api/ask", { prompt });
      const raw = response?.data?.response;
      const parsed = parseAIResponse(raw);

      if (typeof parsed === "string") {
        setMessages((prev) => [...prev, { role: "assistant", text: parsed }]);
      } else if (parsed && typeof parsed === "object") {
        setMessages((prev) => [...prev, { role: "assistant", structured: { summary: parsed.summary || "", flags: parsed.flags || [] } }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", text: "I’m here with you, and I’m keeping the focus on small, practical steps." }]);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { role: "assistant", text: "The AI service is temporarily unavailable, but your reflections still matter." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AI chat</p>
          <h2>Wellness coach</h2>
        </div>
      </div>

      <div className="chat-window">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`chat-bubble ${message.role}`}>
            {message.structured ? (
              <div>
                <p>{message.structured.summary}</p>
                {message.structured.flags && message.structured.flags.length > 0 && (
                  <ul className="flag-list">
                    {message.structured.flags.map((flag, idx) => {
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
            ) : (
              message.text
            )}
          </div>
        ))}
        {loading && <div className="chat-bubble assistant">Thinking...</div>}
      </div>

      <form className="chat-form" onSubmit={handleSend}>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Tell me how you’re feeling today..." />
        <button type="submit" disabled={loading}>Send</button>
      </form>
    </div>
  );
}
