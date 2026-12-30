const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const createTables = require("./database");
const { connectRedis } = require("./config/redis");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("HireNest Auth Service Running");
});

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await db.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully");

    await createTables();

    // Connect Redis before loading routes and rate limiters
    try {
      await connectRedis();
      console.log("Redis connected successfully");
    } catch (error) {
      console.error("Redis unavailable:", error.message);
      console.error("Check REDIS_URL and Redis server status.");
      process.exit(1);
    }

    // Import routes only after Redis is connected
    const authRoutes = require("./routes/authRoutes");

    app.use("/auth", authRoutes);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
