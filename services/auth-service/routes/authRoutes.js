const express = require("express");

const {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const createRateLimiter = require("../middleware/rateLimiter");

const router = express.Router();

// const loginLimiter = createRateLimiter({
//   windowMs: 15 * 60 * 1000,
//   limit: 5,
//   message: "Too many login attempts. Try again after 15 minutes.",
//   prefix: "HireNest:rate:login:",
// });

// const registerLimiter = createRateLimiter({
//   windowMs: 60 * 60 * 1000,
//   limit: 5,
//   message: "Too many registration attempts. Try again later.",
//   prefix: "HireNest:rate:register:",
// });

const forgotPasswordLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  message: "Too many password reset requests. Try again later.",
  prefix: "HireNest:rate:forgot-password:",
});

// router.post("/register", registerLimiter, register);
router.post("/register", register);
// router.post("/login", loginLimiter, login);
router.post("/login", login);
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/verify-email", verifyEmail);
router.post("/reset-password", resetPassword);

module.exports = router;
