const express = require("express");
const router = express.Router();

const {
  uploadResume,
  deleteResume,
  parseExistingResume,
  autoFillProfile,
  getResume,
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

router.get(
  "/download",
  authMiddleware,
  authorizeRoles("applicant"),
  getResume,
);

router.get(
  "/:applicantId/download",
  authMiddleware,
  authorizeRoles("recruiter"),
  getResume,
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