const Event = require("../models/Event");
const TicketType = require("../models/TicketType");

// GET /api/events?search=&category=&from=&to=
exports.listEvents = async (req, res) => {
  const { search, category, from, to } = req.query;

  // only active events, and only upcoming ones unless a "from" date is given
  const filter = { status: "active", date: { $gte: from ? new Date(from) : new Date() } };

  if (to) {
    const dayAfter = new Date(to);
    dayAfter.setDate(dayAfter.getDate() + 1); // include the whole "to" day
    filter.date.$lt = dayAfter;
  }
  if (category) filter.category = category;
  if (search) {
    const text = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // treat the input as plain text, not a regex
    filter.$or = [
      { title: { $regex: text, $options: "i" } },
      { description: { $regex: text, $options: "i" } },
      { venue: { $regex: text, $options: "i" } },
    ];
  }

  const events = await Event.find(filter).sort({ date: 1 }); // soonest first
  res.json(events);
};

// GET /api/events/:id  -> event + its ticket types
exports.getEvent = async (req, res) => {
  const event = await Event.findById(req.params.id).populate("organizer", "name");
  if (!event) return res.status(404).json({ message: "Event not found" });

  const ticketTypes = await TicketType.find({ event: event._id });
  res.json({ ...event.toObject(), ticketTypes });
};
