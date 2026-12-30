const express = require("express");
const router = express.Router();

const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Applicant routes
router.post(
  "/jobs/:jobId/apply",
  authMiddleware,
  authorizeRoles("applicant"),
  applyForJob
);

router.get(
  "/my-applications",
  authMiddleware,
  authorizeRoles("applicant"),
  getMyApplications
);

// Recruiter routes
router.get(
  "/jobs/:jobId",
  authMiddleware,
  authorizeRoles("recruiter"),
  getJobApplications
);

router.patch(
  "/:applicationId/status",
  authMiddleware,
  authorizeRoles("recruiter"),
  updateApplicationStatus
);

module.exports = router;