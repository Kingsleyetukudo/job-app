const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  position: { type: String, required: true },
  jobDescription: { type: String, required: true },
  jobUrl: String,
  salary: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' }
  },
  location: {
    city: String,
    state: String,
    country: String,
    remote: Boolean
  },
  applicationDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['saved', 'applied', 'interviewing', 'offered', 'rejected', 'accepted'],
    default: 'saved'
  },
  statusHistory: [{
    status: String,
    date: { type: Date, default: Date.now },
    notes: String
  }],
  tailoredResume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  coverLetter: String,
  notes: [{
    content: String,
    createdAt: { type: Date, default: Date.now }
  }],
  interviews: [{
    type: { type: String, enum: ['phone', 'video', 'onsite', 'technical'] },
    date: Date,
    with: String,
    notes: String
  }]
}, { timestamps: true });

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, applicationDate: -1 });

module.exports = mongoose.model('Application', applicationSchema);