const db = require("../config/db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const {
  generateToken,
  generateVerificationToken,
} = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["applicant", "recruiter"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // Check existing user
    const existingUser = await db.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase().trim()],
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const token = generateVerificationToken();
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Insert user
    const userResult = await db.query(
      `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role`,
      [name.trim(), email.toLowerCase().trim(), hashedPassword, role],
    );

    const user = userResult.rows[0];

    // Save verification token
    await db.query(
      `INSERT INTO email_verifications
             (user_id, token, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '24 hours')`,
      [user.id, hashedToken],
    );

    // Send verification email
    const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    await sendEmail(
      user.email,
      "Verify your HireNest account",
      `
                <h2>Welcome to HireNest!</h2>
                <p>Hello ${user.name},</p>
                <p>Please verify your email address:</p>
                <a href="${verificationLink}">Verify Email</a>
                <p>This link expires in 24 hours.</p>
            `,
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const verifyEmail = async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Verification token is required",
    });
  }

  try {
    // Hash the received token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find valid token
    const result = await db.query(
      `SELECT user_id FROM email_verifications
             WHERE token = $1 AND expires_at > NOW()`,
      [hashedToken],
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification link",
      });
    }

    const userId = result.rows[0].user_id;

    // Update user verification status and consume token atomically
    const client = await db.connect();

    try {
      await client.query("BEGIN");

      const verification = await client.query(
        `DELETE FROM email_verifications
                 WHERE token = $1 AND expires_at > NOW()
                 RETURNING user_id`,
        [hashedToken],
      );

      if (verification.rows.length === 0) {
        throw new Error("Verification token already used or expired");
      }

      await client.query(
        `UPDATE users
                 SET is_verified = TRUE
                 WHERE id = $1`,
        [verification.rows[0].user_id],
      );

      await client.query("COMMIT");

      return res.status(200).json({
        success: true,
        message: "Email verified successfully. You can now log in.",
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Email verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Email verification failed",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user
    const result = await db.query(`SELECT * FROM users WHERE email = $1`, [
      email.toLowerCase().trim(),
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check email verification
    if (!user.is_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first",
      });
    }

    // Check account status
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // Generate JWT
    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // Find user
    const result = await db.query(
      "SELECT id, email FROM users WHERE email = $1",
      [email.toLowerCase().trim()],
    );

    // Return the same response whether the email exists or not
    if (result.rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: "If the account exists, a password reset link will be sent.",
      });
    }

    const user = result.rows[0];

    // Generate secure reset token
    const token = generateVerificationToken();

    // Hash token before storing
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Replace any previous reset token
    await db.query("DELETE FROM password_resets WHERE user_id = $1", [user.id]);

    await db.query(
      `INSERT INTO password_resets (user_id, token, expires_at)
             VALUES ($1, $2, NOW() + INTERVAL '15 minutes')`,
      [user.id, hashedToken],
    );

    // Create reset link
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    // Send email
    await sendEmail(
      user.email,
      "Reset your HireNest password",
      `
                <h2>Password Reset Request</h2>
                <p>We received a request to reset your password.</p>
                <p>Click the link below to reset it:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            `,
    );

    return res.status(200).json({
      success: true,
      message: "If the account exists, a password reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request",
    });
  }
};

const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    // Validate input
    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Token and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // Hash received token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const client = await db.connect();

    try {
      await client.query("BEGIN");

      // Validate and consume token
      const result = await client.query(
        `DELETE FROM password_resets
                 WHERE token = $1 AND expires_at > NOW()
                 RETURNING user_id`,
        [hashedToken],
      );

      if (result.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          success: false,
          message: "Invalid or expired password reset link",
        });
      }

      const userId = result.rows[0].user_id;

      // Update password
      await client.query(
        `UPDATE users
                 SET password = $1, updated_at = NOW()
                 WHERE id = $2`,
        [hashedPassword, userId],
      );

      // Remove any other outstanding reset tokens
      await client.query("DELETE FROM password_resets WHERE user_id = $1", [
        userId,
      ]);

      await client.query("COMMIT");

      return res.status(200).json({
        success: true,
        message: "Password updated successfully. Please log in.",
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};

module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
};
