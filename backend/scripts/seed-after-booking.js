// Demo data for the "after booking" features: a past event with a no-show, comments and ratings.
// Run seed-demo.js first, then: node scripts/seed-after-booking.js
require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Booking = require("../models/Booking");
const Comment = require("../models/Comment");
const Rating = require("../models/Rating");
const Flag = require("../models/Flag");

const TITLE = "Alexandria Film Night";

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const organizer = await User.findOne({ email: "organizer@tickets.test" });
  const attendee = await User.findOne({ email: "attendee@tickets.test" });
  if (!organizer || !attendee) {
    console.log("Run node scripts/seed-demo.js first");
    return mongoose.disconnect();
  }

  // remove the previous run of this script
  const old = await Event.find({ organizer: organizer._id, title: TITLE });
  const oldIds = old.map((e) => e._id);
  await Booking.deleteMany({ event: { $in: oldIds } });
  await TicketType.deleteMany({ event: { $in: oldIds } });
  await Event.deleteMany({ _id: { $in: oldIds } });
  await User.deleteMany({ email: { $in: ["sara@tickets.test", "omar@tickets.test"] } });

  // comments, ratings and flags whose event no longer exists
  const eventIds = await Event.distinct("_id");
  await Comment.deleteMany({ event: { $nin: eventIds } });
  await Rating.deleteMany({ event: { $nin: eventIds } });
  await Flag.deleteMany({ event: { $nin: eventIds } });

  const password = await bcrypt.hash("demo1234", 10);
  const sara = await User.create({ name: "Sara", email: "sara@tickets.test", password, role: "attendee" });
  const omar = await User.create({ name: "Omar (no-show)", email: "omar@tickets.test", password, role: "attendee" });

  // the event was 2 days ago, so no-shows can be flagged now
  const event = await Event.create({
    organizer: organizer._id,
    title: TITLE,
    category: "Art",
    imageUrl: "/posters/Art.svg",
    date: new Date(Date.now() - 2 * 86400000),
    venue: "Bibliotheca Alexandrina",
    description: "Short films by young Egyptian directors.",
  });
  const ticketType = await TicketType.create({ event: event._id, name: "General", price: 120, quantity: 50, remaining: 47 });

  // the demo attendee and Sara were checked in, Omar was not
  const people = [[attendee, true], [sara, true], [omar, false]];
  for (const [person, used] of people) {
    await Booking.create({
      attendee: person._id,
      event: event._id,
      ticketType: ticketType._id,
      qty: 1,
      totalPrice: 120,
      tickets: [{ code: crypto.randomUUID(), used }],
    });
  }

  await Comment.create({ event: event._id, user: attendee._id, text: "Loved the films, especially the last one." });
  await Comment.create({ event: event._id, user: sara._id, text: "Great choice of films, but the seats were uncomfortable." });
  await Comment.create({ event: event._id, user: sara._id, text: "It started 40 minutes late and nobody told us why." });
  await Rating.create({ event: event._id, user: attendee._id, stars: 5 });
  await Rating.create({ event: event._id, user: sara._id, stars: 3 });

  // demo events without an image get the poster of their category
  const noImage = await Event.find({ organizer: organizer._id, imageUrl: null });
  for (const e of noImage) {
    e.imageUrl = `/posters/${e.category}.svg`;
    await e.save();
  }

  console.log(`${TITLE} (2 days ago) created, event id: ${event._id}`);
  console.log(`Organizer app: /events/${event._id}/bookings  -> flag "Omar (no-show)"`);
  console.log(`Attendee app:  /events/${event._id}  -> ratings, comments, AI summary`);

  await mongoose.disconnect();
})();
