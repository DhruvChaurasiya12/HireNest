const axios = require("axios");
const db = require("../config/db");

const getCareerRecommendations = async (req, res) => {
  try {
    const applicantId = req.user.id;
    const { interests = [] } = req.body;

    // Fetch applicant's saved skills
    const result = await db.query(
      `SELECT skill_name
       FROM applicant_skills
       WHERE applicant_id = $1`,
      [applicantId]
    );

    const skills = result.rows.map(
      (row) => row.skill_name
    );

    if (skills.length === 0 && interests.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add some skills or interests first",
      });
    }

    // Call Utils Service
    const response = await axios.post(
      `${process.env.UTILS_SERVICE_URL}/career/recommend`,
      {
        skills,
        interests,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-internal-secret": process.env.INTERNAL_SERVICE_SECRET,
        },
        timeout: 120000,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Career recommendations generated successfully",
      data: response.data.data,
    });
  } catch (error) {
    console.error(
      "Career recommendation error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to generate career recommendations",
    });
  }
};

module.exports = { getCareerRecommendations };