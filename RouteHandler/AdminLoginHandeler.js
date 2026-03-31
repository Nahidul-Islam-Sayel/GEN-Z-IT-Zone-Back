const express = require('express');
const jwt     = require('jsonwebtoken');
const Admin   = require('../model/Admin');

const router = express.Router();
const SECRET = () => process.env.JWT_SECRET || 'genzitzone_secret';

const genToken = (id) => jwt.sign({ id }, SECRET(), { expiresIn: '7d' });

// ── Middleware: verify token ─────────────────────────────────────
const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    req.admin = jwt.verify(token, SECRET());
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

// ── POST /SingUpAdmin/register  → create first admin (run once) ──
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await Admin.findOne({ email }))
      return res.status(400).json({ message: 'Admin already exists' });

    const admin = await Admin.create({ name, email, password });
    res.status(201).json({ message: 'Admin created', token: genToken(admin._id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /SingUpAdmin/login ──────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(email, password)
    const admin = await Admin.findOne({ email });
    console.log(admin)
    if (!admin || !(await admin.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json({
      message: 'Login successful',
      token: genToken(admin._id),
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /SingUpAdmin/me  → verify token, return admin info ───────
router.get('/me', protect, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    if (!admin) return res.status(404).json({ message: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = { router, protect };