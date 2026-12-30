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
    await db.query("SELECT NOW()");
    await createTables();

    try {
      await connectRedis();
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

    const PORT = process.env.PORT || 5003;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Job Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Job Service startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
