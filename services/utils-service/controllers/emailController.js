const sendEmail = require("../services/emailService");

const sendSystemEmail = async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    await sendEmail({ to, subject, html });

    return res.status(200).json({
      success: true,
      message: "Email sent successfully",
    });
  } catch (error) {
    console.error("Send email error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send email",
    });
  }
};

module.exports = { sendSystemEmail };