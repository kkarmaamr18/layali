const express = require("express");
const multer = require("multer");
const auth = require("../middleware/auth");
const Image = require("../models/Image");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, file.mimetype.startsWith("image/"));
  },
});

function readImage(req, res, next) {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: "The image must be smaller than 5 MB" });
    }
    next();
  });
}

const router = express.Router();

router.post("/upload", auth("organizer"), readImage, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please choose an image file" });
  }
  const image = await Image.create({ data: req.file.buffer, contentType: req.file.mimetype });
  const url = `${req.protocol}://${req.get("host")}/api/images/${image._id}`;
  res.status(201).json({ url });
});

router.get("/images/:id", async (req, res) => {
  const image = await Image.findById(req.params.id);
  if (!image) {
    return res.status(404).json({ message: "Image not found" });
  }
  res.set("Content-Type", image.contentType);
  res.set("Cache-Control", "public, max-age=31536000");
  res.send(image.data);
});

module.exports = router;
