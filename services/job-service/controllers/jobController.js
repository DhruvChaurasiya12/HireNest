const db = require("../config/db");
const axios = require("axios");
const FormData = require("form-data");
const clearJobCache = require("../utils/clearJobCache");
const cloudinary = require("../config/cloudinary");

// Create a job
const createJob = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const {
      company_id,
      title,
      description,
      requirements,
      responsibilities,
      location,
      job_type,
      work_mode,
      salary_min,
      salary_max,
      stipend,
      experience_min,
      experience_max,
      openings,
      application_deadline,
    } = req.body;

    if (!company_id || !title?.trim() || !description?.trim() || !job_type) {
      return res.status(400).json({
        success: false,
        message: "Company, title, description and job type are required",
      });
    }

    const company = await db.query(
      `SELECT id FROM companies
       WHERE id = $1 AND recruiter_id = $2`,
      [company_id, recruiterId],
    );

    if (company.rowCount === 0) {
      return res.status(403).json({
        success: false,
        message: "You cannot post a job under this company",
      });
    }

    const result = await db.query(
      `INSERT INTO jobs (
        recruiter_id,
        company_id,
        title,
        description,
        requirements,
        responsibilities,
        location,
        job_type,
        work_mode,
        salary_min,
        salary_max,
        stipend,
        experience_min,
        experience_max,
        openings,
        application_deadline
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16
      )
      RETURNING *`,
      [
        recruiterId,
        company_id,
        title.trim(),
        description.trim(),
        requirements ?? null,
        responsibilities ?? null,
        location ?? null,
        job_type,
        work_mode ?? null,
        salary_min ?? null,
        salary_max ?? null,
        stipend ?? null,
        experience_min ?? 0,
        experience_max ?? null,
        openings ?? 1,
        application_deadline ?? null,
      ],
    );

    await clearJobCache();

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Create job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create job",
    });
  }
};

// Get jobs with filters

const getJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      job_type,
      work_mode,
      min_salary,
      max_salary,
      min_stipend,
      max_stipend,
      experience,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (pageNumber - 1) * limitNumber;

    const conditions = ["j.status = 'active'"];
    const values = [];

    const addCondition = (condition, value) => {
      values.push(value);
      conditions.push(condition.replace("?", `$${values.length}`));
    };

    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `(j.title ILIKE $${values.length}
          OR j.description ILIKE $${values.length}
          OR c.name ILIKE $${values.length})`,
      );
    }

    if (location) {
      addCondition("j.location ILIKE ?", `%${location}%`);
    }

    if (job_type) {
      addCondition("j.job_type = ?", job_type);
    }

    if (work_mode) {
      addCondition("j.work_mode = ?", work_mode);
    }

    if (min_salary !== undefined) {
      addCondition("j.salary_max >= ?", Number(min_salary));
    }

    if (max_salary !== undefined) {
      addCondition("j.salary_min <= ?", Number(max_salary));
    }

    if (min_stipend !== undefined) {
      addCondition("j.stipend >= ?", Number(min_stipend));
    }

    if (max_stipend !== undefined) {
      addCondition("j.stipend <= ?", Number(max_stipend));
    }

    if (experience !== undefined) {
      addCondition("j.experience_min <= ?", Number(experience));
      addCondition(
        "(j.experience_max IS NULL OR j.experience_max >= ?)",
        Number(experience),
      );
    }

    const whereClause = conditions.join(" AND ");

    // Get total matching jobs
    const countResult = await db.query(
      `SELECT COUNT(*) 
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE ${whereClause}`,
      values,
    );

    // Get paginated jobs
    const paginationValues = [...values, limitNumber, offset];

    const result = await db.query(
      `SELECT
         j.*,
         c.name AS company_name,
         c.logo AS company_logo
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE ${whereClause}
       ORDER BY j.created_at DESC
       LIMIT $${paginationValues.length - 1}
       OFFSET $${paginationValues.length}`,
      paginationValues,
    );

    return res.status(200).json({
      success: true,
      page: pageNumber,
      limit: limitNumber,
      count: Number(countResult.rows[0].count),
      totalPages: Math.ceil(Number(countResult.rows[0].count) / limitNumber),
      jobs: result.rows,
    });
  } catch (error) {
    console.error("Get jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};

// Get single job details
const getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;

    const result = await db.query(
      `SELECT
        j.*,
        c.name AS company_name,
        c.logo AS company_logo,
        c.website AS company_website
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE j.id = $1 AND j.status = 'active'`,
      [jobId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Get job details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch job details",
    });
  }
};

