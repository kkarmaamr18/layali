const mongoose = require("mongoose");

// One rating (1 to 5 stars) given by an attendee to an event
const ratingSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true }
);

// A user can rate the same event only once (rating again updates the old rating)
ratingSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Rating", ratingSchema);
