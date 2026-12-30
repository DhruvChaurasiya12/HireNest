const express = require("express");
const router = express.Router();

const internalAuth = require("../middleware/internalAuth");
const {
  recommendCareers,
} = require("../controllers/careerController");

router.post("/recommend", internalAuth, recommendCareers);

module.exports = router;