const axios = require("axios");

const sendNotification = async ({ to, subject, html }) => {
  try {
    const response = await axios.post(
      `${process.env.UTILS_SERVICE_URL}/email/send`,
      {
        to,
        subject,
        html,
      },
      {
        headers: {
          "x-internal-secret":
            process.env.INTERNAL_SERVICE_SECRET,
        },
        timeout: 15000,
      }
    );

    return response.data;
  } catch (error) {
    // Email failure should not undo a successful job operation.
    console.error(
      "Email notification failed:",
      error.response?.data || error.message
    );

    return null;
  }
};

module.exports = sendNotification;