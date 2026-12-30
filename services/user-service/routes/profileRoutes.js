const express = require("express");

const {
  getProfile,
  updateProfile,
} = require("../controllers/profileController");

const { uploadProfileImage } = require("../controllers/imageController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Applicant profile
router.get(
  "/applicant",
  authMiddleware,
  authorizeRoles("applicant"),
  getProfile,
);

router.put(
  "/applicant",
  authMiddleware,
  authorizeRoles("applicant"),
  updateProfile,
);

router.post(
  "/applicant/profile-image",
  authMiddleware,
  authorizeRoles("applicant"),
  upload.single("image"),
  uploadProfileImage,
);

// Recruiter profile
router.get(
  "/recruiter",
  authMiddleware,
  authorizeRoles("recruiter"),
  getProfile,
);

router.put(
  "/recruiter",
  authMiddleware,
  authorizeRoles("recruiter"),
  updateProfile,
);

router.post(
  "/recruiter/profile-image",
  authMiddleware,
  authorizeRoles("recruiter"),
  upload.single("image"),
  uploadProfileImage,
);

module.exports = router;
