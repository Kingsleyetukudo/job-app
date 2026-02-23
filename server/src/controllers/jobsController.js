const Application = require('../models/Application');
const Job = require('../models/Job');
const Profile = require('../models/Profile');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/response');
const { generatePdfBuffer } = require('../services/pdfService');
const { ingestJobs } = require('../services/jobIngestService');

const parsePositiveInt = (value, defaultValue) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return defaultValue;
  return parsed;
};

const normalizeSkill = (value) => String(value || '').trim().toLowerCase();

const calculateMatchScore = (job, profile) => {
  if (!profile) return 0;

  const profileSkills = (profile.skills || []).map(normalizeSkill).filter(Boolean);
  const jobSkills = (job.requiredSkills || []).map(normalizeSkill).filter(Boolean);

  let score = 0;
  const weights = {
    role: 30,
    skills: 50,
    location: 10,
    remote: 5,
    recency: 5
  };

  if (profile.targetRole && job.title && normalizeSkill(job.title).includes(normalizeSkill(profile.targetRole))) {
    score += weights.role;
  }

  if (jobSkills.length && profileSkills.length) {
    const matched = jobSkills.filter((skill) => profileSkills.includes(skill)).length;
    score += Math.round((matched / jobSkills.length) * weights.skills);
  }

  if ((profile.preferredLocations || []).length && job.location) {
    const hasLocationMatch = profile.preferredLocations
      .map(normalizeSkill)
      .some((location) => normalizeSkill(job.location).includes(location));
    if (hasLocationMatch) score += weights.location;
  }

  if (job.remote) score += weights.remote;

  if (job.publishedAt) {
    const daysOld = Math.max((Date.now() - new Date(job.publishedAt).getTime()) / (1000 * 60 * 60 * 24), 0);
    if (daysOld <= 7) score += weights.recency;
  }

  return Math.min(score, 100);
};

const buildTailoredResume = (job, profile) => {
  const skills = (job.requiredSkills || []).join(', ');
  return [
    `Target Role: ${job.title} at ${job.company}`,
    '',
    'Professional Summary',
    profile.summary || `Professional focused on ${profile.targetRole || 'the target role'} with relevant experience.`,
    '',
    'Role Alignment',
    `Match this resume to ${job.title} requirements.`,
    `Key skills to emphasize: ${skills || 'Add role-specific skills from job description.'}`,
    '',
    'Base Resume Content',
    profile.resumeText || 'Add your resume content in your profile to improve output quality.'
  ].join('\n');
};

const buildCoverLetter = (job, profile) =>
  [
    `Dear Hiring Team at ${job.company},`,
    '',
    `I am applying for the ${job.title} role. My background aligns with this position through ${profile.targetRole || 'my recent work'}.`,
    '',
    `I bring experience in ${((profile.skills || []).slice(0, 5).join(', ') || 'core role requirements')}.`,
    `I am excited about contributing to ${job.company} and supporting this team in delivering strong outcomes.`,
    '',
    'Thank you for your consideration,',
    reqUserNameFallback(profile)
  ].join('\n');

const reqUserNameFallback = (_profile) => 'Candidate';

