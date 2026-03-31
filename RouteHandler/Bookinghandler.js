const express = require('express');
const Booking = require('../model/Booking');
const { protect } = require('./AdminLoginHandeler');

const router = express.Router();

// POST /bookings  (public — from BookMeeting page)
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, topic, message, date, time } = req.body; // ✅ added phone
    console.log('New booking request:', req.body);

    if (!name || !email || !date || !time)
      return res.status(400).json({ message: 'name, email, date and time are required' });

    const booking = await Booking.create({ name, email, phone, company, topic, message, date, time }); // ✅ added phone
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