const express = require("express");
const router = express.Router();
const multer = require("multer");

const internalAuth = require("../middleware/internalAuth");
const { getATSAnalysis, analyzePdf } = require("../controllers/atsController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
  },
});

router.post("/analyze", internalAuth, getATSAnalysis);
router.post("/analyze-pdf", internalAuth, upload.single("resume"), analyzePdf);

module.exports = router;
