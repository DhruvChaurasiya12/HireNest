const express = require("express");
const multer = require("multer");

const router = express.Router();

const internalAuth = require("../middleware/internalAuth");
const {
  parseResumeController,
} = require("../controllers/resumeController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

router.post(
  "/parse",
  internalAuth,
  upload.single("resume"),
  parseResumeController
);

module.exports = router;