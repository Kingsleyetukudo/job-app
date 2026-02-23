const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    source: { type: String, default: 'manual' },
    externalId: { type: String, default: '' },
    requiredSkills: [{ type: String }],
    employmentType: { type: String, default: '' },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    remote: { type: Boolean, default: false },
    publishedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
