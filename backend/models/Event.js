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

module.exports = mongoose.model("Event", eventSchema);
