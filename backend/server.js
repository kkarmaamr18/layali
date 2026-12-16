require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const swaggerUi = require("swagger-ui-express");

const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(require("./swagger")));

app.use("/api/auth", require("./routes/auth"));
app.use("/api", require("./routes/events"));
app.use("/api", require("./routes/upload"));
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