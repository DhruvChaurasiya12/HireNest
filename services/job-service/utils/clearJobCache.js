const { redisClient } = require("../config/redis");

const clearJobCache = async () => {
  try {
    if (!redisClient.isReady) return;

    const keys = redisClient.scanIterator({
      MATCH: "HireNest:jobs:list:*",
      COUNT: 100,
    });

    for await (const key of keys) {
      await redisClient.del(key);
    }

    console.log("Job listing cache cleared");
  } catch (error) {
    console.error("Cache invalidation failed:", error.message);
  }
};

module.exports = clearJobCache;
