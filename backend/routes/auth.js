const express = require('express');
const router = express.Router();
const {
  signup,
  verifyOTP,
  resendOTP,
  login,
  logout,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { 
  loginLimiter, 
  signupLimiter, 
  otpLimiter 
} = require('../middleware/rateLimiter');
const {
  validateSignup,
  validateLogin,
  validateOTP,
  validateEmail,
} = require('../middleware/validator');

// Public routes
router.post('/signup', signupLimiter, validateSignup, signup);
router.post('/verify-otp', otpLimiter, validateOTP, verifyOTP);
router.post('/resend-otp', otpLimiter, validateEmail, resendOTP);
router.post('/login', loginLimiter, validateLogin, login);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
