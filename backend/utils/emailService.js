const { createTransporter, emailTemplates } = require('../config/email');

// Send email
const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✅ Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send failed:', error.message);
    throw new Error('Failed to send email. Please try again later');
  }
};

// Send OTP email
exports.sendOTPEmail = async (email, name, otp) => {
  const { subject, html } = emailTemplates.otpVerification(name, otp);
  return await sendEmail(email, subject, html);
};

// Send welcome email
exports.sendWelcomeEmail = async (email, name) => {
  const { subject, html } = emailTemplates.welcomeEmail(name);
  return await sendEmail(email, subject, html);
};

// Send password reset email
exports.sendPasswordResetEmail = async (email, name, resetToken) => {
  const { subject, html } = emailTemplates.passwordReset(name, resetToken);
  return await sendEmail(email, subject, html);
};

// Verify email configuration
exports.verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email configuration verified');
    return true;
  } catch (error) {
    console.error('❌ Email configuration error:', error.message);
    return false;
  }
};

module.exports = exports;
