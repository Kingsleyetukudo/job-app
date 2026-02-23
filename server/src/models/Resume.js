const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  position: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: Date,
  current: { type: Boolean, default: false },
  description: [String],
  location: String
});

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: String,
  fieldOfStudy: String,
  startDate: Date,
  endDate: Date,
  description: String
});

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['technical', 'soft', 'language', 'other'] },
  proficiency: { type: Number, min: 1, max: 5 }
});

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'My Master Resume' },
  professionalSummary: String,
  experiences: [experienceSchema],
  education: [educationSchema],
  skills: [skillSchema],
  certifications: [{
    name: String,
    issuer: String,
    date: Date,
    url: String
  }],
  isMaster: { type: Boolean, default: true },
  tailoredForJob: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  version: { type: Number, default: 1 }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);