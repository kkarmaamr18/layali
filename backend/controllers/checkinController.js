const Booking = require("../models/Booking");

// PATCH /api/tickets/:code/check-in   (organizers only)
// The code comes from typing it in or from scanning the ticket's QR code.
exports.checkIn = async (req, res) => {
  const { code } = req.params;

  // 1. Find the booking that contains this ticket code
  const booking = await Booking.findOne({ "tickets.code": code })
    .populate("event", "title organizer status")
    .populate("attendee", "name email")
    .populate("ticketType", "name");

  // 2. The ticket must exist and belong to one of MY events
  if (!booking || booking.event.organizer.toString() !== req.user.id) {
    return res.status(404).json({ message: "Ticket not found for your events" });
  }
  if (booking.status !== "booked") {
    return res.status(400).json({ message: "This booking was cancelled" });
  }
  if (booking.event.status === "cancelled") {
    return res.status(400).json({ message: "This event was cancelled" });
  }

  // 3. Mark it as used in ONE atomic step, and only if it is still unused.
  //    If two staff members scan the same ticket at the same moment,
  //    only the first update matches "used: false"; the second changes nothing.
  //    "tickets.$" means "the ticket in the array that matched the filter".
  const result = await Booking.updateOne(
    { _id: booking._id, tickets: { $elemMatch: { code, used: false } } },
    { $set: { "tickets.$.used": true } }
  );
  if (result.modifiedCount === 0) {
    return res.status(409).json({ message: "This ticket was already checked in" });
  }

  res.json({
    message: "Checked in",
    attendee: booking.attendee.name,
    email: booking.attendee.email,
    ticketType: booking.ticketType.name,
    event: booking.event.title,
  });
};
