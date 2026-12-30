const express = require("express");
const router = express.Router();

const {
  addSkill,
  getSkills,
  deleteSkill,
} = require("../controllers/skillController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.post("/", authMiddleware, authorizeRoles("applicant"), addSkill);

router.get("/", authMiddleware, authorizeRoles("applicant"), getSkills);

router.delete(
  "/:skillId",
  authMiddleware,
  authorizeRoles("applicant"),
  deleteSkill,
);

module.exports = router;
