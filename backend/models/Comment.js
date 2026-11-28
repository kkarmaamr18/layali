const mongoose = require("mongoose");

// One comment written by an attendee on an event
const commentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true } // adds createdAt / updatedAt
);

module.exports = mongoose.model("Comment", commentSchema);
