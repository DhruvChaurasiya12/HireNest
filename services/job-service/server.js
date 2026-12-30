const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const createTables = require("./database");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const { connectRedis } = require("./config/redis");
const { connectRabbitMQ } = require("./config/rabbitmq");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HireNest Job Service is running",
  });
});
app.use("/jobs", jobRoutes);
app.use("/applications", applicationRoutes);
app.use("/interviews", interviewRoutes);

const startServer = async () => {
  try {
    // 1. Connect PostgreSQL
    await db.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully");

    // 2. Create database tables
    await createTables();

    // 3. Connect Redis (optional)
    try {
      await connectRedis();
      console.log("Redis connected successfully");
    } catch (error) {
      console.error(
        "Redis unavailable. Continuing without cache:",
        error.message,
      );
    }

    try {
      await connectRabbitMQ();
    } catch (error) {
      console.error("RabbitMQ unavailable:", error.message);
    }

    // 4. Start server
    const PORT = process.env.PORT || 5003;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Job Service startup error:", error);
    process.exit(1);
  }
};

startServer();
