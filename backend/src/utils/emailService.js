const nodemailer = require('nodemailer');
const { run, get } = require('../db/database');

let transporter = null;

/**
 * Initializes the Nodemailer transport.
 * Uses custom SMTP if configured in .env, or falls back to an Ethereal test inbox / mock transporter.
 */
async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('[EMAIL SERVICE] Configured custom SMTP transporter for:', process.env.SMTP_USER);
    return transporter;
  }

  // Create an Ethereal test account for development / testing
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('[EMAIL SERVICE] Initialized Ethereal test mail transporter (User:', testAccount.user + ')');
    return transporter;
  } catch (err) {
    console.warn('[EMAIL SERVICE] Could not initialize Ethereal mailer, using JSON transport fallback:', err.message);
    transporter = nodemailer.createTransport({
      jsonTransport: true
    });
    return transporter;
  }
}

/**
 * Generates an Electronic Reservation Slip (ERS) HTML email for RailEase.
 */
function generateTicketHtml({ booking, user, train, passengers, fareBreakdown }) {
  const pnr = booking.pnr || '9876543210';
  const trainNo = booking.train_number || (train ? train.train_number : '12675');
  const trainName = booking.train_name || (train ? train.train_name : 'Kovai Superfast Express');
  const fromSt = booking.from_station || 'MAS';
  const toSt = booking.to_station || 'CBE';
  const jDate = booking.journey_date || new Date().toISOString().slice(0, 10);
  const tClass = booking.travel_class || '3A';
  const quota = booking.quota || 'General';
  const depTime = booking.departure_time || (train ? train.departure_time : '06:10');
  const arrTime = booking.arrival_time || (train ? train.arrival_time : '12:05');

  const passengerRows = (passengers || []).map((p, idx) => `
    <tr style="border-bottom: 1px solid #E2E8F0;">
      <td style="padding: 10px 12px; font-weight: 600; color: #1E293B;">${idx + 1}</td>
      <td style="padding: 10px 12px; font-weight: 700; color: #0F172A;">${p.name || 'Passenger'}</td>
      <td style="padding: 10px 12px; color: #475569;">${p.age} / ${p.gender || 'M'}</td>
      <td style="padding: 10px 12px; color: #475569;">${p.berth_preference || 'No Preference'}</td>
      <td style="padding: 10px 12px;">
        <span style="background: #DCFCE7; color: #166534; padding: 4px 8px; border-radius: 4px; font-weight: 700; font-size: 12px;">
          CNF / B${idx + 1} / ${24 + idx * 3}
        </span>
      </td>
      <td style="padding: 10px 12px; color: #64748B; font-family: monospace; font-size: 12px;">
        ${p.id_proof_type || 'Aadhaar'}: ${p.id_proof_number ? '••••' + String(p.id_proof_number).slice(-4) : 'Verified'}
      </td>
    </tr>
  `).join('');

  const totalFare = booking.total_fare || (fareBreakdown ? fareBreakdown.total_fare : 1250);
  const baseFare = booking.base_fare || (fareBreakdown ? fareBreakdown.total_base_fare : totalFare * 0.8);
  const gstAmount = booking.gst_amount || (fareBreakdown ? fareBreakdown.gst_amount : totalFare * 0.05);

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>RailEase E-Ticket Confirmation - PNR ${pnr}</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F1F5F9; margin: 0; padding: 24px; color: #1E293B;">
    <div style="max-width: 680px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); border: 1px solid #CBD5E1;">
      
      <!-- Header Banner -->
      <div style="background: linear-gradient(135deg, #0A0F1D 0%, #151B26 50%, #0369A1 100%); color: #FFFFFF; padding: 24px 28px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #38BDF8;">RailEase</div>
            <div style="font-size: 13px; color: #94A3B8; margin-top: 2px;">Smart Railway Reservation System</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 11px; text-transform: uppercase; color: #94A3B8; letter-spacing: 1px;">Booking Status</div>
            <div style="font-size: 16px; font-weight: 800; color: #4ADE80;">CONFIRMED (CNF)</div>
          </div>
        </div>

        <div style="margin-top: 20px; background: rgba(255, 255, 255, 0.08); padding: 14px 18px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.15); display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-size: 12px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">PNR Number</span>
            <div style="font-size: 22px; font-weight: 900; letter-spacing: 2px; color: #38BDF8; font-family: monospace;">${pnr}</div>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 12px; color: #94A3B8; text-transform: uppercase;">Booking ID</span>
            <div style="font-size: 15px; font-weight: 700; color: #F8FAFC;">${booking.booking_id || 'BK-LIVE'}</div>
          </div>
        </div>
      </div>

      <!-- Journey Route Overview -->
      <div style="padding: 24px 28px; border-bottom: 1px solid #E2E8F0; background: #F8FAFC;">
        <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 4px;">
          ${trainNo} &mdash; ${trainName}
        </div>
        <div style="font-size: 13px; color: #64748B; margin-bottom: 16px;">
          Class: <strong>${tClass}</strong> &nbsp;|&nbsp; Quota: <strong>${quota}</strong> &nbsp;|&nbsp; Journey Date: <strong>${jDate}</strong>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; background: #FFFFFF; padding: 16px; border-radius: 8px; border: 1px solid #E2E8F0;">
          <div>
            <div style="font-size: 12px; color: #64748B; text-transform: uppercase;">From Station</div>
            <div style="font-size: 20px; font-weight: 800; color: #0284C7;">${fromSt}</div>
            <div style="font-size: 13px; color: #334155; font-weight: 600;">Departs: ${depTime}</div>
          </div>
          <div style="text-align: center; color: #94A3B8; font-size: 20px;">
            &#10142;
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: #64748B; text-transform: uppercase;">To Station</div>
            <div style="font-size: 20px; font-weight: 800; color: #0284C7;">${toSt}</div>
            <div style="font-size: 13px; color: #334155; font-weight: 600;">Arrives: ${arrTime}</div>
          </div>
        </div>
      </div>

      <!-- Passenger Details Table -->
      <div style="padding: 24px 28px; border-bottom: 1px solid #E2E8F0;">
        <div style="font-size: 15px; font-weight: 800; color: #0F172A; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">
          Passenger Manifest (${(passengers || []).length} Passengers)
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">
          <thead>
            <tr style="background: #F1F5F9; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">
              <th style="padding: 8px 12px;">#</th>
              <th style="padding: 8px 12px;">Passenger Name</th>
              <th style="padding: 8px 12px;">Age/Gender</th>
              <th style="padding: 8px 12px;">Preference</th>
              <th style="padding: 8px 12px;">Status / Berth</th>
              <th style="padding: 8px 12px;">ID Proof</th>
            </tr>
          </thead>
          <tbody>
            ${passengerRows}
          </tbody>
        </table>
      </div>

      <!-- Fare Summary -->
      <div style="padding: 20px 28px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 13px; color: #64748B;">Base Fare: &#8377;${baseFare} &nbsp;|&nbsp; GST (5%): &#8377;${gstAmount}</div>
            <div style="font-size: 12px; color: #059669; font-weight: 600; margin-top: 2px;">Payment Status: SUCCESS (Transaction ID: ${booking.transaction_id || 'TXN-PAID'})</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; color: #64748B; text-transform: uppercase;">Total Fare Paid</div>
            <div style="font-size: 24px; font-weight: 900; color: #0F172A;">&#8377;${totalFare}</div>
          </div>
        </div>
      </div>

      <!-- Instructions & Important Information -->
      <div style="padding: 20px 28px; font-size: 12px; color: #64748B; line-height: 1.6;">
        <div style="font-weight: 700; color: #334155; margin-bottom: 6px; text-transform: uppercase;">Important Travel Information:</div>
        <ul style="margin: 0; padding-left: 18px;">
          <li>At least one passenger on this ticket must carry an original Photo Identity Card (Aadhaar Card, Passport, Voter ID, Driving License, or PAN Card) during the entire journey.</li>
          <li>Final chart preparation takes place 4 hours before the scheduled departure of the train from origin.</li>
          <li>For live train status or cancellation, visit <a href="http://localhost:5173" style="color: #0284C7; text-decoration: underline;">RailEase Portal</a> anytime.</li>
        </ul>
      </div>

      <!-- Footer -->
      <div style="background: #0F172A; color: #94A3B8; padding: 16px 28px; text-align: center; font-size: 12px;">
        This is an official Electronic Reservation Slip (ERS) generated by <strong>RailEase Smart Booking System</strong>.<br>
        Need help? Contact support at <a href="mailto:support@railease.com" style="color: #38BDF8; text-decoration: none;">support@railease.com</a>
      </div>

    </div>
  </body>
  </html>
  `;
}

/**
 * Sends a real or simulated confirmation email to the user for a booked ticket.
 */
async function sendTicketConfirmationEmail({ booking, user, train, passengers, fareBreakdown }) {
  try {
    const toEmail = (user && user.email) ? user.email : 'user@railease.com';
    const pnr = booking.pnr || '9876543210';
    const subject = `RailEase E-Ticket Confirmation - PNR ${pnr} (${booking.train_name || (train ? train.train_name : 'Express')})`;
    const htmlBody = generateTicketHtml({ booking, user, train, passengers, fareBreakdown });

    const mailClient = await getTransporter();

    const mailOptions = {
      from: '"RailEase Smart Railway" <tickets@railease.com>',
      to: toEmail,
      subject: subject,
      html: htmlBody,
      text: `Dear Passenger, Your ticket booking for ${booking.train_name || 'RailEase'} is confirmed. PNR: ${pnr}, Journey Date: ${booking.journey_date}. Total Paid: Rs. ${booking.total_fare || 0}.`
    };

    const info = await mailClient.sendMail(mailOptions);
    let previewUrl = null;
    try {
      previewUrl = nodemailer.getTestMessageUrl(info);
    } catch (e) {
      previewUrl = null;
    }

    console.log(`[EMAIL SERVICE] Ticket Confirmation Email sent successfully!`);
    console.log(`               To: ${toEmail}`);
    console.log(`               Subject: ${subject}`);
    if (previewUrl) {
      console.log(`               Ethereal Preview URL: ${previewUrl}`);
    }

    // Save into email_logs table
    await run(`
      INSERT INTO email_logs (booking_id, user_id, to_email, subject, email_body, status)
      VALUES (?, ?, ?, ?, ?, 'SENT')
    `, [booking.id || 0, user ? user.id : 1, toEmail, subject, htmlBody]);

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl,
      toEmail
    };
  } catch (err) {
    console.error('[EMAIL SERVICE] Failed to send ticket confirmation email:', err.message);
    return {
      success: false,
      error: err.message
    };
  }
}

module.exports = {
  getTransporter,
  generateTicketHtml,
  sendTicketConfirmationEmail
};
