const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Application = require('../model/Application');
const { protect } = require('./AdminLoginHandeler');

const router = express.Router();

// ── Multer: save CVs to /uploads/cvs/ ─────────────────────────
const uploadDir = path.join(__dirname, '..', 'uploads', 'cvs');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are accepted'));
  },
});

// POST /applications  (public — from careers/apply page)
router.post('/', upload.single('cv'), async (req, res) => {
  try {
    const { name, email, jobTitle, jobId, message } = req.body;
    if (!name || !email)
      return res.status(400).json({ message: 'name and email required' });

    const resume = req.file ? `uploads/cvs/${req.file.filename}` : '';

    const app = await Application.create({ name, email, jobTitle, jobId, message, resume });
    res.status(201).json({ message: 'Application submitted', application: app });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

// GET /applications  (admin only)
router.get('/', protect, async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /applications/:id/status  (admin only)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!app) return res.status(404).json({ message: 'Not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /applications/:id  (admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
