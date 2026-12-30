const db = require("../config/db");
const cloudinary = require("../config/cloudinary");
const axios = require("axios");
const FormData = require("form-data");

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

const uploadResumeToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "HireNest/resumes",
        resource_type: "raw",
        use_filename: true,
        unique_filename: true,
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

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume",
      });
    }

    const userId = req.user.id;

    // Upload new resume
    uploadedResume = await uploadResumeToCloudinary(req.file);

    const client = await db.connect();
    let oldPublicId;

    try {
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
        `INSERT INTO applicant_profiles
          (user_id, resume_url, resume_name, resume_public_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id)
         DO UPDATE SET
           resume_url = EXCLUDED.resume_url,
           resume_name = EXCLUDED.resume_name,
           resume_public_id = EXCLUDED.resume_public_id,
           updated_at = CURRENT_TIMESTAMP`,
        [
          userId,
          uploadedResume.secure_url,
          req.file.originalname,
          uploadedResume.public_id,
        ],
      );

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    // Delete old resume after successful database update
    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: "raw",
        });
      } catch (error) {
        console.error("Old resume deletion failed:", error);
      }
    }

    // Parse resume using AI after successful upload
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
        url: uploadedResume.secure_url,
      },

      parsing: {
        success: !!parsedResume,
        error: parsingError,
        data: parsedResume,
      },
    });
  } catch (error) {
    // Remove newly uploaded file if database update fails
    if (uploadedResume?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedResume.public_id, {
          resource_type: "raw",
        });
      } catch (deleteError) {
        console.error("Resume cleanup failed:", deleteError);
      }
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
       SET resume_url = NULL,
           resume_name = NULL,
           resume_public_id = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1`,
      [userId],
    );

    await client.query("COMMIT");

    if (oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: "raw",
        });
      } catch (error) {
        console.error("Cloudinary resume deletion failed:", error);
      }
    }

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
      `SELECT resume_url, resume_name
       FROM applicant_profiles
       WHERE user_id = $1`,
      [userId],
    );

    if (!result.rows[0]?.resume_url) {
      return res.status(404).json({
        success: false,
        message: "No resume found. Please upload a resume first.",
      });
    }

    const axios = require("axios");

    // Download the applicant's own stored resume.
    const fileResponse = await axios.get(result.rows[0].resume_url, {
      responseType: "arraybuffer",
      timeout: 30000,
    });

    const FormData = require("form-data");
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
      `SELECT resume_url, resume_name
       FROM applicant_profiles
       WHERE user_id = $1`,
      [applicantId]
    );

    if (
      resumeResult.rows.length === 0 ||
      !resumeResult.rows[0].resume_url
    ) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume first",
      });
    }

    const resume = resumeResult.rows[0];

    // 2. Download PDF from Cloudinary
    const fileResponse = await axios.get(resume.resume_url, {
      responseType: "arraybuffer",
      timeout: 30000,
    });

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
          "x-internal-secret":
            process.env.INTERNAL_SERVICE_SECRET,
        },
        maxBodyLength: Infinity,
        timeout: 120000,
      }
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
        ]
      );
    }

    if (parsed.name?.trim()) {
      await client.query(
        `UPDATE users
         SET name = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [parsed.name.trim(), applicantId]
      );
    }

    // 5. Save extracted skills without duplicates
    const skills = Array.isArray(parsed.skills)
      ? parsed.skills
      : [];

    for (const skill of skills) {
      if (typeof skill === "string" && skill.trim()) {
        await client.query(
          `INSERT INTO applicant_skills
             (applicant_id, skill_name)
           VALUES ($1, $2)
           ON CONFLICT (applicant_id, skill_name)
           DO NOTHING`,
          [applicantId, skill.trim()]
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
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to autofill profile",
    });
  } finally {
    client.release();
  }
};

module.exports = {
  uploadResume,
  deleteResume,
  parseExistingResume,
  autoFillProfile,
};