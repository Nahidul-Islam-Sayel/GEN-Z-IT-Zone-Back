const express = require("express");
const Contact = require("../Scheema/Contact");
const { sendMail } = require("../utils/mailer");

const router = express.Router();

// Helper to get full logo URL (adjust base URL to your domain)
const getLogoUrl = () => {
  // For production, use absolute URL like https://yourdomain.com/logo/logo.png
  // For development, you can use a placeholder or relative URL with full domain
  const baseUrl = process.env.APP_BASE_URL || "https://gen-z-it-zone-back.onrender.com";
  return `https://i.ibb.co.com/BHNKxXLK/02-1.jpg`;
};

// Admin notification email template
function contactAdminHtml(data) {
  const logoUrl = getLogoUrl();
  const adminPanelUrl = process.env.ADMIN_PANEL_URL || "https://genzitzone.com/admin";
  const now = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Message – Gen Z IT Zone</title>
    </head>
    <body style="margin:0;padding:0;background:#0f0a1e;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <div style="max-width:600px;margin:24px auto;background:#1a1030;border-radius:20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.5);border:1px solid rgba(168,85,247,0.25);">

        <!-- Header -->
        <div style="background:linear-gradient(135deg,#7c3aed,#a855f7);padding:32px 24px;text-align:center;">
          <img src="${logoUrl}" alt="Gen Z IT Zone" style="max-width:120px;height:auto;border-radius:12px;margin-bottom:14px;">
          <div style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);padding:6px 16px;border-radius:100px;margin-bottom:10px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#4ade80;display:inline-block;"></span>
            <span style="color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">New Customer Message</span>
          </div>
          <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;">🔔 Admin Panel Reminder</h1>
          <p style="color:rgba(255,255,255,0.75);margin:8px 0 0;font-size:14px;">Received at ${now} (BST)</p>
        </div>

        <!-- Alert banner -->
        <div style="background:rgba(168,85,247,0.12);border-left:4px solid #a855f7;margin:24px 24px 0;padding:14px 18px;border-radius:10px;">
          <p style="margin:0;color:#e9d5ff;font-size:15px;font-weight:600;">⚡ Action Required: A customer has sent a message through the website. Please log in to the admin panel to view and respond.</p>
        </div>

        <!-- Customer Details -->
        <div style="padding:24px;">
          <h2 style="color:#ffffff;font-size:16px;font-weight:700;margin:0 0 16px;letter-spacing:0.05em;text-transform:uppercase;">Customer Details</h2>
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
              <td style="padding:11px 0;font-weight:600;color:rgba(255,255,255,0.5);font-size:14px;">Service</td>
              <td style="padding:11px 0;">
                <span style="background:rgba(168,85,247,0.2);color:#c084fc;padding:4px 12px;border-radius:100px;font-size:13px;font-weight:600;border:1px solid rgba(168,85,247,0.3);">${escapeHtml(data.service)}</span>
              </td>
            </tr>
          </table>

          <!-- Message -->
          <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);padding:18px;margin:20px 0;border-radius:14px;">
            <p style="font-weight:700;margin:0 0 10px;color:rgba(255,255,255,0.6);font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">Message</p>
            <p style="margin:0;color:#e2e8f0;line-height:1.7;font-size:15px;">${(data.message || "").replace(/\n/g, "<br/>")}</p>
          </div>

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

// User acknowledgment email template
function contactUserHtml(data) {
  const logoUrl = getLogoUrl();
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Thank you for contacting us</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f7fb; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <div style="max-width:600px; margin:20px auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 25px rgba(0,0,0,0.05);">
        
        <!-- Header with gradient effect and logo -->
        <div style="background:#A96CD8; padding:30px 20px; text-align:center;">
          <img src="${logoUrl}" alt="Gen Z IT Zone" style="max-width:160px; height:auto; margin-bottom:10px; border-radius:12px;">
          <h1 style="color:#ffffff; margin:10px 0 0; font-size:26px; font-weight:600;">Thanks for Reaching Out!</h1>
        </div>
        
        <!-- Main content -->
        <div style="padding:30px 25px;">
          <p style="font-size:18px; color:#1e293b; margin-top:0;">Hi ${escapeHtml(data.name)},</p>
          <p style="font-size:16px; color:#334155; line-height:1.5;">We have received your message and one of our team members will get back to you within <strong>24 hours</strong>. Your query is important to us and we're committed to providing the best support possible.</p>
          
          <div style="background:#faf5ff; border-radius:16px; padding:20px; margin:25px 0; text-align:center; border:1px solid #e9d5ff;">
            <p style="margin:0 0 10px; font-size:15px; color:#4c1d95;">📬 What happens next?</p>
            <p style="margin:5px 0; font-size:14px; color:#334155;">✔️ You'll receive a personal reply from our team</p>
            <p style="margin:5px 0; font-size:14px; color:#334155;">✔️ We’ll address your needs regarding <strong>${escapeHtml(data.service)}</strong></p>
            <p style="margin:5px 0; font-size:14px; color:#334155;">✔️ Feel free to reply to this email anytime</p>
          </div>
          
          <p style="font-size:15px; color:#334155;">In the meantime, you can explore our latest work or follow us on social media for tech insights.</p>
          
         
        </div>
        
        <!-- Footer with contact info -->
        <div style="background:#f8fafc; padding:20px; text-align:center; border-top:1px solid #e2e8f0;">
          <p style="margin:5px 0; font-size:14px; font-weight:500; color:#1e293b;">Gen Z IT Zone</p>
          
          <p style="margin:10px 0 0; font-size:12px; color:#94a3b8;">© ${new Date().getFullYear()} All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Simple XSS protection helper
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// POST /contact
router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      phone = "",
      service = "General Inquiry",
      message,
    } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({
        message: "name, email and message are required",
      });
    }

    const contact = await Contact.create({
      name,
      email,
      phone,
      service,
      message,
    });

    // All team members who receive admin notifications
    const adminEmails = [
      "nahidulislamsayel@gmail.com",
      "dinislam.showrov.999@gmail.com",
      "aminulislamtayef02@gmail.com",
      "islamnahidul0825@gmail.com",
    ].join(", ");

    await Promise.allSettled([
      // Notify all admins
      sendMail({
        to: adminEmails,
        subject: `📬 New Contact Message from ${name} — ${service}`,
        html: contactAdminHtml({ name, email, phone, service, message }),
        text: `New message from ${name} (${email})\nService: ${service}\nPhone: ${phone}\nMessage: ${message}`,
      }),
      // Confirmation to the user
      sendMail({
        to: email,
        subject: `✨ We received your message, ${name}!`,
        html: contactUserHtml({ name, service }),
        text: `Hi ${name},\n\nThanks for contacting Gen Z IT Zone. We'll get back to you within 24 hours.\n\nBest regards,\nGen Z IT Zone`,
      }),
    ]);

    return res.status(201).json({
      message: "Message saved successfully",
      contact,
    });
  } catch (err) {
    console.error("Contact error:", err);
    return res.status(500).json({
      message: err.message || "Contact submit failed",
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;