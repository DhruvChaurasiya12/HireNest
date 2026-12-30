const db = require("../config/db");

const createApplicantSkillsTable = async () => {
  const query = `
        CREATE TABLE IF NOT EXISTS applicant_skills (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

            applicant_id INTEGER NOT NULL,
            skill_name VARCHAR(100) NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (applicant_id)
                REFERENCES users(id)
                ON DELETE CASCADE,

            UNIQUE (applicant_id, skill_name)
        );
    `;

  await db.query(query);

  console.log("Applicant skills table created or already exists");
};

module.exports = createApplicantSkillsTable;
