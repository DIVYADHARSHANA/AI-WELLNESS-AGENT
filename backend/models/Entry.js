import mongoose from "mongoose";

const entrySchema = new mongoose.Schema({
  userId: { type: String, required: true, trim: true },
  title: { type: String, trim: true },
  content: { type: String, trim: true },
  category: { type: String, trim: true },
  mood: { type: String, trim: true },
  screenTime: { type: String, trim: true },
  triggers: { type: String, trim: true },
  selfCareActions: { type: String, trim: true },
  notes: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const Entry = mongoose.models.Entry || mongoose.model("Entry", entrySchema);

export default Entry;