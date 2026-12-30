const db = require("../config/db");

const createPasswordResetsTable = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS password_resets (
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
    console.log("Password resets table created or already exists");
};

module.exports = createPasswordResetsTable;