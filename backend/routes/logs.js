import express from "express";
import DailyLog from "../models/DailyLog.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { date, mood, screenTime, triggers, selfCareActions, notes } = req.body;
    const log = await DailyLog.create({
      date: date ? new Date(date) : new Date(),
      mood,
      screenTime,
      triggers,
      selfCareActions,
      notes
    });

    res.status(201).json(log);
  } catch (error) {
    console.error("Failed to create daily log:", error);
    res.status(500).json({ error: "Failed to create daily log." });
  }
});

router.get("/", async (req, res) => {
  try {
    const logs = await DailyLog.find().sort({ date: -1 }).lean();
    res.json(logs);
  } catch (error) {
    console.error("Failed to fetch daily logs:", error);
    res.status(500).json({ error: "Failed to fetch daily logs." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const log = await DailyLog.findById(req.params.id).lean();
    if (!log) {
      return res.status(404).json({ error: "Daily log not found." });
    }
    res.json(log);
  } catch (error) {
    console.error("Failed to fetch daily log:", error);
    res.status(500).json({ error: "Failed to fetch daily log." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updates = req.body;
    const log = await DailyLog.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).lean();

    if (!log) {
      return res.status(404).json({ error: "Daily log not found." });
    }

    res.json(log);
  } catch (error) {
    console.error("Failed to update daily log:", error);
    res.status(500).json({ error: "Failed to update daily log." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const log = await DailyLog.findByIdAndDelete(req.params.id).lean();
    if (!log) {
      return res.status(404).json({ error: "Daily log not found." });
    }
    res.json({ message: "Daily log deleted." });
  } catch (error) {
    console.error("Failed to delete daily log:", error);
    res.status(500).json({ error: "Failed to delete daily log." });
  }
});

export default router;
