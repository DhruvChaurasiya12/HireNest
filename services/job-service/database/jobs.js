const db = require("../config/db");

const createJobsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      recruiter_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

      company_id INTEGER NOT NULL
REFERENCES companies(id) ON DELETE CASCADE,

      title VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      requirements TEXT,
      responsibilities TEXT,

      location VARCHAR(150),
      job_type VARCHAR(50) NOT NULL
        CHECK (job_type IN (
          'Full-time',
          'Part-time',
          'Internship',
          'Contract'
        )),

      work_mode VARCHAR(30)
        CHECK (work_mode IN ('Remote', 'On-site', 'Hybrid')),

      salary_min NUMERIC(12,2),
      salary_max NUMERIC(12,2),
      stipend NUMERIC(12,2),
      currency VARCHAR(10) DEFAULT 'INR',

      experience_min NUMERIC(4,1) DEFAULT 0,
      experience_max NUMERIC(4,1),

      openings INTEGER DEFAULT 1 CHECK (openings > 0),

      application_deadline DATE,

      status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      CHECK (salary_min IS NULL OR salary_min >= 0),
      CHECK (salary_max IS NULL OR salary_max >= 0),
      CHECK (stipend IS NULL OR stipend >= 0),
      CHECK (
        salary_min IS NULL OR salary_max IS NULL
        OR salary_max >= salary_min
      ),
      CHECK (
        experience_min IS NULL OR experience_min >= 0
      ),
      CHECK (
        experience_max IS NULL OR experience_max >= experience_min
      )
    )
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_jobs_recruiter
    ON jobs(recruiter_id)
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_jobs_company
    ON jobs(company_id)
  `);

  await db.query(`
    CREATE INDEX IF NOT EXISTS idx_jobs_status
    ON jobs(status)
  `);

  console.log("Jobs table created or already exists");
};

module.exports = createJobsTable;