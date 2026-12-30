const db = require("../config/db");

const createApplicantProfilesTable = async () => {
  const query = `
        CREATE TABLE IF NOT EXISTS applicant_profiles (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

            user_id INTEGER NOT NULL UNIQUE,

            profile_image VARCHAR(500),
            bio TEXT,
            linkedin_url VARCHAR(500),
            profile_image_public_id VARCHAR(255),

            resume_url VARCHAR(500),
            resume_name VARCHAR(255),
            resume_public_id VARCHAR(255),

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE
        );
    `;

  await db.query(query);

  console.log("Applicant profiles table created or already exists");
};

module.exports = createApplicantProfilesTable;
