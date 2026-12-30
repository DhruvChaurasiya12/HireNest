const db = require("../config/db");
const cloudinary = require("../config/cloudinary");
const axios = require("axios");
const FormData = require("form-data");

const getPrivateResumeUrl = (publicId) => {
  return cloudinary.utils.private_download_url(publicId, "pdf", {
    resource_type: "raw",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 60,
  });
};

const parseResumeWithAI = async (file) => {
  const form = new FormData();

  form.append("resume", file.buffer, {
    filename: file.originalname,
    contentType: "application/pdf",
  });

  const response = await axios.post(
    `${process.env.UTILS_SERVICE_URL}/resume/parse`,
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

  return response.data.data;
};

const uploadResumeToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    const publicId = `applicant_${userId}_resume`;

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "HireNest/resumes",
        public_id: publicId,
        resource_type: "raw",
        type: "authenticated",
        overwrite: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );

    stream.end(file.buffer);
  });
};

// Upload or replace resume
const uploadResume = async (req, res) => {
  let uploadedResume;
  let databaseUpdated = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume",
      });
    }

    const userId = req.user.id;

    // Upload or overwrite existing private Cloudinary resume
    uploadedResume = await uploadResumeToCloudinary(req.file, userId);

    // Save resume details in database
    await db.query(
      `INSERT INTO applicant_profiles
        (user_id, resume_name, resume_public_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id)
       DO UPDATE SET
         resume_name = EXCLUDED.resume_name,
         resume_public_id = EXCLUDED.resume_public_id,
         updated_at = CURRENT_TIMESTAMP`,
      [userId, req.file.originalname, uploadedResume.public_id],
    );

    databaseUpdated = true;

    // Parse resume using AI
    let parsedResume = null;
    let parsingError = null;

    try {
      parsedResume = await parseResumeWithAI(req.file);
    } catch (error) {
      console.error(
        "Resume parsing failed:",
        error.response?.data || error.message,
      );

      parsingError = "Resume uploaded, but AI parsing failed.";
    }

    return res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      resume: {
        name: req.file.originalname,
        available: true,
      },
      parsing: {
        success: !!parsedResume,
        error: parsingError,
        data: parsedResume,
      },
    });
  } catch (error) {
    // Only delete the uploaded asset if the database was not updated.
    // Be careful: with a fixed public ID, this may also be the
    // applicant's previously stored asset.
    if (uploadedResume?.public_id && !databaseUpdated) {
      console.error(
        "Resume upload/database update failed. Check Cloudinary asset:",
        uploadedResume.public_id,
      );
    }

    console.error("Resume upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload resume",
    });
  }
};

