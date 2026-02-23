const Resume = require('../models/Resume');
const ApiError = require('../utils/apiError');
const { sendSuccess, sendMessage } = require('../utils/response');

const parsePositiveInt = (value, defaultValue) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return defaultValue;
  return parsed;
};

exports.getResumes = async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 10), 50);
    const search = req.query.q;
    const skip = (page - 1) * limit;
    const filter = { user: req.user._id };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { professionalSummary: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Resume.countDocuments(filter);

    let query = Resume.find(filter).sort({ updatedAt: -1 });
    if (typeof query.skip === 'function') query = query.skip(skip);
    if (typeof query.limit === 'function') query = query.limit(limit);

    const resumes = await query;

    return sendSuccess(res, {
      message: 'Fetched resumes',
      data: resumes,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
        hasNextPage: skip + resumes.length < total,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch resumes', [error.message]));
  }
};

exports.getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      return next(new ApiError(404, 'Resume not found'));
    }
    return sendSuccess(res, { message: 'Fetched resume', data: resume });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch resume', [error.message]));
  }
};

exports.createResume = async (req, res, next) => {
  try {
    const resume = await Resume.create({ ...req.body, user: req.user._id });
    return sendSuccess(res, { statusCode: 201, message: 'Resume created', data: resume });
  } catch (error) {
    return next(new ApiError(400, 'Failed to create resume', [error.message]));
  }
};

exports.updateResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!resume) {
      return next(new ApiError(404, 'Resume not found'));
    }
    return sendSuccess(res, { message: 'Resume updated', data: resume });
  } catch (error) {
    return next(new ApiError(400, 'Failed to update resume', [error.message]));
  }
};

exports.deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      return next(new ApiError(404, 'Resume not found'));
    }
    return sendMessage(res, 'Resume deleted');
  } catch (error) {
    return next(new ApiError(500, 'Failed to delete resume', [error.message]));
  }
};
