const createJobsTable = require("./jobs");
const createApplicationsTable = require("./applications");
const createInterviewsTable = require("./interviews");

const createTables = async () => {
  await createJobsTable();
  await createApplicationsTable();
  await createInterviewsTable();

  console.log("Job Service database initialized successfully");
};

module.exports = createTables;