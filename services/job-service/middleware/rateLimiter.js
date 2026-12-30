const { rateLimit } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { redisClient } = require("../config/redis");

const createRateLimiter = ({
  windowMs,
  limit,
  message,
  prefix,
}) => {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
      success: false,
      message,
    },

    store: new RedisStore({
      prefix,
      sendCommand: (...args) =>
        redisClient.sendCommand(args),
    }),

    // Continue serving requests if Redis temporarily fails.
    passOnStoreError: true,
  });
};

module.exports = createRateLimiter;