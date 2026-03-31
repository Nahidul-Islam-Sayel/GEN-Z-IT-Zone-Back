const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true },
  jobTitle: { type: String, default: '' },
  jobId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
  message:  { type: String, default: '' },
  resume:   { type: String, default: '' },
  status:   { type: String, enum: ['new','reviewed','rejected'], default: 'new' },
}, { timestamps: true });

module.exports = mongoose.model('Application', ApplicationSchema);