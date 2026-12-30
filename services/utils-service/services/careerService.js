const ai = require("../config/gemini");

const getCareerRecommendations = async (skills = [], interests = []) => {
  const prompt = `
    You are an experienced career advisor.

    Candidate skills:
    ${skills.length ? skills.join(", ") : "No saved skills provided"}

    Candidate interests:
    ${interests.length ? interests.join(", ") : "Not specified"}

    Recommend suitable career paths based on the candidate's skills and interests.

    Return ONLY valid JSON in this exact structure:

    {
      "recommendations": [
        {
          "career": "",
          "description": "",
          "required_skills": [],
          "skills_to_learn": [],
          "learning_roadmap": []
        }
      ]
    }

    Provide 3 relevant career recommendations.
    Make recommendations realistic based on existing skills and interests.
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  const result = JSON.parse(response.text);

  if (!Array.isArray(result.recommendations)) {
    throw new Error("Gemini returned an invalid recommendations format");
  }

  return result;
};

module.exports = { getCareerRecommendations };
