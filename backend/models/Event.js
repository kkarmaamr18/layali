const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: String,
    category: { type: String, required: true },
    date: { type: Date, required: true },
    venue: String,
    imageUrl: String,
    status: { type: String, enum: ["active", "cancelled"], default: "active" },
  },
  { timestamps: true }
);

// Indexes for the queries we actually run, so MongoDB doesn't scan every event:
// browse page: { status: "active", date: >= today } sorted by date
eventSchema.index({ status: 1, date: 1 });
// organizer's "my events": { organizer } sorted by date
eventSchema.index({ organizer: 1, date: 1 });

module.exports = mongoose.model("Event", eventSchema);
