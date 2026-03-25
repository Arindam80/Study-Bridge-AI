const crypto = require('crypto');
const { SECURITY_CONFIG } = require('../config/security');

// Generate numeric OTP
exports.generateOTP = (length = SECURITY_CONFIG.otpLength) => {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
};

// Generate alphanumeric OTP
exports.generateAlphanumericOTP = (length = 8) => {
  return crypto.randomBytes(length).toString('hex').slice(0, length).toUpperCase();
};

// Validate OTP format
exports.validateOTPFormat = (otp) => {
  const otpRegex = new RegExp(`^\\d{${SECURITY_CONFIG.otpLength}}$`);
  return otpRegex.test(otp);
};

module.exports = exports;
