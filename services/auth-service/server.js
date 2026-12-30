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
    await createTables();

    try {
      await connectRedis();
    } catch (error) {
      console.error("Redis connection failed:", error.message);
      process.exit(1);
    }

    const authRoutes = require("./routes/authRoutes");
    app.use("/auth", authRoutes);

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Auth Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Auth Service startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
