const Event = require("../models/Event");
const TicketType = require("../models/TicketType");

function posterFor(category) {
  return `/posters/${category}.svg`;
}

async function createEvent(req, res) {
  const { title, description, category, date, venue, imageUrl } = req.body;

  if (!title || !category || !date || !venue) {
    return res.status(400).json({ message: "Title, category, date and venue are required" });
  }

  if (isNaN(new Date(date))) {
    return res.status(400).json({ message: "The date is not valid" });
  }

  const event = await Event.create({
    organizer: req.user.id,
    title,
    description,
    category,
    date,
    venue,
    imageUrl: imageUrl || posterFor(category),
  });

  res.status(201).json(event);
}

async function myEvents(req, res) {
  const events = await Event.find({ organizer: req.user.id }).sort({ date: 1 });
  res.json(events);
}

async function findMyEvent(req, res) {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404).json({ message: "Event not found" });
    return null;
  }
  if (event.organizer.toString() !== req.user.id) {
    res.status(403).json({ message: "This is not your event" });
    return null;
  }
  return event;
}

async function updateEvent(req, res) {
  const event = await findMyEvent(req, res);
  if (!event) return;

  if (event.status === "cancelled") {
    return res.status(400).json({ message: "A cancelled event can't be edited" });
  }

  const { title, description, category, date, venue, imageUrl } = req.body;

  if (date !== undefined && isNaN(new Date(date))) {
    return res.status(400).json({ message: "The date is not valid" });
  }

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (category !== undefined) event.category = category;
  if (date !== undefined) event.date = date;
  if (venue !== undefined) event.venue = venue;
  if (imageUrl !== undefined) event.imageUrl = imageUrl;

  if (!event.title || !event.category || !event.date || !event.venue) {
    return res.status(400).json({ message: "Title, category, date and venue are required" });
  }

  if (!event.imageUrl || event.imageUrl.startsWith("/posters/")) {
    event.imageUrl = posterFor(event.category);
  }

  await event.save();
  res.json(event);
}

async function cancelEvent(req, res) {
  const event = await findMyEvent(req, res);
  if (!event) return;

  if (event.status === "cancelled") {
    return res.status(400).json({ message: "Event is already cancelled" });
  }

  event.status = "cancelled";
  await event.save();
  res.json(event);
}

async function addTicketType(req, res) {
  const event = await findMyEvent(req, res);
  if (!event) return;

  const { name } = req.body;
  const price = Number(req.body.price ?? -1);
  const quantity = Number(req.body.quantity);

  if (!name || !(price >= 0) || !Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: "Check the name, price and quantity" });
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

async function updateTicketType(req, res) {
  const ticketType = await TicketType.findById(req.params.id).populate("event");
  if (!ticketType) {
    return res.status(404).json({ message: "Ticket type not found" });
  }

  if (ticketType.event.organizer.toString() !== req.user.id) {
    return res.status(403).json({ message: "This is not your event" });
  }

  const name = req.body.name ?? ticketType.name;
  const price = Number(req.body.price ?? ticketType.price);
  const quantity = Number(req.body.quantity ?? ticketType.quantity);

  if (!name || !(price >= 0) || !Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: "Check the name, price and quantity" });
  }

  const change = quantity - ticketType.quantity;

  const updated = await TicketType.findOneAndUpdate(
    { _id: ticketType._id, remaining: { $gte: -change } },
    { $set: { name, price }, $inc: { quantity: change, remaining: change } },
    { returnDocument: "after" }
  );

  if (!updated) {
    return res.status(400).json({ message: "Quantity can't be less than the tickets already sold" });
  }

  res.json(updated);
}

module.exports = { createEvent, myEvents, updateEvent, cancelEvent, addTicketType, updateTicketType };
