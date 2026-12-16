const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function makeToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function register(req, res) {
  const { name, email, password, role } = req.body || {};

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (role !== "organizer" && role !== "attendee") {
    return res.status(400).json({ message: "Role must be organizer or attendee" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    return res.status(400).json({ message: "Email already used" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: email.toLowerCase(), password: hashed, role });

  res.status(201).json({
    token: makeToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  const match = await bcrypt.compare(password || "", user.password);
  if (!match) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  res.json({
    token: makeToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

async function me(req, res) {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(user);
}

module.exports = { register, login, me };
