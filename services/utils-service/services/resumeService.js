const ai = require("../config/gemini");

const parseResume = async (file) => {
  const base64Data = file.buffer.toString("base64");

  const prompt = `
    Analyze this resume and extract the candidate's information.

    Return ONLY valid JSON in this structure:

    {
      "name": "",
      "email": "",
      "phone": "",
      "location": "",
      "linkedin": "",
      "github": "",
      "summary": "",
      "education": [
        {
          "degree": "",
          "institution": "",
          "start_year": "",
          "end_year": "",
          "cgpa": ""
        }
      ],
      "experience": [
        {
          "company": "",
          "role": "",
          "duration": "",
          "description": ""
        }
      ],
      "projects": [
        {
          "name": "",
          "description": "",
          "technologies": []
        }
      ],
      "skills": [],
      "certifications": []
    }

    Rules:
    - Extract only information present in the resume.
    - Do not invent missing information.
    - Use empty strings or empty arrays for missing values.
    - Keep the response valid JSON.
  `;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: [
      {
        inlineData: {
          mimeType: "application/pdf",
          data: base64Data,
        },
      },
      {
        text: prompt,
      },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return JSON.parse(text);
};

module.exports = { parseResume };