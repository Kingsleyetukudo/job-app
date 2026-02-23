const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    targetRole: { type: String, default: '' },
    skills: [{ type: String }],
    yearsExperience: { type: Number, default: 0 },
    preferredLocations: [{ type: String }],
    resumeText: { type: String, default: '' },
    summary: { type: String, default: '' },
    resumeFileName: { type: String, default: '' },
    resumeFilePath: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
