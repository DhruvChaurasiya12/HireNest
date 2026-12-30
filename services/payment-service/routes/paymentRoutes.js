const express = require("express");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createOrder,
  verifyPayment,
  getMySubscription,
} = require("../controllers/paymentController");

const createRateLimiter = require("../middleware/rateLimiter");

const router = express.Router();

const createOrderLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many payment orders. Try again later.",
  prefix: "HireNest:rate:payment-order:",
});

const verifyPaymentLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many payment verification attempts.",
  prefix: "HireNest:rate:payment-verify:",
});

router.post(
  "/create-order",
  createOrderLimiter,
  authMiddleware,
  authorizeRoles("applicant"),
  createOrder,
);

router.post(
  "/verify",
  verifyPaymentLimiter,
  authMiddleware,
  authorizeRoles("applicant"),
  verifyPayment,
);

router.get(
  "/my-subscription",
  authMiddleware,
  authorizeRoles("applicant"),
  getMySubscription,
);

module.exports = router;
