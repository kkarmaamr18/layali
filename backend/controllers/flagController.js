const Flag = require("../models/Flag");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const User = require("../models/User");

// POST /api/flags   body: { eventId, reason, attendeeId }
//   attendee  -> flags the ORGANIZER of eventId   (attendeeId is not needed)
//   organizer -> flags the attendee "attendeeId" who booked eventId and did not show up
exports.createFlag = async (req, res) => {
  const { eventId, attendeeId } = req.body;
  const reason = (req.body.reason || "").trim();
  if (!reason) return res.status(400).json({ message: "Please write a reason" });

  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: "Event not found" });

  let againstId; // the user who will be flagged

  if (req.user.role === "attendee") {
    // Rule: you can only flag an organizer whose event you booked
    const booking = await Booking.findOne({ event: event._id, attendee: req.user.id });
    if (!booking) return res.status(403).json({ message: "You can only flag organizers of events you booked" });
    againstId = event.organizer;
  } else {
    // Rule: an organizer can only flag attendees of THEIR OWN event...
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "This is not your event" });
    }
    // ...only after the event has happened...
    if (event.date > new Date()) {
      return res.status(400).json({ message: "You can flag no-shows only after the event" });
    }
    // ...and only if that attendee had a ticket and none of their tickets was checked in
    const bookings = await Booking.find({ event: event._id, attendee: attendeeId, status: "booked" });
    if (bookings.length === 0) return res.status(400).json({ message: "This attendee has no booking for this event" });
    if (bookings.some((b) => b.tickets.some((t) => t.used))) {
      return res.status(400).json({ message: "This attendee showed up (a ticket was checked in)" });
    }
    againstId = attendeeId;
  }

  try {
    await Flag.create({ from: req.user.id, against: againstId, event: event._id, reason });
  } catch (err) {
    // 11000 = MongoDB "duplicate key": the unique index says this flag already exists
    if (err.code === 11000) return res.status(409).json({ message: "You already flagged this user for this event" });
    throw err;
  }

  // Keep a running counter on the user so both apps can show it quickly
  await User.updateOne({ _id: againstId }, { $inc: { flagCount: 1 } });
  res.status(201).json({ message: "Flag submitted" });
};
