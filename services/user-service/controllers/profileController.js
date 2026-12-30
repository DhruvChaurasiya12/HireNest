const db = require("../config/db");

// Get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const { id, role } = req.user;

    const table =
      role === "applicant" ? "applicant_profiles" : "recruiter_profiles";

    const result = await db.query(
      `SELECT
          u.id,
          u.name,
          u.email,
          u.role,
          p.profile_image,
          p.bio,
          ${
            role === "applicant"
              ? `p.linkedin_url,
                 p.resume_name,
                 (p.resume_public_id IS NOT NULL) AS has_resume`
              : `NULL AS linkedin_url,
                 NULL AS resume_name,
                 FALSE AS has_resume`
          }
       FROM users u
       LEFT JOIN ${table} p ON u.id = p.user_id
       WHERE u.id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile: result.rows[0],
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// user-service/controllers/profileController.js

const updateProfile = async (req, res) => {
  const client = await db.connect();
  let transactionStarted = false;

  try {
    const { id, role } = req.user;
    const { name, bio, linkedin_url } = req.body;

    const table =
      role === "applicant"
        ? "applicant_profiles"
        : role === "recruiter"
          ? "recruiter_profiles"
          : null;

    if (!table) {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    if (name !== undefined) {
      await client.query(
        `UPDATE users
         SET name = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [name.trim(), id],
      );
    }

    if (role === "applicant") {
      await client.query(
        `INSERT INTO applicant_profiles (user_id, bio, linkedin_url)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id)
         DO UPDATE SET
           bio = COALESCE($2, applicant_profiles.bio),
           linkedin_url = COALESCE($3, applicant_profiles.linkedin_url),
           updated_at = CURRENT_TIMESTAMP`,
        [id, bio ?? null, linkedin_url ?? null],
      );
    } else {
      await client.query(
        `INSERT INTO recruiter_profiles (user_id, bio)
         VALUES ($1, $2)
         ON CONFLICT (user_id)
         DO UPDATE SET
           bio = COALESCE($2, recruiter_profiles.bio),
           updated_at = CURRENT_TIMESTAMP`,
        [id, bio ?? null],
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  } finally {
    client.release();
  }
};

module.exports = { getProfile, updateProfile };
