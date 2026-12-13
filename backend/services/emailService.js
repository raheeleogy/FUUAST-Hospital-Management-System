const nodemailer = require('nodemailer');
const hospitalConfig = require('../config/hospitalConfig');

/**
 * Checks if SMTP credentials are properly set in environment variables
 */
const isSmtpConfigured = () => {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!user || !pass) return false;
  if (user.includes('your_email') || pass.includes('your_gmail_app_password')) return false;
  return true;
};


const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',

    // Prevent SMTP from holding up server operations
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,

    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.replace(/\s/g, ''),
    },
  });
};


const formatDateReadable = (dateValue) => {
  if (!dateValue) return 'N/A';
  return new Date(dateValue).toLocaleDateString('en-PK', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Sends appointment status notification emails (Confirmed / Rejected / Rescheduled / Cancelled).
 * Never throws or breaks appointment workflow if SMTP is not configured.
 */
const sendAppointmentStatusEmail = async ({
  to,
  patientName,
  appointmentRef,
  doctorName,
  departmentName,
  status,
  confirmedDate,
  confirmedTime,
  remarks,
  isRescheduled = false,
}) => {
  if (!isSmtpConfigured()) {
    console.warn(
      `[EmailService] WARNING: SMTP is not configured in backend/.env. Skipping ${status} email to ${to} for appointment ${appointmentRef}.`
    );
    return {
      sent: false,
      configured: false,
      warning: 'SMTP credentials not configured in backend .env; email notification skipped.',
    };
  }

  let subjectPrefix = 'Appointment Update';
  let statusColor = '#1e3a8a';
  let introText = `Your appointment status has been updated to ${status}.`;

  if (isRescheduled) {
    subjectPrefix = 'Appointment Rescheduled';
    statusColor = '#0284c7';
    introText =
      'Your appointment has been rescheduled. Please review your updated confirmed date and time below.';
  } else if (status === 'Confirmed') {
    subjectPrefix = 'Appointment Confirmed';
    statusColor = '#15803d';
    introText =
      'We are pleased to inform you that your appointment request has been approved and confirmed.';
  } else if (status === 'Rejected') {
    subjectPrefix = 'Appointment Request Rejected';
    statusColor = '#b91c1c';
    introText =
      'We regret to inform you that your appointment request could not be accommodated at the requested time.';
  } else if (status === 'Cancelled') {
    subjectPrefix = 'Appointment Cancelled';
    statusColor = '#475569';
    introText = 'Your appointment has been marked as cancelled.';
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f2c59; color: #ffffff; padding: 22px 24px;">
        <h2 style="margin: 0; font-size: 20px;">${hospitalConfig.hospitalName}</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #cbd5e1;">${hospitalConfig.address}</p>
      </div>
      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <span style="display: inline-block; background: ${statusColor}; color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold;">
          ${isRescheduled ? 'RESCHEDULED & CONFIRMED' : status.toUpperCase()}
        </span>
        <p style="margin-top: 16px;">Dear <strong>${patientName}</strong>,</p>
        <p>${introText}</p>
        <table style="width: 100%; border-collapse: collapse; margin: 18px 0; background: #f8fafc; border-radius: 8px;">
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 42%;">Reference Number</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${appointmentRef}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Doctor Name</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${doctorName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Department</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${departmentName}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${status === 'Rejected' ? 'Requested Date' : 'Confirmed Date'}</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${formatDateReadable(confirmedDate)}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${status === 'Rejected' ? 'Requested Time' : 'Confirmed Time'}</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${confirmedTime || 'N/A'}</td>
          </tr>
          ${
            remarks
              ? `<tr>
                  <td style="padding: 10px 14px; font-weight: bold;">Remarks</td>
                  <td style="padding: 10px 14px;">${remarks}</td>
                </tr>`
              : ''
          }
        </table>
        <p style="font-size: 13px; color: #475569; margin-top: 18px;">
          <strong>Hospital Address:</strong> ${hospitalConfig.address}<br/>
          <strong>Contact Phone:</strong> ${hospitalConfig.phone}<br/>
          <strong>Email:</strong> ${hospitalConfig.email}
        </p>
      </div>
      <div style="background: #f1f5f9; padding: 14px 24px; font-size: 12px; color: #64748b; text-align: center;">
        &copy; ${new Date().getFullYear()} ${hospitalConfig.hospitalName}. All rights reserved.
      </div>
    </div>
  `;

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || `${hospitalConfig.hospitalName} <${process.env.SMTP_USER}>`,
      to,
      subject: `${subjectPrefix} (${appointmentRef}) - ${hospitalConfig.hospitalName}`,
      html,
    });
    console.log(`[EmailService] Email sent to ${to}: ${info.messageId}`);
    return { sent: true, configured: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[EmailService] Failed to send email to ${to}: ${error.message}`);
    return { sent: false, configured: true, error: error.message };
  }
};


const sendPaymentStatusEmail = async ({
  to,
  patientName,
  appointmentRef,
  amount,
  paymentMethod,
  status,
  remarks = '',
}) => {
  if (!isSmtpConfigured()) {
    console.warn(`[EmailService] SMTP not configured; skipping payment ${status} email to ${to}.`);
    return { sent: false, configured: false };
  }
  const verified = status === 'Verified';
  const subject = verified ? 'Payment Received and Verified' : 'Payment Verification Unsuccessful';
  const color = verified ? '#15803d' : '#b91c1c';
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:20px auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;color:#0f172a">
      <div style="background:#0f3154;color:white;padding:22px 26px"><h2 style="margin:0">${hospitalConfig.hospitalName}</h2></div>
      <div style="padding:26px">
        <h2 style="color:${color}">${subject}</h2>
        <p>Dear ${String(patientName || 'Patient').replace(/[<>]/g, '')},</p>
        <p>${verified
          ? 'Your manual payment has been verified. Your appointment is now waiting for final approval by hospital staff.'
          : 'We could not verify the payment submitted for your appointment. Please contact the hospital before making another transfer.'}</p>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:9px;border-bottom:1px solid #e2e8f0">Appointment reference</td><td style="padding:9px;border-bottom:1px solid #e2e8f0"><strong>${appointmentRef}</strong></td></tr>
          <tr><td style="padding:9px;border-bottom:1px solid #e2e8f0">Amount</td><td style="padding:9px;border-bottom:1px solid #e2e8f0">PKR ${Number(amount).toLocaleString('en-PK')}</td></tr>
          <tr><td style="padding:9px;border-bottom:1px solid #e2e8f0">Payment method</td><td style="padding:9px;border-bottom:1px solid #e2e8f0">${paymentMethod}</td></tr>
          <tr><td style="padding:9px;border-bottom:1px solid #e2e8f0">Payment status</td><td style="padding:9px;border-bottom:1px solid #e2e8f0"><strong>${status}</strong></td></tr>
          ${remarks ? `<tr><td style="padding:9px">Admin remarks</td><td style="padding:9px">${String(remarks).replace(/[<>]/g, '')}</td></tr>` : ''}
        </table>
        <p style="margin-top:22px">For assistance, contact ${hospitalConfig.phone}.</p>
        <p>Regards,<br/>${hospitalConfig.hospitalName}</p>
      </div>
    </div>`;
  try {
    const info = await createTransporter().sendMail({
      from: process.env.EMAIL_FROM || `${hospitalConfig.hospitalName} <${process.env.SMTP_USER}>`,
      to,
      subject: `${subject} (${appointmentRef})`,
      html,
    });
    return { sent: true, configured: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[EmailService] Payment email failed: ${error.message}`);
    return { sent: false, configured: true, error: error.message };
  }
};

module.exports = { sendAppointmentStatusEmail, sendPaymentStatusEmail, isSmtpConfigured };

