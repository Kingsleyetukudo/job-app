const Application = require('../models/Application');
const ApiError = require('../utils/apiError');
const { sendSuccess, sendMessage } = require('../utils/response');

const parsePositiveInt = (value, defaultValue) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return defaultValue;
  return parsed;
};

exports.getApplications = async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 10), 50);
    const status = req.query.status;
    const search = req.query.q;
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } },
        { jobDescription: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Application.countDocuments(filter);

    let query = Application.find(filter).sort({ createdAt: -1 });
    if (typeof query.skip === 'function') query = query.skip(skip);
    if (typeof query.limit === 'function') query = query.limit(limit);

    const applications = await query;

    return sendSuccess(res, {
      message: 'Fetched applications',
      data: applications,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
        hasNextPage: skip + applications.length < total,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch applications', [error.message]));
  }
};

exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!application) {
      return next(new ApiError(404, 'Application not found'));
    }
    return sendSuccess(res, { message: 'Fetched application', data: application });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch application', [error.message]));
  }
};

exports.createApplication = async (req, res, next) => {
  try {
    const application = await Application.create({
      ...req.body,
      user: req.user._id
    });
    return sendSuccess(res, { statusCode: 201, message: 'Application created', data: application });
  } catch (error) {
    return next(new ApiError(400, 'Failed to create application', [error.message]));
  }
};

exports.updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!application) {
      return next(new ApiError(404, 'Application not found'));
    }

    return sendSuccess(res, { message: 'Application updated', data: application });
  } catch (error) {
    return next(new ApiError(400, 'Failed to update application', [error.message]));
  }
};

exports.deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!application) {
      return next(new ApiError(404, 'Application not found'));
    }
    return sendMessage(res, 'Application deleted');
  } catch (error) {
    return next(new ApiError(500, 'Failed to delete application', [error.message]));
  }
};
