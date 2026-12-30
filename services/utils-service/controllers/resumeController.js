const { parseResume } = require("../services/resumeService");

const parseResumeController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume",
      });
    }

    const parsedData = await parseResume(req.file);

    return res.status(200).json({
      success: true,
      message: "Resume parsed successfully",
      data: parsedData,
    });
  } catch (error) {
    console.error("Resume parsing error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to parse resume",
    });
  }
};

module.exports = { parseResumeController };