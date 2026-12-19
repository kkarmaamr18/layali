const mongoose = require("mongoose");

const ticketTypeSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true }, // e.g. General, VIP
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 }, // capacity set by the organizer
    remaining: { type: Number, required: true, min: 0 }, // tickets still for sale
  },
  { timestamps: true }
);

// event page loads all ticket types of one event: { event }
ticketTypeSchema.index({ event: 1 });

module.exports = mongoose.model("TicketType", ticketTypeSchema);
