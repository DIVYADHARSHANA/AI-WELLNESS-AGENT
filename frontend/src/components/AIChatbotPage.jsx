import { useMemo, useState } from "react";

const suggestedQuestions = [
  "How can I feel calmer after a stressful scroll?",
  "What is a gentle reset for my mood today?",
  "Can you help me reflect on a hard day?",
];

export default function AIChatbotPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "I’m here to help you reflect and feel a little lighter." },
  ]);
  const [draft, setDraft] = useState("");

  const handleSend = () => {
    if (!draft.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: draft.trim() }, { role: "assistant", text: "That sounds important. Try one slow breath and a small grounding action before you decide what to do next." }]);
    setDraft("");
  };

  return (
    <div className="page-card">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AI chatbot</p>
          <h2>Supportive conversations</h2>
        </div>
      </div>

      <div className="chat-window">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`chat-bubble ${message.role}`}>
            {message.text}
          </div>
        ))}
      </div>

      <div className="page-card">
        <h3>Suggested questions</h3>
        <div className="button-row">
          {suggestedQuestions.map((question) => (
            <button key={question} type="button" className="secondary" onClick={() => setDraft(question)}>{question}</button>
          ))}
        </div>
      </div>

      <form className="chat-form" onSubmit={(event) => { event.preventDefault(); handleSend(); }}>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask for support, reflection, or a calming prompt..." />
        <div className="button-row">
          <button type="submit">Send</button>
          <button type="button" className="secondary">Voice input</button>
        </div>
      </form>
    </div>
  );
}
