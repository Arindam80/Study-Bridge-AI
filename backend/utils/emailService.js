const { createTransporter, emailTemplates } = require('../config/email');

const getEmailProvider = () => {
  const explicit = (process.env.EMAIL_PROVIDER || '').trim().toLowerCase();
  if (explicit) return explicit;
  if ((process.env.RESEND_API_KEY || '').trim()) return 'resend';
  return 'smtp';
};

const sendEmailViaResend = async ({ to, subject, html }) => {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is missing');
  }

  const from = (process.env.EMAIL_FROM || '').trim();
  if (!from) {
    throw new Error('EMAIL_FROM is missing');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        html,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Resend API error (${response.status}): ${text || response.statusText}`);
    }

    const data = await response.json().catch(() => ({}));
    const messageId = data?.id;
    console.log(`✅ Email sent to ${to} via Resend${messageId ? `: ${messageId}` : ''}`);
    return { success: true, messageId };
  } finally {
    clearTimeout(timeout);
  }
};

// Send email
const sendEmail = async (to, subject, html) => {
  try {
    const provider = getEmailProvider();
    if (provider === 'resend') {
      return await sendEmailViaResend({ to, subject, html });
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent to ${to} via SMTP: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send failed:', error);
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
