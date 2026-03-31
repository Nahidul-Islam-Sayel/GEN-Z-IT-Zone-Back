const express = require("express");
const Contact = require("../Scheema/Contact");
const { sendMail } = require("../utils/mailer");

const router = express.Router();

// Helper to get full logo URL (adjust base URL to your domain)
const getLogoUrl = () => {
  // For production, use absolute URL like https://yourdomain.com/logo/logo.png
  // For development, you can use a placeholder or relative URL with full domain
  const baseUrl = process.env.APP_BASE_URL || "https://api.genzitzone.com";
  return `https://i.ibb.co.com/BHNKxXLK/02-1.jpg`;
};

// Admin notification email template
function contactAdminHtml(data) {
  const logoUrl = getLogoUrl();
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Contact Message</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f7fb; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <div style="max-width:600px; margin:20px auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 10px 25px rgba(0,0,0,0.05);">
        <!-- Header with brand color -->
        <div style="background:#A96CD8; padding:30px 20px; text-align:center;">
          <img src="${logoUrl}" alt="Gen Z IT Zone" style="max-width:160px; height:auto; margin-bottom:10px; border-radius:12px;">
          <h1 style="color:#ffffff; margin:10px 0 0; font-size:24px; font-weight:600;">New Contact Message</h1>
        </div>
        
        <!-- Content -->
        <div style="padding:30px 25px;">
          <p style="font-size:16px; color:#334155; margin-top:0;">You have received a new inquiry from your website contact form. Details below:</p>
          
          <table style="width:100%; border-collapse:collapse; margin:20px 0;">
            <tr>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; font-weight:600; width:120px; color:#1e293b;">Name:</td>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; color:#334155;">${escapeHtml(data.name)}</td>
            </tr>
            <tr>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; font-weight:600; color:#1e293b;">Email:</td>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; color:#334155;">
                <a href="mailto:${escapeHtml(data.email)}" style="color:#A96CD8; text-decoration:none;">${escapeHtml(data.email)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; font-weight:600; color:#1e293b;">Phone:</td>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; color:#334155;">${data.phone ? escapeHtml(data.phone) : '—'}</td>
            </tr>
            <tr>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; font-weight:600; color:#1e293b;">Service:</td>
              <td style="padding:12px 0; border-bottom:1px solid #e2e8f0; color:#334155;">
                <span style="background:#f1f5f9; padding:4px 10px; border-radius:20px; font-size:14px;">${escapeHtml(data.service)}</span>
              </td>
            </tr>
          </table>
          
          <div style="background:#f8fafc; border-left:4px solid #A96CD8; padding:16px 20px; margin:20px 0; border-radius:12px;">
            <p style="font-weight:600; margin:0 0 8px; color:#1e293b;">Message:</p>
            <p style="margin:0; color:#334155; line-height:1.5;">${(data.message || "").replace(/\n/g, "<br/>")}</p>
          </div>
          
          <div style="margin-top:30px; text-align:center;">
            <a href="mailto:${escapeHtml(data.email)}" style="display:inline-block; background:#A96CD8; color:#ffffff; padding:12px 24px; text-decoration:none; border-radius:40px; font-weight:500;">Reply to ${escapeHtml(data.name)}</a>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="background:#f8fafc; padding:20px; text-align:center; border-top:1px solid #e2e8f0;">
          <p style="margin:5px 0; font-size:13px; color:#64748b;">Gen Z IT Zone – Innovation meets excellence</p>
          <p style="margin:5px 0; font-size:12px; color:#94a3b8;">This is an automated notification. Please do not reply directly to this email.</p>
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

    const ownerEmail = process.env.OWNER_EMAIL || process.env.EMAIL_USER;

    await Promise.allSettled([
      sendMail({
        to: ownerEmail,
        subject: `📬 New contact from ${name} - ${service}`,
        html: contactAdminHtml({ name, email, phone, service, message }),
        text: `New message from ${name} (${email})\nService: ${service}\nPhone: ${phone}\nMessage: ${message}`, // plain fallback
      }),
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