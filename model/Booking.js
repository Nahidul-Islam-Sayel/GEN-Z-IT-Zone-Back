const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   { type: String, default: '' },
  company: { type: String, default: '' },
  topic:   { type: String, default: '' },
  message: { type: String, default: '' },
  date:    { type: String, required: true },
  time:    { type: String, required: true },
  status:  {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);