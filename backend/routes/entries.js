import express from "express";
import Entry from "../models/Entry.js";
import { authenticateToken } from "./auth.js";
import { createMemoryEntry, listMemoryEntriesForUser } from "../utils/memoryStore.js";

const router = express.Router();

router.post("/", authenticateToken, async (req, res) => {
  try {
    const { userId, title, content, category, mood, screenTime, triggers, selfCareActions, notes } = req.body;

    if (!userId || typeof userId !== "string" || !userId.trim()) {
      return res.status(400).json({ error: "userId is required." });
    }

    let entry;
    try {
      entry = await Entry.create({
        userId: userId.trim(),
        title: title?.trim() || "",
        content: content?.trim() || "",
        category: category?.trim() || "general",
        mood: mood?.trim() || "",
        screenTime: screenTime?.trim() || "",
        triggers: triggers?.trim() || "",
        selfCareActions: selfCareActions?.trim() || "",
        notes: notes?.trim() || ""
      });
    } catch (error) {
      entry = createMemoryEntry({
        userId: userId.trim(),
        title: title?.trim() || "",
        content: content?.trim() || "",
        category: category?.trim() || "general",
        mood: mood?.trim() || "",
        screenTime: screenTime?.trim() || "",
        triggers: triggers?.trim() || "",
        selfCareActions: selfCareActions?.trim() || "",
        notes: notes?.trim() || ""
      });
    }

    res.status(201).json({ success: true, entry });
  } catch (error) {
    console.error("Failed to create entry:", error);
    res.status(500).json({ error: "Failed to create entry." });
  }
});

router.get("/:userId", authenticateToken, async (req, res) => {
  try {
    let entries = [];
    try {
      entries = await Entry.find({ userId: req.params.userId }).sort({ createdAt: -1 }).lean();
    } catch (error) {
      entries = listMemoryEntriesForUser(req.params.userId);
    }
    res.json({ success: true, entries });
  } catch (error) {
    console.error("Failed to fetch entries:", error);
    res.status(500).json({ error: "Failed to fetch entries." });
  }
});
router.get("/:userId/weekly", authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    let entries = [];
    try {
      entries = await Entry.find({ userId, createdAt: { $gte: weekAgo } }).sort({ createdAt: 1 }).lean();
    } catch (error) {
      entries = listMemoryEntriesForUser(userId).filter((entry) => new Date(entry.createdAt) >= weekAgo);
    }
    const buckets = [];

    for (let index = 6; index >= 0; index -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - index);
      day.setHours(0, 0, 0, 0);
      const next = new Date(day);
      next.setDate(day.getDate() + 1);

      const dayEntries = entries.filter((entry) => new Date(entry.createdAt) >= day && new Date(entry.createdAt) < next);
      const score = dayEntries.length
        ? Math.round(dayEntries.reduce((sum, entry) => sum + (entry.mood === "happy" ? 5 : entry.mood === "calm" ? 4 : entry.mood === "neutral" ? 3 : entry.mood === "anxious" ? 2 : entry.mood === "sad" ? 1 : 2), 0) / dayEntries.length)
        : null;

      buckets.push({
        date: day.toISOString().slice(0, 10),
        score,
        entries: dayEntries.length,
      });
    }

    res.json({ success: true, weekly: buckets });
  } catch (error) {
    console.error("Failed to fetch weekly entries:", error);
    res.status(500).json({ error: "Failed to fetch weekly data." });
  }
});
export default router;
