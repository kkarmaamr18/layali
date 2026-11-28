require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

// Mount Person 1's events router (POST /events, GET /events/mine, ...) ABOVE this line,
// otherwise "/events/mine" would be caught by "/events/:id" below.
app.use("/api", require("./routes/bookings"));
app.use("/api", require("./routes/afterBooking")); // Person 3: comments, ratings, flags, check-in, AI

// Bad ids (CastError) -> 400, anything else -> 500, always as JSON
app.use((err, req, res, next) => {
  res.status(err.name === "CastError" ? 400 : 500).json({ message: err.message });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () => console.log("Server running"));
  })
  .catch((err) => console.log(err));