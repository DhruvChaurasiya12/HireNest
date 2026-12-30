const db = require("../config/db");

// Add a skill
const addSkill = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { skill_name } = req.body;

    if (!skill_name || !skill_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Skill name is required",
      });
    }

    const skill = skill_name.trim();

    const result = await db.query(
      `INSERT INTO applicant_skills (applicant_id, skill_name)
       VALUES ($1, $2)
       ON CONFLICT (applicant_id, skill_name) DO NOTHING
       RETURNING *`,
      [applicantId, skill]
    );

    if (result.rowCount === 0) {
      return res.status(409).json({
        success: false,
        message: "Skill already exists",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Skill added successfully",
      skill: result.rows[0],
    });
  } catch (error) {
    console.error("Add skill error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add skill",
    });
  }
};

// Get all applicant skills
const getSkills = async (req, res) => {
  try {
    const applicantId = req.user.id;

    const result = await db.query(
      `SELECT id, skill_name, created_at
       FROM applicant_skills
       WHERE applicant_id = $1
       ORDER BY created_at DESC`,
      [applicantId]
    );

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      skills: result.rows,
    });
  } catch (error) {
    console.error("Get skills error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
};

// Delete a skill
const deleteSkill = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { skillId } = req.params;

    const result = await db.query(
      `DELETE FROM applicant_skills
       WHERE id = $1 AND applicant_id = $2
       RETURNING id`,
      [skillId, applicantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    console.error("Delete skill error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete skill",
    });
  }
};

module.exports = {
  addSkill,
  getSkills,
  deleteSkill,
};