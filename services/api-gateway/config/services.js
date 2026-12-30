module.exports = [
  {
    prefix: "/auth",
    target: process.env.AUTH_SERVICE_URL,
  },
  {
    prefix: "/users",
    target: process.env.USER_SERVICE_URL,
  },
  {
    prefix: "/jobs",
    target: process.env.JOB_SERVICE_URL,
  },
  {
    prefix: "/applications",
    target: process.env.JOB_SERVICE_URL,
  },
  {
    prefix: "/interviews",
    target: process.env.JOB_SERVICE_URL,
  },
  {
    prefix: "/payments",
    target: process.env.PAYMENT_SERVICE_URL,
  },
];