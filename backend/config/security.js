// Disposable/temporary email domains to block
const disposableEmailDomains = [
  'guerrillamail.com',
  'guerrillamailblock.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  'mailinator.com',
  'throwaway.email',
  'getnada.com',
  'trashmail.com',
  'fakeinbox.com',
  'maildrop.cc',
  'yopmail.com',
  'sharklasers.com',
  'grr.la',
  'guerrillamail.net',
  'spam4.me',
  'tmpeml.info',
  'emailondeck.com',
  'throwawaymail.com',
  'dispostable.com',
  'mintemail.com',
  'mytemp.email',
];

// Password validation regex
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Security constants
const SECURITY_CONFIG = {
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
  maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
  lockoutTimeMinutes: parseInt(process.env.LOCKOUT_TIME_MINUTES) || 15,
  otpExpireMinutes: parseInt(process.env.OTP_EXPIRE_MINUTES) || 10,
  otpLength: parseInt(process.env.OTP_LENGTH) || 6,
  maxOtpAttempts: 3,
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  jwtCookieExpire: parseInt(process.env.JWT_COOKIE_EXPIRE) || 7,
};

// File upload configuration
const FILE_UPLOAD_CONFIG = {
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  allowedMimeTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/jpg,application/pdf').split(','),
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
};

// Rate limiting configuration
const RATE_LIMIT_CONFIG = {
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  auth: {
    login: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 per 15 min
    signup: { windowMs: 60 * 60 * 1000, max: 3 }, // 3 per hour
    otp: { windowMs: 5 * 60 * 1000, max: 3 }, // 3 per 5 min
  },
  ai: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 20, // 20 requests per minute
  },
};

module.exports = {
  disposableEmailDomains,
  passwordRegex,
  emailRegex,
  SECURITY_CONFIG,
  FILE_UPLOAD_CONFIG,
  RATE_LIMIT_CONFIG,
};
