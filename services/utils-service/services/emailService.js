const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (toOrOptions, subject, html) => {
  // Supports both positional arguments and an object.
  const {
    to,
    subject: emailSubject,
    html: emailHtml,
  } = typeof toOrOptions === "object"
    ? toOrOptions
    : { to: toOrOptions, subject, html };

  if (!to || !emailSubject || !emailHtml) {
    throw new Error("Email recipient, subject and content are required");
  }

  return transporter.sendMail({
    from: `"HireNest" <${process.env.EMAIL_USER}>`,
    to,
    subject: emailSubject,
    html: emailHtml,
  });
};

module.exports = sendEmail;
