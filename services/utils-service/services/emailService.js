const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!to || !subject || !html) {
    throw new Error("Email recipient, subject and content are required");
  }

  const result = await transporter.sendMail({
    from: `"HireNest" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });

  return result;
};

module.exports = sendEmail;
