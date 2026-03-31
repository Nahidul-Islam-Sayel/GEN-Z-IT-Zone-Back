const express = require('express');
const Application = require('../model/Application');
const { protect } = require('./AdminLoginHandeler');

const router = express.Router();

// POST /applications  (public — from careers/apply page)
router.post('/', async (req, res) => {
  try {
    const { name, email, jobTitle, jobId, message } = req.body;
    if (!name || !email)
      return res.status(400).json({ message: 'name and email required' });
    const app = await Application.create({ name, email, jobTitle, jobId, message });
    res.status(201).json({ message: 'Application submitted', application: app });
  } catch (err) {
    res.status(500).json({ message: err.message });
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