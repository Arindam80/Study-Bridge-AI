const { body, param, validationResult } = require('express-validator');
const { passwordRegex, emailRegex, disposableEmailDomains } = require('../config/security');

// Validation error handler
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  
  next();
};

// Check for disposable email
const isDisposableEmail = (email) => {
  const domain = email.split('@')[1]?.toLowerCase();
  return disposableEmailDomains.includes(domain);
};

// Signup validation
exports.validateSignup = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
    .custom((value) => {
      if (isDisposableEmail(value)) {
        throw new Error('Disposable email addresses are not allowed');
      }
      return true;
    }),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(passwordRegex).withMessage(
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  
  exports.handleValidationErrors,
];

// Login validation
exports.validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
  
  exports.handleValidationErrors,
];

// OTP validation
exports.validateOTP = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('otp')
    .notEmpty().withMessage('OTP is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    .isNumeric().withMessage('OTP must contain only numbers'),
  
  exports.handleValidationErrors,
];

// Email validation
exports.validateEmail = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  exports.handleValidationErrors,
];

// AI request validation
exports.validateAIRequest = [
  body('text')
    .optional()
    .trim()
    .isLength({ min: 1, max: 5000 }).withMessage('Text must be between 1 and 5000 characters'),
  
  body('language')
    .optional()
    .isIn(['en', 'hi', 'bn']).withMessage('Language must be en, hi, or bn'),
  
  body('actionType')
    .optional()
    .isIn(['explain', 'translate', 'generate-answer', 'doubt']).withMessage('Invalid action type'),
  
  exports.handleValidationErrors,
];

// Chat ID validation
exports.validateChatId = [
  param('chatId')
    .notEmpty().withMessage('Chat ID is required')
    .isMongoId().withMessage('Invalid chat ID format'),
  
  exports.handleValidationErrors,
];

// Sanitize input to prevent XSS
exports.sanitizeInput = (req, res, next) => {
  // Additional sanitization is handled by express-mongo-sanitize
  // and helmet middleware
  next();
};

module.exports = exports;