// Delete resume
const deleteResume = async (req, res) => {
  const client = await db.connect();
  let oldPublicId;

  try {
    const userId = req.user.id;

    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT resume_public_id
       FROM applicant_profiles
       WHERE user_id = $1
       FOR UPDATE`,
      [userId],
    );

    oldPublicId = existing.rows[0]?.resume_public_id;

    await client.query(
      `UPDATE applicant_profiles
       SET resume_name = NULL,
           resume_public_id = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1`,
      [userId],
    );

    await client.query("COMMIT");

    // Do not delete the Cloudinary asset here.
    // Existing applications may still reference this resume.

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Resume deletion error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete resume",
    });
  } finally {
    client.release();
  }
};

const parseExistingResume = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db.query(
      `SELECT resume_public_id, resume_name
      FROM applicant_profiles
      WHERE user_id = $1`,
      [userId],
    );

    const resume = result.rows[0];

    if (!resume?.resume_public_id) {
      return res.status(404).json({
        success: false,
        message: "No resume found. Please upload a resume first.",
      });
    }

    // Download the applicant's own stored resume.
    const fileResponse = await axios.get(
      getPrivateResumeUrl(resume.resume_public_id),
      {
        responseType: "arraybuffer",
        timeout: 30000,
      },
    );

    const form = new FormData();

    form.append("resume", Buffer.from(fileResponse.data), {
      filename: result.rows[0].resume_name || "resume.pdf",
      contentType: "application/pdf",
    });

    const parsedResponse = await axios.post(
      `${process.env.UTILS_SERVICE_URL}/resume/parse`,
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
      message: "Resume parsed successfully",
      data: parsedResponse.data.data,
    });
  } catch (error) {
    console.error("Parse existing resume error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to parse uploaded resume",
    });
  }
};

const autoFillProfile = async (req, res) => {
  const client = await db.connect();

  try {
    const applicantId = req.user.id;

    // 1. Get applicant's saved resume
    const resumeResult = await client.query(
      `SELECT resume_public_id, resume_name
      FROM applicant_profiles
      WHERE user_id = $1`,
      [applicantId],
    );

    if (
      resumeResult.rows.length === 0 ||
      !resumeResult.rows[0].resume_public_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume first",
      });
    }

    const resume = resumeResult.rows[0];

    // 2. Download PDF from Cloudinary
    const fileResponse = await axios.get(
      getPrivateResumeUrl(resume.resume_public_id),
      {
        responseType: "arraybuffer",
        timeout: 30000,
      },
    );

    // 3. Send PDF to Utils Service for parsing
    const form = new FormData();

    form.append("resume", Buffer.from(fileResponse.data), {
      filename: resume.resume_name || "resume.pdf",
      contentType: "application/pdf",
    });

    const aiResponse = await axios.post(
      `${process.env.UTILS_SERVICE_URL}/resume/parse`,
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

    const parsed = aiResponse.data.data;

    if (!parsed || typeof parsed !== "object") {
      return res.status(500).json({
        success: false,
        message: "Invalid resume parsing response",
      });
    }

    // 4. Update profile and skills in one transaction
    await client.query("BEGIN");

    if (parsed.name || parsed.summary || parsed.linkedin) {
      await client.query(
        `INSERT INTO applicant_profiles
          (user_id, bio, linkedin_url)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id)
         DO UPDATE SET
           bio = COALESCE(
             EXCLUDED.bio,
             applicant_profiles.bio
           ),
           linkedin_url = COALESCE(
             EXCLUDED.linkedin_url,
             applicant_profiles.linkedin_url
           ),
           updated_at = CURRENT_TIMESTAMP`,
        [
          applicantId,
          parsed.summary?.trim() || null,
          parsed.linkedin?.trim() || null,
        ],
      );
    }

    if (parsed.name?.trim()) {
      await client.query(
        `UPDATE users
         SET name = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [parsed.name.trim(), applicantId],
      );
    }

    // 5. Save extracted skills without duplicates
    const skills = Array.isArray(parsed.skills) ? parsed.skills : [];

    for (const skill of skills) {
      if (typeof skill === "string" && skill.trim()) {
        await client.query(
          `INSERT INTO applicant_skills
             (applicant_id, skill_name)
           VALUES ($1, $2)
           ON CONFLICT (applicant_id, skill_name)
           DO NOTHING`,
          [applicantId, skill.trim()],
        );
      }
    }

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Profile autofilled successfully",
      data: {
        name: parsed.name || null,
        bio: parsed.summary || null,
        linkedin_url: parsed.linkedin || null,
        skills,
        education: parsed.education || [],
        experience: parsed.experience || [],
        projects: parsed.projects || [],
        certifications: parsed.certifications || [],
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error(
      "Profile autofill error:",
      error.response?.data || error.message,
    );

    return res.status(500).json({
      success: false,
      message: "Unable to autofill profile",
    });
  } finally {
    client.release();
  }
};

const getResume = async (req, res) => {
  try {
    const requesterId = req.user.id;
    const requesterRole = req.user.role;

    // Applicant can only access their own resume.
    let applicantId;

    if (requesterRole === "applicant") {
      applicantId = requesterId;
    } else if (requesterRole === "recruiter") {
      applicantId = Number(req.params.applicantId);

      if (!Number.isInteger(applicantId) || applicantId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid applicant ID",
        });
      }

      // Verify that this recruiter received an application
      // from this applicant.
      const access = await db.query(
        `SELECT 1
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.applicant_id = $1
           AND j.recruiter_id = $2
         LIMIT 1`,
        [applicantId, requesterId],
      );

      if (access.rowCount === 0) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this resume",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Get private Cloudinary asset details.
    const result = await db.query(
      `SELECT resume_public_id, resume_name
       FROM applicant_profiles
       WHERE user_id = $1`,
      [applicantId],
    );

    const resume = result.rows[0];

    if (!resume?.resume_public_id) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Generate a short-lived signed URL on the server.
    const signedUrl = cloudinary.utils.private_download_url(
      resume.resume_public_id,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 60,
      },
    );

    // Fetch the PDF server-side.
    const fileResponse = await axios.get(signedUrl, {
      responseType: "stream",
      timeout: 30000,
    });

    const safeName = (resume.resume_name || "resume.pdf").replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );

    const download = req.query.download === "true";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${download ? "attachment" : "inline"}; filename="${safeName}"`,
    );
    res.setHeader("Cache-Control", "private, no-store");

    fileResponse.data.on("error", (error) => {
      console.error("Resume stream error:", error.message);
      if (!res.headersSent) {
        res.status(502).end();
      } else {
        res.destroy(error);
      }
    });

    fileResponse.data.pipe(res);
  } catch (error) {
    console.error(
      "Resume delivery error:",
      error.response?.data || error.message,
    );

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve resume",
      });
    }
  }
};

module.exports = {
  uploadResume,
  deleteResume,
  parseExistingResume,
  autoFillProfile,
  getResume,
};
