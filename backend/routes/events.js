const express = require("express");
const events = require("../controllers/eventController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/events", auth("organizer"), events.createEvent);
router.get("/events/mine", auth("organizer"), events.myEvents);
router.put("/events/:id", auth("organizer"), events.updateEvent);
router.patch("/events/:id/cancel", auth("organizer"), events.cancelEvent);
router.post("/events/:id/ticket-types", auth("organizer"), events.addTicketType);
router.put("/ticket-types/:id", auth("organizer"), events.updateTicketType);

module.exports = router;
