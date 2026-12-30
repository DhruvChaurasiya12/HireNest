const db = require("../config/db");

const createCompaniesTable = async () => {
  const query = `
        CREATE TABLE IF NOT EXISTS companies (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

            recruiter_id INTEGER NOT NULL,

            name VARCHAR(150) NOT NULL,
            description TEXT,
            website VARCHAR(500),
            logo VARCHAR(500),
            logo_public_id VARCHAR(255),

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (recruiter_id)
                REFERENCES users(id)
                ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_companies_recruiter
        ON companies(recruiter_id);
    `;

  await db.query(query);

  console.log("Companies table created or already exists");
};

module.exports = createCompaniesTable;
