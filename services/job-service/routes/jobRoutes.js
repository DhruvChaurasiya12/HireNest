const express = require("express");
const router = express.Router();

const cacheJobs = require("../middleware/cacheJobs");

const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  updateJobStatus,
  getRecruiterJobs,
  deleteJob,
  analyzeJobMatch,
} = require("../controllers/jobController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const createRateLimiter = require("../middleware/rateLimiter");

const jobSearchLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  limit: 100,
  message: "Too many job search requests. Try again shortly.",
  prefix: "HireNest:rate:job-search:",
});

// Recruiter: view own jobs
router.get(
  "/recruiter/my-jobs",
  authMiddleware,
  authorizeRoles("recruiter"),
  getRecruiterJobs,
);

// Public: browse active jobs
router.get("/", jobSearchLimiter, cacheJobs, getJobs);

// Public: view an active job
router.get("/:jobId", getJobById);
router.delete(
  "/:jobId",
  authMiddleware,
  authorizeRoles("recruiter"),
  deleteJob,
);

// Recruiter: create a job
router.post("/", authMiddleware, authorizeRoles("recruiter"), createJob);

// Recruiter: edit a job
router.put("/:jobId", authMiddleware, authorizeRoles("recruiter"), updateJob);

// Recruiter: activate/deactivate a job
router.patch(
  "/:jobId/status",
  authMiddleware,
  authorizeRoles("recruiter"),
  updateJobStatus,
);

router.post(
  "/:jobId/ats-analysis",
  authMiddleware,
  authorizeRoles("applicant"),
  analyzeJobMatch,
);

module.exports = router;
