const express = require("express");
const rateLimit = require("express-rate-limit");
const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/auth.controller");

const router = express.Router();

// 15 minutes mein max 5 attempts (Rate Limiter)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many login attempts. Your IP is locked for 15 minutes.",
  },
});

router.post("/register", registerUser);
router.post("/login", loginLimiter, loginUser); // 👈 Limiter lagaya
router.post("/logout", logoutUser);

module.exports = router;
