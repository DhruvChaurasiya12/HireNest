const {
  getCareerRecommendations,
} = require("../services/careerService");

const recommendCareers = async (req, res) => {
  try {
    const { skills, interests } = req.body;

    if (!Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one skill is required",
      });
    }

    const result = await getCareerRecommendations(
      skills,
      interests
    );

    return res.status(200).json({
      success: true,
      message: "Career recommendations generated",
      data: result,
    });
  } catch (error) {
    console.error("Career recommendation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate career recommendations",
    });
  }
};

module.exports = { recommendCareers };