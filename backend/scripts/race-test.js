// Proves the capacity rule: 30 attendees try to buy the last 5 tickets at the SAME time.
// Run the server first (npm run dev), then in another terminal: node scripts/race-test.js
require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Booking = require("../models/Booking");

const API = `http://localhost:${process.env.PORT || 5000}/api`;

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // temporary test data: 1 event with 5 VIP seats, 30 attendees
  const organizer = await User.create({ name: "Race Org", email: `org${Date.now()}@test`, password: "x", role: "organizer" });
  const event = await Event.create({ organizer: organizer._id, title: "Race Test", category: "Other", date: new Date(Date.now() + 86400000) });
  const vip = await TicketType.create({ event: event._id, name: "VIP", price: 100, quantity: 5, remaining: 5 });
  const attendees = await User.insertMany(
    Array.from({ length: 30 }, (_, i) => ({ name: `A${i}`, email: `a${i}-${Date.now()}@test`, password: "x", role: "attendee" }))
  );

  // fire all 30 requests at once
  const results = await Promise.all(
    attendees.map((a) =>
      fetch(`${API}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt.sign({ id: a._id, role: "attendee" }, process.env.JWT_SECRET)}` },
        body: JSON.stringify({ ticketTypeId: vip._id, qty: 1 }),
      }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))
    )
  );
  const statuses = results.map((r) => r.status);

  console.log("Booked (201):", statuses.filter((s) => s === 201).length); // expected 5
  console.log("Refused (409):", statuses.filter((s) => s === 409).length); // expected 25
  console.log("Remaining:", (await TicketType.findById(vip._id)).remaining); // expected 0

  // anything other than 201/409 means the server failed: show why instead of silent zeros
  const unexpected = results.filter((r) => r.status !== 201 && r.status !== 409);
  if (unexpected.length) {
    console.log(`Unexpected responses: ${unexpected.length}. First one: ${unexpected[0].status} ${unexpected[0].body.message}`);
  }

  // clean up the test data
  await Booking.deleteMany({ event: event._id });
  await TicketType.deleteOne({ _id: vip._id });
  await Event.deleteOne({ _id: event._id });
  await User.deleteMany({ _id: { $in: [organizer._id, ...attendees.map((a) => a._id)] } });
  await mongoose.disconnect();
})();
