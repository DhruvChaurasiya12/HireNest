const express = require("express");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const { getCareerRecommendations } = require("../controllers/careerController");

const router = express.Router();

router.post(
  "/recommendations",
  authMiddleware,
  authorizeRoles("applicant"),
  getCareerRecommendations,
);

module.exports = router;
