const db = require("../config/db");

const createEmailVerificationsTable = async () => {
  const query = `
        CREATE TABLE IF NOT EXISTS email_verifications (
            id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

            user_id INTEGER NOT NULL,
            token VARCHAR(255) NOT NULL UNIQUE,

            expires_at TIMESTAMP NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id)
                ON DELETE CASCADE
        );
    `;

  await db.query(query);
  console.log("Email verifications table created or already exists");
};

module.exports = createEmailVerificationsTable;
