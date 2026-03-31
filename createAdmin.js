const mongoose = require('mongoose');
const Admin    = require('./model/Admin');
require('dotenv').config();

// ✏️ Change these to whatever you want
const ADMIN = {
  name:     "Gen Z Admin",
  email:    "nahidulislamsayel@gmail.com",
  password: "123456"
};

async function createAdmin() {
  await mongoose.connect(
    `mongodb+srv://sametakbo:sametakbo@cluster0.d8lte.mongodb.net/genzitzone?retryWrites=true&w=majority`
  );

  const exists = await Admin.findOne({ email: ADMIN.email });
  if (exists) {
    console.log("❌ Admin already exists:", exists.email);
    process.exit();
  }

  await Admin.create(ADMIN);
  console.log("✅ Admin created successfully!");
  console.log("📧 Email:   ", ADMIN.email);
  console.log("🔑 Password:", ADMIN.password);
  process.exit();
}

createAdmin().catch(err => {
  console.error("Error:", err.message);
  process.exit(1);
});