const router = require("express").Router();
const auth = require("../middleware/auth");
const browse = require("../controllers/browseController");
const booking = require("../controllers/bookingController");

// Person 2: browsing and booking
router.get("/events", browse.listEvents);
router.get("/events/:id", browse.getEvent);
router.get("/events/:id/bookings", auth("organizer"), booking.eventBookings);

router.post("/bookings", auth("attendee"), booking.createBooking);
router.get("/bookings/mine", auth("attendee"), booking.myBookings);
router.patch("/bookings/:id/cancel", auth("attendee"), booking.cancelBooking);

module.exports = router;
