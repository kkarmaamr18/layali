const router = require("express").Router();
const auth = require("../middleware/auth");
const comments = require("../controllers/commentController");
const ratings = require("../controllers/ratingController");
const flags = require("../controllers/flagController");
const checkin = require("../controllers/checkinController");
const ai = require("../controllers/aiController");

// Person 3: everything that happens after booking

// Comments + AI summary
router.get("/events/:id/comments", comments.listComments);
router.post("/events/:id/comments", auth("attendee"), comments.addComment);
router.get("/events/:id/summary", auth("attendee"), ai.summarizeComments); // login stops strangers using up our AI quota

// Ratings
router.get("/events/:id/ratings", ratings.getRatings);
router.get("/events/:id/ratings/mine", auth("attendee"), ratings.myRating);
router.post("/events/:id/ratings", auth("attendee"), ratings.rateEvent);

// Flags (both attendees and organizers, so any logged-in user)
router.post("/flags", auth(), flags.createFlag);

// Check-in (typed code or scanned QR code)
router.patch("/tickets/:code/check-in", auth("organizer"), checkin.checkIn);

module.exports = router;
