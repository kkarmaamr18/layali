const express = require("express");
const { createEvent, addTicketType } = require("../controllers/eventController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/events", auth("organizer"), createEvent);
router.post("/events/:id/ticket-types", auth("organizer"), addTicketType);

module.exports = router;
