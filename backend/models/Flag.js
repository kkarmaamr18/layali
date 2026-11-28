const mongoose = require("mongoose");

// A report from one user against another, about a specific event.
//   attendee -> organizer : cancelled without notice / misrepresented the event
//   organizer -> attendee : booked tickets but did not show up
const flagSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    against: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// You can flag the same person only once per event
flagSchema.index({ from: 1, against: 1, event: 1 }, { unique: true });

module.exports = mongoose.model("Flag", flagSchema);
