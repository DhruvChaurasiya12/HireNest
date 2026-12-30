const express = require("express");
const router = express.Router();

const internalAuth = require("../middleware/internalAuth");
const { sendSystemEmail } = require("../controllers/emailController");

router.post("/send", internalAuth, sendSystemEmail);

module.exports = router;