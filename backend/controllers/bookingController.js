const crypto = require("crypto");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");

// POST /api/bookings   body: { ticketTypeId, qty }
// Simulated checkout: no payment gateway, confirming the dialog creates the booking.
exports.createBooking = async (req, res) => {
  const { ticketTypeId } = req.body;
  const qty = Number(req.body.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
    return res.status(400).json({ message: "You can book 1 to 10 tickets" });
  }

  const ticketType = await TicketType.findById(ticketTypeId).populate("event");
  if (!ticketType) return res.status(404).json({ message: "Ticket type not found" });
  if (ticketType.event.status !== "active" || ticketType.event.date < new Date()) {
    return res.status(400).json({ message: "This event is not open for booking" });
  }

  // Reserve the seats AND create the booking in ONE transaction: either both happen or neither.
  // If anything fails (or the server crashes) before the commit, MongoDB undoes the seat reservation,
  // so seats can never be taken without a booking that owns them.
  const booking = await mongoose.connection.transaction(async (session) => {
    // CAPACITY RULE: check and subtract in ONE atomic operation.
    // If 2 people race for the last ticket, only one update can match "remaining >= qty";
    // the other gets null (or a write conflict, which makes the transaction retry and then get null).
    const reserved = await TicketType.findOneAndUpdate(
      { _id: ticketTypeId, remaining: { $gte: qty } },
      { $inc: { remaining: -qty } },
      { session }
    );
    if (!reserved) return null; // not enough tickets: nothing was changed

    // create() needs an array when we pass options like { session }
    const [created] = await Booking.create(
      [{
        attendee: req.user.id,
        event: ticketType.event._id,
        ticketType: ticketTypeId,
        qty,
        totalPrice: reserved.price * qty, // price read in the same atomic step; later edits don't change past bookings
        tickets: Array.from({ length: qty }, () => ({ code: crypto.randomUUID() })),
      }],
      { session }
    );
    return created;
  });
  if (!booking) return res.status(409).json({ message: "Not enough tickets left" });

  res.status(201).json(booking);
};

// GET /api/bookings/mine
exports.myBookings = async (req, res) => {
  const bookings = await Booking.find({ attendee: req.user.id })
    .populate("event", "title date venue imageUrl status")
    .populate("ticketType", "name price")
    .sort({ createdAt: -1 });
  res.json(bookings);
};

// PATCH /api/bookings/:id/cancel
exports.cancelBooking = async (req, res) => {
  // No cancelling once the event has started: a no-show can't erase the evidence used for flagging
  const existing = await Booking.findOne({ _id: req.params.id, attendee: req.user.id }).populate("event", "date");
  if (!existing || existing.event.date < new Date()) {
    return res.status(400).json({ message: "This booking can't be cancelled" });
  }

  // Cancel the booking AND give the tickets back in ONE transaction: either both happen or neither.
  // Before, a crash between the two steps left the booking cancelled but the seats lost forever.
  const booking = await mongoose.connection.transaction(async (session) => {
    // Only MY booking, only if still "booked", only if no ticket was used.
    // Clicking cancel twice can't return the tickets twice: the 2nd call finds nothing.
    const cancelled = await Booking.findOneAndUpdate(
      { _id: req.params.id, attendee: req.user.id, status: "booked", "tickets.used": { $ne: true } },
      { status: "cancelled" },
      { session }
    );
    if (!cancelled) return null; // nothing changed, so there is nothing to undo

    await TicketType.updateOne({ _id: cancelled.ticketType }, { $inc: { remaining: cancelled.qty } }, { session });
    return cancelled;
  });
  if (!booking) return res.status(400).json({ message: "This booking can't be cancelled" });

  res.json({ message: "Booking cancelled" });
};

// GET /api/events/:id/bookings   (organizer: bookings + attendee list)
exports.eventBookings = async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
  if (!event) return res.status(404).json({ message: "Event not found" }); // or not yours

  const bookings = await Booking.find({ event: event._id })
    .populate("attendee", "name email flagCount")
    .populate("ticketType", "name price")
    .sort({ createdAt: -1 });
  res.json({ event, bookings });
};
