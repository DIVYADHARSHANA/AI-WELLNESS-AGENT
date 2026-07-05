import mongoose from "mongoose";

const dailyLogSchema = new mongoose.Schema({
  date: { type: Date, required: true, default: () => new Date() },
  mood: { type: String, trim: true },
  screenTime: { type: String, trim: true },
  triggers: { type: String, trim: true },
  selfCareActions: { type: String, trim: true },
  notes: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const DailyLog = mongoose.models.DailyLog || mongoose.model("DailyLog", dailyLogSchema);

export default DailyLog;
