const { redisClient } = require("../config/redis");

const cacheJobs = async (req, res, next) => {
  try {
    const cacheKey = `HireNest:jobs:list:${req.originalUrl}`;

    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
      return res.status(200).json(JSON.parse(cachedData));
    }

    // Intercept the JSON response from the controller
    const originalJson = res.json.bind(res);

    res.json = (data) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        redisClient
          .setEx(cacheKey, 300, JSON.stringify(data))
          .catch((error) => {
            console.error("Job cache write failed:", error.message);
          });
      }

      return originalJson(data);
    };

    next();
  } catch (error) {
    // Cache failure should not prevent job listing.
    console.error("Job cache read failed:", error.message);
    next();
  }
};

module.exports = cacheJobs;
