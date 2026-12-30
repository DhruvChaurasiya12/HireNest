const db = require("../config/db");

const createInterviewsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS interviews (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      application_id INTEGER NOT NULL UNIQUE
        REFERENCES applications(id) ON DELETE CASCADE,

      invited_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      preferred_at TIMESTAMPTZ,
      scheduled_at TIMESTAMPTZ,

      message TEXT,

      status VARCHAR(20) DEFAULT 'invited'
        CHECK (status IN (
          'invited',
          'scheduled',
          'completed',
          'cancelled'
        )),

      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("Interviews table created or already exists");
};

module.exports = createInterviewsTable;
