const rateLimit = require('express-rate-limit');
const { RATE_LIMIT_CONFIG } = require('../config/security');

// Global rate limiter
exports.globalRateLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.windowMs,
  max: RATE_LIMIT_CONFIG.maxRequests,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later',
    });
  },
});

// Login rate limiter
exports.loginLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.auth.login.windowMs,
  max: RATE_LIMIT_CONFIG.auth.login.max,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes',
  },
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many login attempts. Please try again after 15 minutes',
    });
  },
});

// Signup rate limiter
exports.signupLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.auth.signup.windowMs,
  max: RATE_LIMIT_CONFIG.auth.signup.max,
  message: {
    success: false,
    message: 'Too many signup attempts. Please try again after 1 hour',
  },
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many signup attempts. Please try again after 1 hour',
    });
  },
});

// OTP rate limiter
exports.otpLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.auth.otp.windowMs,
  max: RATE_LIMIT_CONFIG.auth.otp.max,
  message: {
    success: false,
    message: 'Too many OTP requests. Please try again after 5 minutes',
  },
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many OTP requests. Please try again after 5 minutes',
    });
  },
});

// AI request rate limiter
exports.aiRateLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.ai.windowMs,
  max: RATE_LIMIT_CONFIG.ai.max,
  keyGenerator: (req) => {
    // Rate limit per user
    return req.user ? req.user._id.toString() : req.ip;
  },
  message: {
    success: false,
    message: 'Too many AI requests. Please slow down',
  },
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'You have exceeded the AI request limit. Please try again in a minute',
    });
  },
});

module.exports = exports;
