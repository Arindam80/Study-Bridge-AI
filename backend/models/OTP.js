const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { SECURITY_CONFIG } = require('../config/security');

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  otpHash: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 }, // TTL index - auto-delete when expires
  },
  verified: {
    type: Boolean,
    default: false,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for email lookups
otpSchema.index({ email: 1, verified: 1 });

// Hash OTP before saving
otpSchema.pre('save', async function(next) {
  if (!this.isModified('otpHash')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.otpHash = await bcrypt.hash(this.otpHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare OTP method
otpSchema.methods.compareOTP = async function(candidateOTP) {
  return await bcrypt.compare(candidateOTP, this.otpHash);
};

// Increment verification attempts
otpSchema.methods.incAttempts = async function() {
  this.attempts += 1;
  await this.save();
  
  if (this.attempts >= SECURITY_CONFIG.maxOtpAttempts) {
    throw new Error('Maximum OTP attempts exceeded. Please request a new OTP');
  }
};

// Mark as verified
otpSchema.methods.markVerified = async function() {
  this.verified = true;
  await this.save();
};

// Static method to create new OTP
otpSchema.statics.createOTP = async function(email, otp) {
  // Delete any existing unverified OTPs for this email
  await this.deleteMany({ email, verified: false });

  const expiresAt = new Date(Date.now() + SECURITY_CONFIG.otpExpireMinutes * 60 * 1000);

  return await this.create({
    email,
    otpHash: otp,
    expiresAt,
  });
};

// Static method to verify OTP
otpSchema.statics.verifyOTP = async function(email, otp) {
  const otpRecord = await this.findOne({
    email,
    verified: false,
    expiresAt: { $gt: Date.now() },
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new Error('Invalid or expired OTP');
  }

  const isMatch = await otpRecord.compareOTP(otp);
  
  if (!isMatch) {
    await otpRecord.incAttempts();
    throw new Error('Invalid OTP');
  }

  await otpRecord.markVerified();
  return true;
};

module.exports = mongoose.model('OTP', otpSchema);
