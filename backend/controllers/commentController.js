const Comment = require("../models/Comment");
const Event = require("../models/Event");

// GET /api/events/:id/comments   (anyone can read comments)
exports.listComments = async (req, res) => {
  const comments = await Comment.find({ event: req.params.id })
    .populate("user", "name") // replace the user id with { _id, name }
    .sort({ createdAt: -1 }); // newest first
  res.json(comments);
};

// POST /api/events/:id/comments   body: { text }   (attendees only)
exports.addComment = async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text) return res.status(400).json({ message: "Comment can't be empty" });

  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });

  const comment = await Comment.create({ event: event._id, user: req.user.id, text });
  await comment.populate("user", "name"); // so the page can show the author's name right away
  res.status(201).json(comment);
};
