const db = require("../config/db");

const createApplicationsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      job_id INTEGER NOT NULL
        REFERENCES jobs(id) ON DELETE CASCADE,

      applicant_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

      cover_letter TEXT,

      resume_public_id TEXT,

      status VARCHAR(30) DEFAULT 'applied'
        CHECK (status IN (
          'applied',
          'shortlisted',
          'rejected',
          'interview_invited',
          'selected'
        )),

      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      UNIQUE(job_id, applicant_id)
    )
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_applications_job
    ON applications(job_id)
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_applications_applicant
    ON applications(applicant_id)
  `);

  console.log("Applications table created or already exists");
};

module.exports = createApplicationsTable;
