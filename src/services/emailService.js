const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../config/logger');

let transporter = null;

const getTransporter = () => {
  if (!transporter && config.smtp.host) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transport = getTransporter();
  if (!transport) {
    logger.warn('Email not configured. Skipping send to:', to);
    return { success: false, message: 'Email service not configured' };
  }

  try {
    await transport.sendMail({
      from: config.smtp.from,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''),
    });
    return { success: true };
  } catch (err) {
    logger.error('Email send failed:', err);
    throw err;
  }
};

const sendWelcomeEmail = (user) => sendEmail({
  to: user.email,
  subject: `Welcome to ${config.app.name}`,
  html: `<h2>Welcome, ${user.firstName}!</h2><p>Your account has been created successfully.</p>`,
});

const sendPasswordResetEmail = (user, resetUrl) => sendEmail({
  to: user.email,
  subject: 'Password Reset Request',
  html: `<h2>Password Reset</h2><p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 1 hour.</p>`,
});

const sendExamAssignedEmail = (user, exam) => sendEmail({
  to: user.email,
  subject: `Exam Assigned: ${exam.title}`,
  html: `<h2>New Exam Assigned</h2><p>You have been assigned exam: <strong>${exam.title}</strong></p>`,
});

const sendResultPublishedEmail = (user, exam, result) => sendEmail({
  to: user.email,
  subject: `Results Published: ${exam.title}`,
  html: `<h2>Results Published</h2><p>Your result for <strong>${exam.title}</strong>: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)</p>`,
});

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendExamAssignedEmail,
  sendResultPublishedEmail,
};
