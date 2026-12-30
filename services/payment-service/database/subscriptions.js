const db = require("../config/db");

const createSubscriptionsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      applicant_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

      plan VARCHAR(30) NOT NULL DEFAULT 'pro',

      razorpay_order_id VARCHAR(100) UNIQUE NOT NULL,

      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'active', 'expired', 'failed')),

      starts_at TIMESTAMP,
      expires_at TIMESTAMP,

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_subscriptions_applicant
    ON subscriptions(applicant_id);

    CREATE INDEX IF NOT EXISTS idx_subscriptions_status_expiry
    ON subscriptions(status, expires_at);
  `;

  await db.query(query);
  console.log("Subscriptions table ready");
};

module.exports = createSubscriptionsTable;