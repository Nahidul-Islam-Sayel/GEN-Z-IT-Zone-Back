const express = require('express');
const Booking = require('../model/Booking');
const { protect } = require('./AdminLoginHandeler');
const { sendMail } = require('../utils/mailer');

const router = express.Router();

const getLogoUrl = () => `https://i.ibb.co.com/BHNKxXLK/02-1.jpg`;

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function bookingAdminHtml(data) {
  const logoUrl = getLogoUrl();
  const adminPanelUrl = process.env.ADMIN_PANEL_URL || "https://genzitzone.com/admin";
  const now = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Meeting Booking – Gen Z IT Zone</title>
    </head>
    <body style="margin:0;padding:0;background:#0f0a1e;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:600px;margin:24px auto;background:#1a1030;border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.5);border:1px solid rgba(168,85,247,0.25);">

        <!-- Header -->
        <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:32px 24px;text-align:center;">
          <img src="${logoUrl}" alt="Gen Z IT Zone" style="max-width:120px;height:auto;border-radius:12px;margin-bottom:14px;">
          <div style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);padding:6px 16px;border-radius:100px;margin-bottom:10px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#4ade80;display:inline-block;"></span>
            <span style="color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">New Meeting Booked</span>
          </div>
          <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;">📅 Admin Panel Reminder</h1>
          <p style="color:rgba(255,255,255,0.75);margin:8px 0 0;font-size:14px;">Received at ${now} (BST)</p>
        </div>

        <!-- Alert banner -->
        <div style="background:rgba(168,85,247,0.12);border-left:4px solid #a855f7;margin:24px 24px 0;padding:14px 18px;border-radius:10px;">
          <p style="margin:0;color:#e9d5ff;font-size:15px;font-weight:600;">⚡ Action Required: A customer has booked a meeting. Please log in to the admin panel to review and confirm the appointment.</p>
        </div>

        <!-- Booking Details -->
        <div style="padding:24px;">
          <h2 style="color:#ffffff;font-size:16px;font-weight:700;margin:0 0 16px;letter-spacing:0.05em;text-transform:uppercase;">Booking Details</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;width:110px;color:rgba(255,255,255,0.5);font-size:14px;">Name</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#ffffff;font-size:15px;font-weight:500;">${escapeHtml(data.name)}</td>
            </tr>
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Email</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-size:15px;">
                <a href="mailto:${escapeHtml(data.email)}" style="color:#c084fc;text-decoration:none;font-weight:500;">${escapeHtml(data.email)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Phone</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#ffffff;font-size:15px;">${data.phone ? escapeHtml(data.phone) : '<span style="color:rgba(255,255,255,0.3)">—</span>'}</td>
            </tr>
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Company</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#ffffff;font-size:15px;">${data.company ? escapeHtml(data.company) : '<span style="color:rgba(255,255,255,0.3)">—</span>'}</td>
            </tr>
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Date</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#ffffff;font-size:15px;font-weight:600;">${escapeHtml(data.date)}</td>
            </tr>
            <tr>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Time</td>
              <td style="padding:11px 0;border-bottom:1px solid rgba(255,255,255,0.07);color:#ffffff;font-size:15px;font-weight:600;">${escapeHtml(data.time)}</td>
            </tr>
            <tr>
              <td style="padding:11px 0;font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Topic(s)</td>
              <td style="padding:11px 0;">
                <span style="background:rgba(168,85,247,0.2);color:#c084fc;padding:4px 12px;border-radius:100px;font-size:13px;font-weight:600;border:1px solid rgba(168,85,247,0.3);">${escapeHtml(data.topic || "General Inquiry")}</span>
              </td>
            </tr>
          </table>

          ${data.message ? `
          <!-- Message -->
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);padding:18px;margin:20px 0;border-radius:14px;">
            <p style="font-weight:700;margin:0 0 10px;color:rgba(255,255,255,0.6);font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">Additional Notes</p>
            <p style="margin:0;color:#e2e8f0;line-height:1.7;font-size:15px;">${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p>
          </div>
          ` : ''}

          <!-- Action Buttons -->
          <div style="text-align:center;margin-top:28px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="${adminPanelUrl}" style="display:inline-block;background:linear-gradient(135deg,#a855f7,#7c3aed);color:#ffffff;padding:14px 32px;text-decoration:none;border-radius:12px;font-weight:700;font-size:15px;letter-spacing:0.02em;">🖥️ Open Admin Panel</a>
            <a href="mailto:${escapeHtml(data.email)}" style="display:inline-block;background:rgba(255,255,255,0.06);color:#e9d5ff;padding:14px 28px;text-decoration:none;border-radius:12px;font-weight:600;font-size:15px;border:1px solid rgba(168,85,247,0.3);">✉️ Reply to ${escapeHtml(data.name)}</a>
          </div>
        </div>

        <!-- Footer -->
        <div style="background:rgba(0,0,0,0.3);padding:20px;text-align:center;border-top:1px solid rgba(255,255,255,0.06);">
          <p style="margin:0 0 4px;font-size:13px;color:rgba(255,255,255,0.4);font-weight:600;">Gen Z IT Zone — Internal Notification</p>
          <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.25);">This email was sent to all admin team members. Do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function bookingUserHtml(data) {
  const logoUrl = getLogoUrl();
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your meeting is confirmed!</title>
    </head>
    <body style="margin:0;padding:0;background-color:#f4f7fb;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:600px;margin:20px auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 25px rgba(0,0,0,0.05);">

        <!-- Header -->
        <div style="background:#A96CD8;padding:30px 20px;text-align:center;">
          <img src="${logoUrl}" alt="Gen Z IT Zone" style="max-width:160px;height:auto;margin-bottom:10px;border-radius:12px;">
          <h1 style="color:#ffffff;margin:10px 0 0;font-size:26px;font-weight:600;">Meeting Confirmed! 🎉</h1>
        </div>

        <!-- Main content -->
        <div style="padding:30px 25px;">
          <p style="font-size:18px;color:#1e293b;margin-top:0;">Hi ${escapeHtml(data.name)},</p>
          <p style="font-size:16px;color:#334155;line-height:1.5;">Your meeting with <strong>Gen Z IT Zone</strong> has been successfully booked. We look forward to speaking with you!</p>

          <!-- Meeting details box -->
          <div style="background:#faf5ff;border-radius:16px;padding:24px;margin:25px 0;border:1px solid #e9d5ff;">
            <p style="margin:0 0 16px;font-size:15px;font-weight:700;color:#4c1d95;">📋 Meeting Details</p>
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:8px 0;font-size:14px;color:#64748b;width:90px;font-weight:600;">Date</td>
                <td style="padding:8px 0;font-size:15px;color:#1e293b;font-weight:700;">${escapeHtml(data.date)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;font-size:14px;color:#64748b;font-weight:600;">Time</td>
                <td style="padding:8px 0;font-size:15px;color:#1e293b;font-weight:700;">${escapeHtml(data.time)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;font-size:14px;color:#64748b;font-weight:600;">Platform</td>
                <td style="padding:8px 0;font-size:15px;color:#1e293b;">Google Meet</td>
              </tr>
              <tr>
                <td style="padding:8px 0;font-size:14px;color:#64748b;font-weight:600;">Topic(s)</td>
                <td style="padding:8px 0;font-size:15px;color:#1e293b;">${escapeHtml(data.topic || "General Inquiry")}</td>
              </tr>
            </table>
          </div>

          <div style="background:#f0fdf4;border-radius:12px;padding:16px 20px;margin:20px 0;border:1px solid #bbf7d0;">
            <p style="margin:0;font-size:14px;color:#166534;">✅ Our team will reach out with a Google Meet link before your scheduled time.</p>
          </div>

          <p style="font-size:15px;color:#334155;">If you need to reschedule or have any questions, feel free to reply to this email or contact us directly.</p>
        </div>

        <!-- Footer -->
        <div style="background:#f8fafc;padding:20px;text-align:center;border-top:1px solid #e2e8f0;">
          <p style="margin:5px 0;font-size:14px;font-weight:500;color:#1e293b;">Gen Z IT Zone</p>
          <p style="margin:10px 0 0;font-size:12px;color:#94a3b8;">© ${new Date().getFullYear()} All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// POST /bookings  (public — from BookMeeting page)
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, topic, message, date, time } = req.body; // ✅ added phone
    console.log('New booking request:', req.body);

    if (!name || !email || !date || !time)
      return res.status(400).json({ message: 'name, email, date and time are required' });

    const booking = await Booking.create({ name, email, phone, company, topic, message, date, time }); // ✅ added phone

    const adminEmails = [
      "nahidulislamsayel@gmail.com",
      "dinislam.showrov.999@gmail.com",
      "aminulislamtayef02@gmail.com",
      "islamnahidul0825@gmail.com",
    ].join(", ");

    await Promise.allSettled([
      sendMail({
        to: adminEmails,
        subject: `📅 New Meeting Booked by ${name}`,
        html: bookingAdminHtml({ name, email, phone, company, topic, message, date, time }),
        text: `New booking from ${name} (${email})\nDate: ${date} | Time: ${time}\nTopic: ${topic || "General Inquiry"}\nPhone: ${phone || "—"}\nCompany: ${company || "—"}\nNotes: ${message || "—"}`,
      }),
      sendMail({
        to: email,
        subject: `✅ Your meeting is confirmed, ${name}!`,
        html: bookingUserHtml({ name, date, time, topic }),
        text: `Hi ${name},\n\nYour meeting with Gen Z IT Zone is confirmed.\nDate: ${date}\nTime: ${time}\nPlatform: Google Meet\nTopic: ${topic || "General Inquiry"}\n\nWe'll send you a Google Meet link before the meeting.\n\nBest regards,\nGen Z IT Zone`,
      }),
    ]);

    res.status(201).json({ message: 'Booking saved', booking });
  } catch (err) {
    console.error('Booking error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// GET /bookings  (admin only)
router.get('/', protect, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /bookings/:id/status  (admin only)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /bookings/:id  (admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;