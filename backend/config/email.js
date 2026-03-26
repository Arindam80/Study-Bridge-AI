const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false, // Use TLS
    // Avoid hanging requests in production if SMTP is slow/blocked
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

// Email templates
const emailTemplates = {
  otpVerification: (name, otp) => ({
    subject: '🔐 Verify Your StudyBridge AI Account',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
          .otp-code { font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #667eea; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 StudyBridge AI</h1>
            <p>Verify Your Account</p>
          </div>
          <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p>Thank you for signing up with StudyBridge AI! Please use the following OTP to verify your email address:</p>
            
            <div class="otp-box">
              <p style="margin: 0; color: #666;">Your Verification Code</p>
              <div class="otp-code">${otp}</div>
              <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">Valid for 10 minutes</p>
            </div>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong> Never share this code with anyone. StudyBridge AI will never ask for your OTP via phone or email.
            </div>

            <p>If you didn't request this verification, please ignore this email or contact our support team.</p>
            
            <p>Best regards,<br><strong>StudyBridge AI Team</strong></p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} StudyBridge AI. All rights reserved.</p>
            <p>This is an automated email. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  welcomeEmail: (name) => ({
    subject: '🎉 Welcome to StudyBridge AI!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .feature { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #667eea; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 Welcome to StudyBridge AI!</h1>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p>Your account has been successfully verified! You now have access to all StudyBridge AI features:</p>
            
            <div class="feature">✨ <strong>AI-Powered Explanations</strong> - Get simplified explanations of complex topics</div>
            <div class="feature">🌐 <strong>Multi-Language Support</strong> - Learn in Hindi, Bengali, or English</div>
            <div class="feature">📄 <strong>Document Processing</strong> - Upload images and PDFs for instant analysis</div>
            <div class="feature">🔊 <strong>Audio Playback</strong> - Listen to explanations on the go</div>
            <div class="feature">💬 <strong>Interactive Chat</strong> - Ask follow-up questions anytime</div>
            <div class="feature">📚 <strong>Study History</strong> - Access all your previous conversations</div>

            <p style="margin-top: 30px;">Start your learning journey today!</p>
            
            <p>Best regards,<br><strong>StudyBridge AI Team</strong></p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),

  passwordReset: (name, resetToken) => ({
    subject: '🔒 Reset Your StudyBridge AI Password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔒 Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            
            <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" class="button">Reset Password</a>

            <p>This link will expire in 1 hour for security reasons.</p>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong> If you didn't request this password reset, please ignore this email and ensure your account is secure.
            </div>

            <p>Best regards,<br><strong>StudyBridge AI Team</strong></p>
          </div>
        </div>
      </body>
      </html>
    `,
  }),
};

module.exports = {
  createTransporter,
  emailTemplates,
};
