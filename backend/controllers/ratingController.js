const Rating = require("../models/Rating");
const Booking = require("../models/Booking");

// GET /api/events/:id/ratings   -> { average, count }
exports.getRatings = async (req, res) => {
  const ratings = await Rating.find({ event: req.params.id });

  let total = 0;
  for (const r of ratings) total += r.stars;
  const average = ratings.length > 0 ? total / ratings.length : 0;

  res.json({ average: Number(average.toFixed(1)), count: ratings.length });
};

// GET /api/events/:id/ratings/mine   -> { stars }   (attendees only, null = not rated yet)
exports.myRating = async (req, res) => {
  const rating = await Rating.findOne({ event: req.params.id, user: req.user.id });
  res.json({ stars: rating ? rating.stars : null });
};

// POST /api/events/:id/ratings   body: { stars }   (attendees only)
exports.rateEvent = async (req, res) => {
  const stars = Number(req.body.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return res.status(400).json({ message: "Stars must be a whole number from 1 to 5" });
  }

  // Only people who actually booked this event can rate it
  const booking = await Booking.findOne({ event: req.params.id, attendee: req.user.id, status: "booked" });
  if (!booking) return res.status(403).json({ message: "Only attendees who booked this event can rate it" });

  // "upsert": update my old rating if it exists, otherwise create a new one.
  // Together with the unique index on (event, user) this guarantees one rating per user.
  const rating = await Rating.findOneAndUpdate(
    { event: req.params.id, user: req.user.id },
    { stars },
    { upsert: true, new: true }
  );
  res.json(rating);
};
