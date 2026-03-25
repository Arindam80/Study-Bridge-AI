const jwt = require('jsonwebtoken');
const { SECURITY_CONFIG } = require('../config/security');

// Generate JWT token
exports.generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: SECURITY_CONFIG.jwtExpire,
  });
};

// Verify JWT token
exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Send token response with cookie
exports.sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  // Generate token
  const token = user.generateAuthToken();

  // Cookie options
  const cookieOptions = {
    expires: new Date(Date.now() + SECURITY_CONFIG.jwtCookieExpire * 24 * 60 * 60 * 1000),
    httpOnly: true, // Prevent XSS attacks
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // CSRF protection
  };

  // Remove sensitive data
  const userResponse = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };

  res.status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token,
      user: userResponse,
    });
};

// Clear token cookie (logout)
exports.clearTokenCookie = (res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000), // Expire in 10 seconds
    httpOnly: true,
  });
};

module.exports = exports;
