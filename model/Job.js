const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  dept:         { type: String, default: '' },
  location:     { type: String, default: '' },
  type:         { type: String, default: 'Full-time' },
  description:  { type: String, required: true },
  requirements: { type: [String], default: [] },
  status:       { type: String, enum: ['open','closed'], default: 'open' },
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);