const db = require("../config/db");
const publishEvent = require("../utils/publishEvent");

// Apply for a job

const applyForJob = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { jobId } = req.params;
    const { cover_letter } = req.body;

    // 1. Check whether job is active and deadline has not passed
    const job = await db.query(
      `SELECT id, title
       FROM jobs
       WHERE id = $1
         AND status = 'active'
         AND (
           application_deadline IS NULL
           OR application_deadline >= CURRENT_DATE
         )`,
      [jobId],
    );

    if (job.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job is unavailable or application deadline has passed",
      });
    }

    // 2. Get applicant's current resume
    const profile = await db.query(
      `SELECT resume_public_id
       FROM applicant_profiles
       WHERE user_id = $1`,
      [applicantId],
    );

    const resumePublicId = profile.rows[0]?.resume_public_id;

    if (!resumePublicId) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume before applying",
      });
    }

    // 3. Insert application
    const result = await db.query(
      `INSERT INTO applications (
        job_id,
        applicant_id,
        cover_letter,
        resume_public_id
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (job_id, applicant_id) DO NOTHING
      RETURNING *`,
      [jobId, applicantId, cover_letter ?? null, resumePublicId],
    );

    if (result.rowCount === 0) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    // 4. Get applicant details
    const applicantResult = await db.query(
      `SELECT name, email
       FROM users
       WHERE id = $1`,
      [applicantId],
    );

    // 5. Publish RabbitMQ event
    if (applicantResult.rows.length) {
      const applicant = applicantResult.rows[0];

      try {
        await publishEvent("application.submitted", {
          applicationId: result.rows[0].id,
          applicantId,
          email: applicant.email,
          name: applicant.name,
          jobTitle: job.rows[0].title,
        });
      } catch (eventError) {
        console.error("Application event publishing failed:", eventError);
      }
    }

    // 6. Return success response
    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: result.rows[0],
    });
  } catch (error) {
    console.error("Apply for job error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit application",
    });
  }
};

// Applicant: view all their applications

const getMyApplications = async (req, res) => {
  try {
    const applicantId = req.user.id;

    const result = await db.query(
      `SELECT
        a.id AS application_id,
        a.status,
        a.cover_letter,
        (a.resume_public_id IS NOT NULL) AS has_resume,
        a.applied_at,
        a.updated_at,

        j.id AS job_id,
        j.title AS job_title,
        j.location,
        j.job_type,
        j.work_mode,
        j.status AS job_status,

        c.name AS company_name,
        c.logo AS company_logo

       FROM applications a

       JOIN jobs j
         ON j.id = a.job_id

       JOIN companies c
         ON c.id = j.company_id

       WHERE a.applicant_id = $1

       ORDER BY a.applied_at DESC`,
      [applicantId],
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      applications: result.rows,
    });
  } catch (error) {
    console.error("Get my applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
};

// Recruiter: view applications for a particular job

const getJobApplications = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { jobId } = req.params;

    // Confirm job belongs to recruiter
    const job = await db.query(
      `SELECT id, title
       FROM jobs
       WHERE id = $1 AND recruiter_id = $2`,
      [jobId, recruiterId],
    );

    if (job.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const result = await db.query(
      `SELECT
          a.id AS application_id,
          a.applicant_id,
          a.status,
          a.applied_at,

          u.name,
          u.name AS applicant_name,
          u.email,

          ap.profile_image,
          ap.bio,
          ap.linkedin_url,

          (ap.resume_public_id IS NOT NULL) AS has_resume,
          ap.resume_name,

          CASE
            WHEN EXISTS (
              SELECT 1
              FROM subscriptions s
              WHERE s.applicant_id = a.applicant_id
                AND s.status = 'active'
                AND s.expires_at > CURRENT_TIMESTAMP
            )
            THEN TRUE
            ELSE FALSE
          END AS is_pro

       FROM applications a

       JOIN users u
          ON u.id = a.applicant_id

       LEFT JOIN applicant_profiles ap
          ON ap.user_id = a.applicant_id

       WHERE a.job_id = $1

       ORDER BY
          CASE
            WHEN EXISTS (
              SELECT 1
              FROM subscriptions s
              WHERE s.applicant_id = a.applicant_id
                AND s.status = 'active'
                AND s.expires_at > CURRENT_TIMESTAMP
            )
            THEN 0
            ELSE 1
          END,
          a.applied_at ASC`,
      [jobId],
    );

    return res.status(200).json({
      success: true,
      job: job.rows[0],
      count: result.rowCount,
      applications: result.rows,
    });
  } catch (error) {
    console.error("Get job applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
};

// Recruiter: update application status

const updateApplicationStatus = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { applicationId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["shortlisted", "rejected", "selected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be shortlisted, rejected or selected",
      });
    }

    const result = await db.query(
      `UPDATE applications a
   SET status = $1,
       updated_at = CURRENT_TIMESTAMP
   FROM jobs j
   WHERE a.job_id = j.id
     AND a.id = $2
     AND j.recruiter_id = $3
     AND (
        (
          $1::varchar = 'shortlisted'
          AND a.status = 'applied'
        )
        OR
        (
          $1::varchar IN ('selected', 'rejected')
          AND a.status = 'interview_invited'
          AND EXISTS (
            SELECT 1
            FROM interviews i
            WHERE i.application_id = a.id
              AND i.status = 'completed'
          )
        )
      )
   RETURNING a.*`,
      [status, applicationId, recruiterId],
    );

    if (result.rowCount === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Application not found, or the requested status change is not currently allowed.",
      });
    }

    // Publish application status event
    try {
      const applicantResult = await db.query(
        `SELECT u.name, u.email, j.title
         FROM applications a
         JOIN users u ON u.id = a.applicant_id
         JOIN jobs j ON j.id = a.job_id
         WHERE a.id = $1`,
        [applicationId],
      );

      if (applicantResult.rows.length) {
        const applicant = applicantResult.rows[0];

        const eventName = {
          shortlisted: "application.shortlisted",
          rejected: "application.rejected",
          selected: "application.selected",
        }[status];

        if (eventName) {
          await publishEvent(eventName, {
            applicationId,
            applicantId: result.rows[0].applicant_id,
            email: applicant.email,
            name: applicant.name,
            jobTitle: applicant.title,
          });
        }
      }
    } catch (eventError) {
      console.error("Application status event publishing failed:", eventError);
    }

    // Existing response unchanged
    return res.status(200).json({
      success: true,
      message: `Applicant ${status} successfully`,
      application: result.rows[0],
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update application status",
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
};
