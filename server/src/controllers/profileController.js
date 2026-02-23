const Profile = require('../models/Profile');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/response');
const path = require('path');

exports.getProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    return sendSuccess(res, { message: 'Fetched profile', data: profile });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch profile', [error.message]));
  }
};

exports.upsertProfile = async (req, res, next) => {
  try {
    const payload = {
      targetRole: req.body.targetRole || '',
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      yearsExperience: Number(req.body.yearsExperience || 0),
      preferredLocations: Array.isArray(req.body.preferredLocations) ? req.body.preferredLocations : [],
      resumeText: req.body.resumeText || '',
      summary: req.body.summary || ''
    };

    const profile = await Profile.findOneAndUpdate({ user: req.user._id }, payload, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true
    });

    return sendSuccess(res, { message: 'Profile updated', data: profile });
  } catch (error) {
    return next(new ApiError(400, 'Failed to update profile', [error.message]));
  }
};

exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ApiError(400, 'Resume file is required'));
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        resumeFileName: req.file.originalname,
        resumeFilePath: req.file.filename
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return sendSuccess(res, {
      message: 'Resume uploaded',
      data: {
        resumeFileName: profile.resumeFileName,
        resumeFilePath: profile.resumeFilePath
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to upload resume', [error.message]));
  }
};

exports.downloadResume = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile || !profile.resumeFilePath) {
      return next(new ApiError(404, 'Resume file not found'));
    }

    const filePath = path.join(__dirname, '..', '..', 'uploads', 'resumes', profile.resumeFilePath);
    return res.download(filePath, profile.resumeFileName || 'resume.pdf');
  } catch (error) {
    return next(new ApiError(500, 'Failed to download resume', [error.message]));
  }
};
