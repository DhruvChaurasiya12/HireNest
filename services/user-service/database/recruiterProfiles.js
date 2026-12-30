const db = require("../config/db");

const createRecruiterProfilesTable = async () => {
  const query = `
        CREATE TABLE IF NOT EXISTS recruiter_profiles (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

            user_id INTEGER NOT NULL UNIQUE,

            profile_image VARCHAR(500),
            bio TEXT,
            profile_image_public_id VARCHAR(255),

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE
        );
    `;

  await db.query(query);

  console.log("Recruiter profiles table created or already exists");
};

module.exports = createRecruiterProfilesTable;
