const express = require("express");
const router = express.Router();

const {
  uploadResume,
  deleteResume,
  parseExistingResume,
  autoFillProfile,
} = require("../controllers/resumeController");

const {
    authMiddleware,
    authorizeRoles
} = require("../middleware/authMiddleware");

const resumeUpload = require("../middleware/resumeUploadMiddleware");

router.post(
  "/",
  authMiddleware,
  authorizeRoles("applicant"),
  resumeUpload.single("resume"),
  uploadResume
);

router.delete(
  "/",
  authMiddleware,
  authorizeRoles("applicant"),
  deleteResume
);

router.post(
  "/parse",
  authMiddleware,
  authorizeRoles("applicant"),
  parseExistingResume
);

router.post(
  "/autofill",
  authMiddleware,
  authorizeRoles("applicant"),
  autoFillProfile
);

module.exports = router;