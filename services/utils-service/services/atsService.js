const ai = require("../config/gemini");

const analyzeResume = async (resumeText, jobDescription) => {
  const prompt = `
    You are an expert resume reviewer.

    Analyze the following resume against the job description.

    RESUME:
    ${resumeText}

    JOB DESCRIPTION:
    ${jobDescription}

    Return ONLY valid JSON in this structure:

    {
      "ats_score": 0,
      "matched_skills": [],
      "missing_skills": [],
      "strengths": [],
      "weaknesses": [],
      "suggestions": [],
      "summary": ""
    }

    Rules:
    - Score must be between 0 and 100.
    - Evaluate skills, experience, projects and relevance.
    - Do not invent qualifications.
    - Give actionable suggestions.
    - Do not guarantee that an employer's ATS will assign this score.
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

  return JSON.parse(response.text);
};

const analyzeResumePdf = async (file, jobDescription) => {
  const base64Pdf = file.buffer.toString("base64");

  const prompt = `
You are an expert resume evaluator.

Analyze the attached resume against the following job description.

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON in this exact structure:

{
  "ats_score": 0,
  "matched_skills": [],
  "missing_skills": [],
  "strengths": [],
  "weaknesses": [],
  "suggestions": [],
  "summary": ""
}

Rules:
- ats_score must be between 0 and 100.
- Evaluate skills, experience, education and relevance.
- Do not invent information absent from the resume.
- Keep suggestions specific and actionable.
`;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: [
      {
        inlineData: {
          mimeType: "application/pdf",
          data: base64Pdf,
        },
      },
      { text: prompt },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text);
};

module.exports = {
  analyzeResume,
  analyzeResumePdf,
};
