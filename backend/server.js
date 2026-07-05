import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import logsRouter from "./routes/logs.js";
import entriesRouter from "./routes/entries.js";
import { createOpenAIClient, createChatResponse, createTextEmbedding } from "./utils/openaiHelper.js";
import { querySimilarPrompts } from "./utils/vectorSearch.js";
import authRouter, { authenticateToken } from "./routes/auth.js";
import Entry from "./models/Entry.js";
import { calculateWellnessScore } from "./utils/wellnessScore.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/social-wellness";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || "";

const corsOptions = {
  origin: true,
  credentials: true
};

const client = OPENAI_API_KEY ? createOpenAIClient(OPENAI_API_KEY) : null;

if (!client) {
  console.warn("OPENAI_API_KEY is not set; /api/ask and /api/relevant will respond with a service-unavailable error until it is configured.");
}

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/logs", logsRouter);
app.use("/api/entries", entriesRouter);
app.use("/api/auth", authRouter);

const chatSchema = new mongoose.Schema({
  prompt: String,
  response: String,
  embedding: [Number],
  createdAt: { type: Date, default: Date.now }
});

const ChatHistory = mongoose.model("ChatHistory", chatSchema);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "AI Wellness Agent backend" });
});

app.post("/api/ask", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    if (!client) {
      return res.status(503).json({ error: "OpenAI is not configured on this server." });
    }

    let embedding = [];
    try {
      embedding = await createTextEmbedding(client, prompt.trim());
    } catch (embeddingError) {
      console.warn("Embedding request failed, continuing without embedding:", embeddingError.message);
    }

    const responseText = await createChatResponse(client, prompt.trim());
    await ChatHistory.create({ prompt: prompt.trim(), response: responseText, embedding });

    res.json({ prompt: prompt.trim(), response: responseText });
  } catch (error) {
    console.error("Failed to process prompt:", error);
    res.status(500).json({ error: "Failed to process prompt." });
  }
});

app.get("/api/relevant", async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({ error: "Query parameter is required." });
    }

    if (!client) {
      return res.status(503).json({ error: "OpenAI is not configured on this server." });
    }

    const recommendations = await querySimilarPrompts(client, query.trim(), ChatHistory);
    res.json({ query: query.trim(), recommendations });
  } catch (error) {
    console.error("Failed to query similar prompts:", error);
    res.status(500).json({ error: "Failed to query similar prompts." });
  }
});

app.post("/api/chat", authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!client) {
      return res.status(503).json({ error: "OpenAI is not configured on this server." });
    }

    let relevantRows = [];
    let embedding = [];
    try {
      relevantRows = await querySimilarPrompts(client, message.trim(), ChatHistory, 3);
    } catch (contextError) {
      console.warn("Context search failed, continuing without it:", contextError.message);
    }

    try {
      embedding = await createTextEmbedding(client, message.trim());
    } catch (embeddingError) {
      console.warn("Embedding request failed, continuing without embedding:", embeddingError.message);
    }

    const context = (relevantRows || []).map((item) => item.prompt).join("\n");
    const responseText = await createChatResponse(client, `User message: ${message.trim()}\nRelevant context:\n${context}`);
    await ChatHistory.create({ prompt: message.trim(), response: responseText, embedding });

    res.json({ success: true, response: responseText, context: relevantRows });
  } catch (error) {
    console.error("Chat endpoint error:", error);
    res.status(500).json({ error: "Failed to process chat response." });
  }
});

app.post("/api/analyze-feed", authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text is required." });
    }

    if (!client) {
      return res.status(503).json({ error: "OpenAI is not configured on this server." });
    }

    const prompt = `Analyze this social media content for emotional impact. Return concise JSON with keys: flags (array of objects with name, label, explanation), summary. Content: ${text.trim()}`;
    const responseText = await createChatResponse(client, prompt);

    let parsed = null;
    try {
      parsed = JSON.parse(responseText);
    } catch (error) {
      parsed = {
        summary: responseText,
        flags: []
      };
    }

    res.json({ success: true, result: parsed });
  } catch (error) {
    console.error("Analyze feed error:", error);
    res.status(500).json({ error: "Failed to analyze feed content." });
  }
});

app.get("/api/wellness-score/:userId", authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const entries = await Entry.find({ userId }).sort({ createdAt: -1 }).limit(7).lean();

    if (!entries.length) {
      return res.json({ success: true, score: 72, explanation: "Add a few entries to build a more refined wellness score." });
    }

    const { score, explanation } = calculateWellnessScore(entries);
    res.json({ success: true, score, explanation });
  } catch (error) {
    console.error("Wellness score error:", error);
    res.status(500).json({ error: "Failed to compute wellness score." });
  }
});

app.get("/api/weekly-insight/:userId", authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const entries = await Entry.find({ userId }).sort({ createdAt: -1 }).limit(7).lean();

    if (!entries.length) {
      return res.json({ success: true, insight: "Log a few entries this week so I can suggest a small reset habit." });
    }

    const latest = entries[0];
    const insight = latest
      ? `Your latest note points to ${latest.mood || "mixed energy"}. A brief break from screens and a grounding check-in may help your next day feel lighter.`
      : "Log a few entries this week so I can suggest a small reset habit.";
    res.json({ success: true, insight });
  } catch (error) {
    console.error("Weekly insight error:", error);
    res.status(500).json({ error: "Failed to generate weekly insight." });
  }
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.warn("MongoDB connection failed; continuing without a database connection:", error.message);
  }

  const host = "0.0.0.0";
  const maxRetries = 5;
  const startPort = Number(PORT) || 4000;

  const tryListen = (port, retriesLeft) => {
    const server = app.listen(port, host, () => {
      console.log(`Backend running on http://localhost:${port}`);
    });

    server.on("error", (err) => {
      if (err && err.code === "EADDRINUSE" && retriesLeft > 0) {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        setTimeout(() => tryListen(port + 1, retriesLeft - 1), 200);
      } else {
        console.error("Server failed to start:", err);
        process.exit(1);
      }
    });
  };

  tryListen(startPort, maxRetries);
}

start().catch((error) => {
  console.error("Startup error:", error);
  process.exit(1);
});
