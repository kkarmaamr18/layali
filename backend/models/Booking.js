const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    ticketType: { type: mongoose.Schema.Types.ObjectId, ref: "TicketType", required: true },
    qty: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true }, // price paid, saved at booking time
    status: { type: String, enum: ["booked", "cancelled"], default: "booked" },
    // one entry per ticket; the code is what the QR / check-in uses
    tickets: [{ code: { type: String, required: true }, used: { type: Boolean, default: false } }],
  },
  { timestamps: true }
);

// no two tickets in the whole system can share a code
bookingSchema.index({ "tickets.code": 1 }, { unique: true });

// "my bookings": { attendee } sorted newest first
bookingSchema.index({ attendee: 1, createdAt: -1 });
// organizer's attendee list { event }, and flag/rating checks { event, attendee }
bookingSchema.index({ event: 1, attendee: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
