const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  type:        { type: String, enum: ['visit', 'section'], required: true },
  page:        String,
  section:     String,
  duration:    Number,
  sessionId:   { type: String, index: true },
  country:     { type: String, default: 'Unknown' },
  countryCode: { type: String, default: 'XX' },
  createdAt:   { type: Date, default: Date.now, index: true },
});

analyticsSchema.index({ type: 1, createdAt: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
