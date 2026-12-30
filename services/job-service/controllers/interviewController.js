const db = require("../config/db");
const publishEvent = require("../utils/publishEvent");

// Recruiter: invite applicant for interview
const inviteForInterview = async (req, res) => {
  const client = await db.connect();

  try {
    const recruiterId = req.user.id;
    const { applicationId } = req.params;
    const { message } = req.body;

    await client.query("BEGIN");

    // Verify application belongs to a job posted by this recruiter
    const application = await client.query(
      `SELECT a.id, a.status
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = $1 AND j.recruiter_id = $2
       FOR UPDATE OF a`,
      [applicationId, recruiterId],
    );

    if (application.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.rows[0].status !== "shortlisted") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Only shortlisted applicants can be invited",
      });
    }

    // Prevent duplicate interview invitations
    const existing = await client.query(
      `SELECT id FROM interviews WHERE application_id = $1`,
      [applicationId],
    );

    if (existing.rowCount > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "An interview invitation already exists",
      });
    }

    const result = await client.query(
      `INSERT INTO interviews (application_id, message)
       VALUES ($1, $2)
       RETURNING *`,
      [applicationId, message ?? null],
    );

    await client.query(
      `UPDATE applications
       SET status = 'interview_invited',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [applicationId],
    );

    // Commit transaction
    await client.query("COMMIT");

    // Publish RabbitMQ event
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

        await publishEvent("interview.invited", {
          applicationId,
          interviewId: result.rows[0].id,
          email: applicant.email,
          name: applicant.name,
          jobTitle: applicant.title,
        });
      }
    } catch (eventError) {
      console.error(
        "Interview invitation event publishing failed:",
        eventError,
      );
    }

    return res.status(201).json({
      success: true,
      message: "Interview invitation sent successfully",
      interview: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Interview invitation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send interview invitation",
    });
  } finally {
    client.release();
  }
};

// Applicant: view interview invitations
const getMyInterviews = async (req, res) => {
  try {
    const applicantId = req.user.id;

    const result = await db.query(
      `SELECT
        i.*,
        a.id AS application_id,
        j.id AS job_id,
        j.title AS job_title,
        c.name AS company_name
       FROM interviews i
       JOIN applications a ON a.id = i.application_id
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE a.applicant_id = $1
       ORDER BY i.invited_at DESC`,
      [applicantId],
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      interviews: result.rows,
    });
  } catch (error) {
    console.error("Get applicant interviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews",
    });
  }
};

// Applicant: submit preferred interview date/time
const submitPreferredTime = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { interviewId } = req.params;
    const { preferred_at } = req.body;

    if (!preferred_at || Number.isNaN(Date.parse(preferred_at))) {
      return res.status(400).json({
        success: false,
        message: "A valid preferred date and time is required",
      });
    }

    if (new Date(preferred_at).getTime() <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Preferred interview time must be in the future",
      });
    }

    const result = await db.query(
      `UPDATE interviews i
       SET preferred_at = $1::timestamptz,
           updated_at = CURRENT_TIMESTAMP
       FROM applications a
       WHERE i.id = $2
         AND i.application_id = a.id
         AND a.applicant_id = $3
         AND i.status = 'invited'
         AND i.preferred_at IS NULL
       RETURNING i.*`,
      [preferred_at, interviewId, applicantId],
    );

    if (result.rowCount === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Interview not found, preference already submitted, or invitation no longer accepting preferences",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Preferred interview time submitted successfully",
      interview: result.rows[0],
    });
  } catch (error) {
    console.error("Submit preferred time error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit preferred interview time",
    });
  }
};

// Recruiter: view interviews for their jobs
const getRecruiterInterviews = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const result = await db.query(
      `SELECT
      i.*,
      a.id AS application_id,
      a.applicant_id,
      a.status AS application_status,
      u.name AS applicant_name,
      u.email AS applicant_email,
      j.id AS job_id,
      j.title AS job_title
   FROM interviews i
   JOIN applications a ON a.id = i.application_id
   JOIN users u ON u.id = a.applicant_id
   JOIN jobs j ON j.id = a.job_id
   WHERE j.recruiter_id = $1
   ORDER BY i.invited_at DESC`,
      [recruiterId],
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      interviews: result.rows,
    });
  } catch (error) {
    console.error("Get recruiter interviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews",
    });
  }
};

// Recruiter: confirm or cancel interview
// Recruiter: schedule, cancel or complete an interview
const updateInterviewStatus = async (req, res) => {
  try {
    const recruiterId = req.user.id;
    const { interviewId } = req.params;
    const { status, scheduled_at } = req.body;

    const allowedStatuses = ["scheduled", "cancelled", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be scheduled, cancelled or completed",
      });
    }

    // Validate scheduled date/time
    if (
      status === "scheduled" &&
      (!scheduled_at || Number.isNaN(Date.parse(scheduled_at)))
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid scheduled date and time is required",
      });
    }

    if (
      status === "scheduled" &&
      new Date(scheduled_at).getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Scheduled interview time must be in the future",
      });
    }

    const result = await db.query(
      `UPDATE interviews i
       SET status = $1::varchar,
           scheduled_at = CASE
              WHEN $1::varchar = 'scheduled' THEN $2::timestamptz
              ELSE i.scheduled_at
            END,
           updated_at = CURRENT_TIMESTAMP
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE i.application_id = a.id
         AND i.id = $3
         AND j.recruiter_id = $4
         AND (
           -- Schedule only after applicant submits preferred time
           (
             $1::varchar = 'scheduled'
             AND i.status = 'invited'
             AND i.preferred_at IS NOT NULL
           )

           OR

           -- Cancel an invitation or an upcoming scheduled interview
           (
             $1::varchar = 'cancelled'
             AND (
               i.status = 'invited'
               OR (
                 i.status = 'scheduled'
                 AND i.scheduled_at > CURRENT_TIMESTAMP
               )
             )
           )

           OR

           -- Complete only after the scheduled time has passed
           (
             $1::varchar = 'completed'
             AND i.status = 'scheduled'
             AND i.scheduled_at <= CURRENT_TIMESTAMP
           )
         )
       RETURNING i.*`,
      [status, scheduled_at ?? null, interviewId, recruiterId],
    );

    if (result.rowCount === 0) {
      const messages = {
        scheduled:
          "Applicant must submit a preferred time before the interview can be scheduled.",
        cancelled:
          "Interview cannot be cancelled because it has already started or been processed.",
        completed:
          "Interview can only be marked completed after its scheduled time has passed.",
      };

      return res.status(400).json({
        success: false,
        message: messages[status],
      });
    }

    // Publish notification only when interview is scheduled
    if (status === "scheduled") {
      try {
        const applicantResult = await db.query(
          `SELECT
              u.name,
              u.email,
              j.title,
              i.scheduled_at
           FROM interviews i
           JOIN applications a ON a.id = i.application_id
           JOIN users u ON u.id = a.applicant_id
           JOIN jobs j ON j.id = a.job_id
           WHERE i.id = $1`,
          [interviewId],
        );

        if (applicantResult.rows.length) {
          const applicant = applicantResult.rows[0];

          const scheduledAt = new Date(applicant.scheduled_at).toLocaleString(
            "en-IN",
            {
              dateStyle: "long",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            },
          );

          await publishEvent("interview.scheduled", {
            interviewId,
            email: applicant.email,
            name: applicant.name,
            jobTitle: applicant.title,
            scheduledAt,
          });
        }
      } catch (eventError) {
        console.error(
          "Interview scheduling event publishing failed:",
          eventError,
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: {
        scheduled: "Interview scheduled successfully",
        cancelled: "Interview cancelled successfully",
        completed: "Interview marked as completed successfully",
      }[status],
      interview: result.rows[0],
    });
  } catch (error) {
    console.error("Update interview status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update interview",
    });
  }
};

module.exports = {
  inviteForInterview,
  getMyInterviews,
  submitPreferredTime,
  getRecruiterInterviews,
  updateInterviewStatus,
};