exports.getJobs = async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 10), 50);
    const skip = (page - 1) * limit;
    const q = req.query.q;
    const role = req.query.role;
    const location = req.query.location;

    const filter = { user: req.user._id };
    if (role) {
      filter.title = { $regex: role, $options: 'i' };
    }
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { company: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    const total = await Job.countDocuments(filter);
    const jobs = await Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const profile = await Profile.findOne({ user: req.user._id });
    const jobsWithMatch = jobs.map((job) => ({
      ...job.toObject(),
      matchScore: calculateMatchScore(job, profile)
    }));

    return sendSuccess(res, {
      message: 'Fetched jobs',
      data: jobsWithMatch,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
        hasNextPage: skip + jobs.length < total,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to fetch jobs', [error.message]));
  }
};

exports.ingestJobs = async (req, res, next) => {
  try {
    const source = req.body.source || 'remotive';
    const role = req.body.role || '';
    const location = req.body.location || '';
    const limit = req.body.limit ? Number(req.body.limit) : 20;

    const incomingJobs = await ingestJobs({ source, role, location, limit });
    const upserted = [];

    for (const job of incomingJobs) {
      const saved = await Job.findOneAndUpdate(
        { user: req.user._id, sourceUrl: job.sourceUrl },
        { ...job, user: req.user._id },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      upserted.push(saved);
    }

    return sendSuccess(res, {
      message: 'Jobs ingested',
      data: upserted,
      meta: { count: upserted.length, source }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to ingest jobs', [error.message]));
  }
};

exports.createJob = async (req, res, next) => {
  try {
    const job = await Job.create({
      ...req.body,
      requiredSkills: Array.isArray(req.body.requiredSkills) ? req.body.requiredSkills : [],
      user: req.user._id
    });

    return sendSuccess(res, { statusCode: 201, message: 'Job created', data: job });
  } catch (error) {
    return next(new ApiError(400, 'Failed to create job', [error.message]));
  }
};

exports.updateJob = async (req, res, next) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        ...req.body,
        requiredSkills: Array.isArray(req.body.requiredSkills) ? req.body.requiredSkills : req.body.requiredSkills
      },
      { new: true, runValidators: true }
    );

    if (!job) {
      return next(new ApiError(404, 'Job not found'));
    }

    return sendSuccess(res, { message: 'Job updated', data: job });
  } catch (error) {
    return next(new ApiError(400, 'Failed to update job', [error.message]));
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return next(new ApiError(404, 'Job not found'));
    }
    return sendSuccess(res, { message: 'Job deleted', data: null, meta: null });
  } catch (error) {
    return next(new ApiError(500, 'Failed to delete job', [error.message]));
  }
};

exports.generatePackage = async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return next(new ApiError(404, 'Job not found'));
    }

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return next(new ApiError(400, 'Profile is required before generating a package'));
    }

    const tailoredResume = buildTailoredResume(job, profile);
    const coverLetter = buildCoverLetter(job, profile);

    return sendSuccess(res, {
      message: 'Generated application package',
      data: {
        jobId: job._id,
        tailoredResume,
        coverLetter
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to generate package', [error.message]));
  }
};

exports.downloadPackage = async (req, res, next) => {
  try {
    const type = req.query.type || 'resume';
    const format = req.query.format || 'pdf';

    const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return next(new ApiError(404, 'Job not found'));
    }

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return next(new ApiError(400, 'Profile is required before generating a package'));
    }

    const tailoredResume = buildTailoredResume(job, profile);
    const coverLetter = buildCoverLetter(job, profile);
    const content = type === 'cover' ? coverLetter : tailoredResume;
    const filename = `${job.title}-${type}.${format}`.replace(/\s+/g, '-').toLowerCase();

    if (format === 'txt') {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send(content);
    }

    const buffer = await generatePdfBuffer(
      type === 'cover' ? 'Cover Letter' : 'Tailored Resume',
      content
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (error) {
    return next(new ApiError(500, 'Failed to download package', [error.message]));
  }
};

exports.submitJobApplication = async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, user: req.user._id });
    if (!job) {
      return next(new ApiError(404, 'Job not found'));
    }

    const profile = await Profile.findOne({ user: req.user._id });
    const coverLetter = req.body.coverLetter || buildCoverLetter(job, profile || {});

    const application = await Application.create({
      user: req.user._id,
      company: job.company,
      position: job.title,
      jobDescription: job.description || `${job.title} at ${job.company}`,
      jobUrl: job.sourceUrl || '',
      status: 'applied',
      coverLetter
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Application submitted',
      data: application
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to submit application', [error.message]));
  }
};
