const db = require("../config/db");

const createPaymentsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      subscription_id INTEGER UNIQUE NOT NULL
        REFERENCES subscriptions(id) ON DELETE CASCADE,

      razorpay_order_id VARCHAR(100) NOT NULL,
      razorpay_payment_id VARCHAR(100) UNIQUE NOT NULL,
      razorpay_signature VARCHAR(255) NOT NULL,

      amount INTEGER NOT NULL,
      currency VARCHAR(10) DEFAULT 'INR',

      status VARCHAR(20) NOT NULL DEFAULT 'captured'
        CHECK (status IN ('captured', 'refunded')),

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_payments_order
    ON payments(razorpay_order_id);
  `;

  await db.query(query);
  console.log("Payments table ready");
};

module.exports = createPaymentsTable;