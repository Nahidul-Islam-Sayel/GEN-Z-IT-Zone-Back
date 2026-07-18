const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "genzitzone@gmail.com",
    pass: "ogzi dxoy jsqc ugqh",
  },
});

async function sendMail({ to, subject, html, text }) {
  if (!to) throw new Error("Missing recipient email");
  return transporter.sendMail({
    from: `"Gen Z IT Zone" <${process.env.EMAIL_USER || "genzitzone@gmail.com"}>`,
    to,
    subject,
    text: text || "",
    html: html || "",
  });
}

module.exports = { sendMail };