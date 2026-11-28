const Event = require("../models/Event");
const TicketType = require("../models/TicketType");

async function createEvent(req, res) {
  const { title, description, category, date, venue, imageUrl } = req.body;

  if (!title || !category || !date || !venue) {
    return res.status(400).json({ message: "Title, category, date and venue are required" });
  }

  const event = await Event.create({
    organizer: req.user.id,
    title,
    description,
    category,
    date,
    venue,
    imageUrl,
  });

  res.status(201).json(event);
}

async function addTicketType(req, res) {
  const { name, price, quantity } = req.body;

  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.organizer.toString() !== req.user.id) {
    return res.status(403).json({ message: "This is not your event" });
  }

  if (!name || price == null || !quantity) {
    return res.status(400).json({ message: "Name, price and quantity are required" });
  }

  const ticketType = await TicketType.create({
    event: event._id,
    name,
    price,
    quantity,
    remaining: quantity,
  });

  res.status(201).json(ticketType);
}

module.exports = { createEvent, addTicketType };
