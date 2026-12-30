const { analyzeResume, analyzeResumePdf } = require("../services/atsService");

const getATSAnalysis = async (req, res) => {
  try {
    const { resume_text, job_description } = req.body;

    if (!resume_text || !job_description) {
      return res.status(400).json({
        success: false,
        message: "Resume text and job description are required",
      });
    }

    const analysis = await analyzeResume(resume_text, job_description);

    return res.status(200).json({
      success: true,
      message: "Resume analysis completed",
      analysis,
    });
  } catch (error) {
    console.error("ATS analysis error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to analyze resume",
    });
  }
};

const analyzePdf = async (req, res) => {
  try {
    const { job_description } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume PDF is required",
      });
    }

    if (!job_description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Job description is required",
      });
    }

    const result = await analyzeResumePdf(req.file, job_description);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("ATS PDF analysis error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to analyze resume",
    });
  }
};

module.exports = { getATSAnalysis, analyzePdf };
