import { OpenAI } from "openai";

export function createOpenAIClient(apiKey) {
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in environment");
  }

return new OpenAI({
  apiKey,
  baseURL: "https://api.groq.com/openai/v1",
});
}

export function buildWellnessPrompt(prompt) {
  const systemMessage = `You are an empathetic social media wellness assistant. Answer briefly with actionable awareness tips, emotional resilience guidance, and safe self-care suggestions.`;
  const userMessage = `Prompt engineering notes: maintain supportive tone, validate feelings, provide awareness steps, and suggest next actions. User request: ${prompt}`;

  return [
    { role: "system", content: systemMessage },
    { role: "user", content: userMessage }
  ];
}

export async function createChatResponse(client, prompt) {
  const messages = buildWellnessPrompt(prompt);
  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    max_tokens: 450,
    temperature: 0.8
  });

  return completion.choices?.[0]?.message?.content?.trim() ||
    "I couldn't generate a response. Please try again.";
}

export async function createTextEmbedding(client, input) {
  const embeddingResult = await client.embeddings.create({
    model: "text-embedding-3-large",
    input
  });

  return embeddingResult.data?.[0]?.embedding || [];
}
