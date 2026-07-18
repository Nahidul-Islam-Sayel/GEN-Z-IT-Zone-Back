const express = require('express');
const Job = require('../model/Job');
const { protect } = require('./AdminLoginHandeler');

const router = express.Router();

// GET /jobs  (public — for careers page)
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /jobs  (admin only)
router.post('/', protect, async (req, res) => {
  try {
    const { title, dept, location, type, description, requirements, status } = req.body;
    if (!title || !description)
      return res.status(400).json({ message: 'title and description required' });
    const job = await Job.create({ title, dept, location, type, description, requirements, status: status || 'open' });
    res.status(201).json({ message: 'Job created', job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /jobs/:id  (public — for job detail page)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /jobs/:id/status  (admin only)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /jobs/:id  (admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;