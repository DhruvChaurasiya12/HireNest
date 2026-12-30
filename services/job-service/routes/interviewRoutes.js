const express = require("express");
const router = express.Router();

const {
  inviteForInterview,
  getMyInterviews,
  submitPreferredTime,
  getRecruiterInterviews,
  updateInterviewStatus,
} = require("../controllers/interviewController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Applicant routes
router.get(
  "/my-interviews",
  authMiddleware,
  authorizeRoles("applicant"),
  getMyInterviews
);

router.patch(
  "/:interviewId/preferred-time",
  authMiddleware,
  authorizeRoles("applicant"),
  submitPreferredTime
);

// Recruiter routes
router.get(
  "/recruiter/my-interviews",
  authMiddleware,
  authorizeRoles("recruiter"),
  getRecruiterInterviews
);

router.post(
  "/applications/:applicationId/invite",
  authMiddleware,
  authorizeRoles("recruiter"),
  inviteForInterview
);

router.patch(
  "/:interviewId/status",
  authMiddleware,
  authorizeRoles("recruiter"),
  updateInterviewStatus
);

module.exports = router;