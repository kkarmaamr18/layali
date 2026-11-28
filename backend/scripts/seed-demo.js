// Demo data for the discussion. Safe to run again: it deletes the old demo data first.
// Run: node scripts/seed-demo.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Booking = require("../models/Booking");

const inDays = (n) => new Date(Date.now() + n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // remove the previous demo run
  const old = await User.find({ email: /@tickets\.test$/ });
  const oldEvents = await Event.find({ organizer: { $in: old.map((u) => u._id) } });
  await Booking.deleteMany({ event: { $in: oldEvents.map((e) => e._id) } });
  await TicketType.deleteMany({ event: { $in: oldEvents.map((e) => e._id) } });
  await Event.deleteMany({ _id: { $in: oldEvents.map((e) => e._id) } });
  await User.deleteMany({ _id: { $in: old.map((u) => u._id) } });

  const password = await bcrypt.hash("demo1234", 10);
  const organizer = await User.create({ name: "Nile Events", email: "organizer@tickets.test", password, role: "organizer" });
  const attendee = await User.create({ name: "Demo Attendee", email: "attendee@tickets.test", password, role: "attendee" });

  const events = [
    { title: "Cairo Jazz Night", category: "Music", date: inDays(7), venue: "Zamalek, Cairo", description: "Live jazz on the Nile.",
      types: [["General", 250, 100, 100], ["VIP", 900, 10, 2]] }, // VIP almost sold out
    { title: "Street Food Festival", category: "Food", date: inDays(3), venue: "Downtown Cairo", description: "Forty stalls, one street.",
      types: [["Early bird", 100, 50, 0], ["Regular", 150, 200, 40]] }, // Early bird sold out
    { title: "AI Builders Meetup", category: "Tech", date: inDays(14), venue: "Smart Village", description: "Demos and talks from local AI teams.",
      types: [["Free entry", 0, 80, 80]] },
  ];
  for (const e of events) {
    const event = await Event.create({ organizer: organizer._id, title: e.title, category: e.category, date: e.date, venue: e.venue, description: e.description });
    for (const [name, price, quantity, remaining] of e.types) {
      await TicketType.create({ event: event._id, name, price, quantity, remaining });
    }
    console.log(`${e.title}: organizer page http://localhost:5174/events/${event._id}/bookings`);
  }

  // tokens for the demo, in case Person 1's login page isn't merged yet
  const token = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  console.log(`\nAttendee app console:  localStorage.setItem("token", "${token(attendee)}")`);
  console.log(`Organizer app console: localStorage.setItem("token", "${token(organizer)}")`);
  console.log("\nLogins (password demo1234): organizer@tickets.test, attendee@tickets.test");

  await mongoose.disconnect();
})();