// Update job
const updateJob = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { jobId } = req.params;

    const {
      company_id,
      title,
      description,
      requirements,
      responsibilities,
      location,
      job_type,
      work_mode,
      salary_min,
      salary_max,
      stipend,
      experience_min,
      experience_max,
      openings,
      application_deadline,
    } = req.body;

    if (company_id !== undefined) {
      const company = await db.query(
        `SELECT id FROM companies
         WHERE id = $1 AND recruiter_id = $2`,
        [company_id, recruiterId],
      );

      if (company.rowCount === 0) {
        return res.status(403).json({
          success: false,
          message: "You cannot use this company",
        });
      }
    }

    const result = await db.query(
      `UPDATE jobs SET
        company_id = COALESCE($1, company_id),
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        requirements = COALESCE($4, requirements),
        responsibilities = COALESCE($5, responsibilities),
        location = COALESCE($6, location),
        job_type = COALESCE($7, job_type),
        work_mode = COALESCE($8, work_mode),
        salary_min = COALESCE($9, salary_min),
        salary_max = COALESCE($10, salary_max),
        stipend = COALESCE($11, stipend),
        experience_min = COALESCE($12, experience_min),
        experience_max = COALESCE($13, experience_max),
        openings = COALESCE($14, openings),
        application_deadline = COALESCE($15, application_deadline),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $16 AND recruiter_id = $17
       RETURNING *`,
      [
        company_id ?? null,
        title === undefined ? null : title.trim(),
        description ?? null,
        requirements ?? null,
        responsibilities ?? null,
        location ?? null,
        job_type ?? null,
        work_mode ?? null,
        salary_min ?? null,
        salary_max ?? null,
        stipend ?? null,
        experience_min ?? null,
        experience_max ?? null,
        openings ?? null,
        application_deadline ?? null,
        jobId,
        recruiterId,
      ],
    );

    await clearJobCache();

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Update job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update job",
    });
  }
};

// Activate or deactivate job
const updateJobStatus = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { jobId } = req.params;
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive",
      });
    }

    const result = await db.query(
      `UPDATE jobs
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND recruiter_id = $3
       RETURNING id, title, status`,
      [status, jobId, recruiterId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    await clearJobCache();

    return res.status(200).json({
      success: true,
      message: `Job ${status === "active" ? "activated" : "deactivated"} successfully`,
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Update job status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update job status",
    });
  }
};

// Get jobs posted by logged-in recruiter
const getRecruiterJobs = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const result = await db.query(
      `SELECT j.*, c.name AS company_name
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE j.recruiter_id = $1
       ORDER BY j.created_at DESC`,
      [recruiterId],
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      jobs: result.rows,
    });
  } catch (error) {
    console.error("Get recruiter jobs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recruiter jobs",
    });
  }
};

// Delete job
const deleteJob = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { jobId } = req.params;

    const result = await db.query(
      `DELETE FROM jobs
       WHERE id = $1 AND recruiter_id = $2
       RETURNING id, title`,
      [jobId, recruiterId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you don't have permission to delete it",
      });
    }

    await clearJobCache();

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
      job: result.rows[0],
    });
  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete job",
    });
  }
};

const analyzeJobMatch = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { jobId } = req.params;

    // Get job and applicant's saved resume
    const result = await db.query(
      `SELECT
         j.id,
         j.title,
         j.description,
         ap.resume_public_id,
         ap.resume_name
       FROM jobs j
       JOIN applicant_profiles ap
         ON ap.user_id = $2
       WHERE j.id = $1
         AND j.status = 'active'`,
      [jobId, applicantId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or no applicant profile exists",
      });
    }

    const job = result.rows[0];

    if (!job.resume_public_id) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume before analysis",
      });
    }

    // Generate short-lived private Cloudinary URL
    const resumeUrl = cloudinary.utils.private_download_url(
      job.resume_public_id,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 60,
      },
    );

    // Download resume PDF from Cloudinary
    const resumeResponse = await axios.get(resumeUrl, {
      responseType: "arraybuffer",
      timeout: 30000,
    });

    // Forward PDF and job description to Utils Service
    const form = new FormData();

    form.append("resume", Buffer.from(resumeResponse.data), {
      filename: job.resume_name || "resume.pdf",
      contentType: "application/pdf",
    });

    form.append("job_description", job.description);

    const aiResponse = await axios.post(
      `${process.env.UTILS_SERVICE_URL}/ats/analyze-pdf`,
      form,
      {
        headers: {
          ...form.getHeaders(),
          "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET,
        },
        maxBodyLength: Infinity,
        timeout: 120000,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Resume analysis completed",
      job: {
        id: job.id,
        title: job.title,
      },
      analysis: aiResponse.data.data,
    });
  } catch (error) {
    console.error("Job ATS analysis error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze resume against this job",
    });
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  updateJobStatus,
  getRecruiterJobs,
  deleteJob,
  analyzeJobMatch,
};
