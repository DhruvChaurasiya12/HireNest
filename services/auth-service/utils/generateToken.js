const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "15m"
        }
    );
};

module.exports = {
    generateVerificationToken,
    generateToken
};