const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const createTables = require("./database");

const profileRoutes = require("./routes/profileRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const skillRoutes = require("./routes/skillRoutes");
const companyRoutes = require("./routes/companyRoutes");
const careerRoutes = require("./routes/careerRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", profileRoutes);
app.use("/users/resume", resumeRoutes);
app.use("/users/skills", skillRoutes);
app.use("/users/companies", companyRoutes);
app.use("/users/career", careerRoutes);

app.get("/", (req, res) => {
  res.send("HireNest User Service Running");
});

const PORT = process.env.PORT || 5002;

const startServer = async () => {
  try {
    await db.query("SELECT NOW()");

    console.log("PostgreSQL connected successfully");

    await createTables();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("User Service startup failed:", error);
    process.exit(1);
  }
};

startServer();
