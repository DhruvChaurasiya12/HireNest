const express = require("express");
const cors = require("cors");
require("dotenv").config();

const emailRoutes = require("./routes/emailRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const atsRoutes = require("./routes/atsRoutes");
const careerRoutes = require("./routes/careerRoutes");
const startEmailConsumer = require("./services/emailConsumer");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HireNest Utils Service is running",
  });
});

app.use("/email", emailRoutes);
app.use("/resume", resumeRoutes);
app.use("/ats", atsRoutes);
app.use("/career", careerRoutes);

const PORT = process.env.PORT || 5004;

const startServer = async () => {
  try {
    await startEmailConsumer();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Utils Service startup failed:", error);
    process.exit(1);
  }
};

startServer();
