const crypto = require("crypto");
const db = require("../config/db");
const razorpay = require("../services/razorpayService");
const publishEvent = require("../utils/publishEvent");

const createOrder = async (req, res) => {
  try {
    const applicantId = req.user.id;

    const amount = Number(process.env.PRO_PLAN_AMOUNT);
    const durationDays = Number(process.env.PRO_PLAN_DURATION_DAYS);

    if (
      !Number.isInteger(amount) ||
      amount <= 0 ||
      !Number.isInteger(durationDays) ||
      durationDays <= 0
    ) {
      return res.status(500).json({
        success: false,
        message: "Invalid Pro plan configuration",
      });
    }

    // Check whether applicant already has an active Pro plan
    const activeSubscription = await db.query(
      `SELECT id, expires_at
       FROM subscriptions
       WHERE applicant_id = $1
         AND status = 'active'
         AND expires_at > CURRENT_TIMESTAMP
       ORDER BY expires_at DESC
       LIMIT 1`,
      [applicantId],
    );

    if (activeSubscription.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "You already have an active Pro membership",
        expires_at: activeSubscription.rows[0].expires_at,
      });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `pro_${applicantId}_${Date.now()}`,
      notes: {
        applicant_id: String(applicantId),
        plan: "pro",
      },
    });

    // Save pending subscription
    const result = await db.query(
      `INSERT INTO subscriptions
        (applicant_id, razorpay_order_id, status)
       VALUES ($1, $2, 'pending')
       RETURNING id`,
      [applicantId, order.id],
    );

    return res.status(201).json({
      success: true,
      message: "Payment order created",
      data: {
        subscription_id: result.rows[0].id,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: process.env.RAZORPAY_KEY_ID,
        duration_days: durationDays,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

const verifyPayment = async (req, res) => {
  const client = await db.connect();

  try {
    const applicantId = req.user.id;

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment details are incomplete",
      });
    }

    // Verify that this order belongs to the logged-in applicant
    const subscriptionResult = await client.query(
      `SELECT *
       FROM subscriptions
       WHERE razorpay_order_id = $1
         AND applicant_id = $2`,
      [razorpay_order_id, applicantId],
    );

    if (subscriptionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    const subscription = subscriptionResult.rows[0];

    // Idempotency check
    if (subscription.status === "active") {
      return res.status(200).json({
        success: true,
        message: "Pro membership is already activated",
        expires_at: subscription.expires_at,
      });
    }

    if (subscription.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This payment order is no longer pending",
      });
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature);
    const generated = Buffer.from(generatedSignature);

    if (
      received.length !== generated.length ||
      !crypto.timingSafeEqual(received, generated)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Verify payment details directly with Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Number(process.env.PRO_PLAN_AMOUNT) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not successfully captured",
      });
    }

    // Activate membership and save payment atomically
    await client.query("BEGIN");

    const lockedSubscription = await client.query(
      `SELECT *
       FROM subscriptions
       WHERE id = $1
         AND applicant_id = $2
       FOR UPDATE`,
      [subscription.id, applicantId],
    );

    if (
      lockedSubscription.rows.length === 0 ||
      lockedSubscription.rows[0].status !== "pending"
    ) {
      throw new Error("Subscription is no longer pending");
    }

    const durationDays = Number(process.env.PRO_PLAN_DURATION_DAYS);

    const activated = await client.query(
      `UPDATE subscriptions
       SET status = 'active',
           starts_at = CURRENT_TIMESTAMP,
           expires_at = CURRENT_TIMESTAMP
             + ($2 * INTERVAL '1 day'),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING expires_at`,
      [subscription.id, durationDays],
    );

    await client.query(
      `INSERT INTO payments (
         subscription_id,
         razorpay_order_id,
         razorpay_payment_id,
         razorpay_signature,
         amount,
         currency,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'captured')`,
      [
        subscription.id,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment.amount,
        payment.currency,
      ],
    );

    await client.query("COMMIT");

    // Publish payment success event
    try {
      const applicantResult = await db.query(
        `SELECT
        u.name,
        u.email,
        s.expires_at
     FROM subscriptions s
     JOIN users u ON u.id = s.applicant_id
     WHERE s.id = $1`,
        [subscription.id],
      );

      if (applicantResult.rows.length) {
        const applicant = applicantResult.rows[0];

        await publishEvent("payment.successful", {
          subscriptionId: subscription.id,
          paymentId: razorpay_payment_id,
          email: applicant.email,
          name: applicant.name,
          amount: payment.amount,
          expiresAt: new Date(applicant.expires_at).toLocaleDateString("en-IN"),
        });
      }
    } catch (eventError) {
      console.error("Payment success event publishing failed:", eventError);
    }

    return res.status(200).json({
      success: true,
      message: "Pro membership activated successfully",
      data: {
        status: "active",
        expires_at: activated.rows[0].expires_at,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment",
    });
  } finally {
    client.release();
  }
};

const getMySubscription = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT
          id,
          plan,
          status,
          starts_at,
          expires_at,
          CASE
            WHEN status = 'active'
             AND expires_at > CURRENT_TIMESTAMP
            THEN TRUE
            ELSE FALSE
          END AS is_pro
       FROM subscriptions
       WHERE applicant_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.user.id],
    );

    return res.status(200).json({
      success: true,
      data: result.rows[0] || {
        is_pro: false,
        status: "not_subscribed",
      },
    });
  } catch (error) {
    console.error("Subscription status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscription status",
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMySubscription,
};
