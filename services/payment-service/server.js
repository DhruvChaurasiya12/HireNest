require("dotenv").config();

const express = require("express");
const cors = require("cors");

const initializeDatabase = require("./database");
const paymentRoutes = require("./routes/paymentRoutes");
const { connectRedis } = require("./config/redis");
const { connectRabbitMQ } = require("./config/rabbitmq");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HireNest Payment Service is running",
  });
});

app.use("/payments", paymentRoutes);

const PORT = process.env.PORT || 5005;

const startServer = async () => {
  try {
    await initializeDatabase();
    await connectRabbitMQ();

    try {
      await connectRedis();
    } catch (error) {
      console.error("Redis unavailable:", error.message);
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Payment Service startup failed:", error);
    process.exit(1);
  }
};

startServer();
