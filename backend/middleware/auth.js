const jwt = require("jsonwebtoken");

// auth()            -> any logged-in user
// auth("attendee")  -> logged-in attendees only
// Expects the JWT payload to be { id, role } (signed by Person 1's login).
module.exports = (role) => (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // "Bearer <token>"
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Please log in" });
  }
  if (role && req.user.role !== role) return res.status(403).json({ message: "Not allowed" });
  next();
};
