const APPLICATION_STATUSES = ['saved', 'applied', 'interviewing', 'offered', 'rejected', 'accepted'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const respondValidationError = (res, errors) =>
  res.status(400).json({
    message: 'Validation failed',
    errors
  });

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!isNonEmptyString(name)) errors.push('name is required');
  if (!isNonEmptyString(email) || !email.includes('@')) errors.push('valid email is required');
  if (!isNonEmptyString(password) || password.length < 6) errors.push('password must be at least 6 characters');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!isNonEmptyString(email) || !email.includes('@')) errors.push('valid email is required');
  if (!isNonEmptyString(password)) errors.push('password is required');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateApplicationPayload = (req, res, next) => {
  const { company, position, jobDescription, status } = req.body;
  const errors = [];

  if (!isNonEmptyString(company)) errors.push('company is required');
  if (!isNonEmptyString(position)) errors.push('position is required');
  if (!isNonEmptyString(jobDescription)) errors.push('jobDescription is required');
  if (status && !APPLICATION_STATUSES.includes(status)) errors.push('status is invalid');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateApplicationUpdatePayload = (req, res, next) => {
  const { status } = req.body;
  if (status && !APPLICATION_STATUSES.includes(status)) {
    return respondValidationError(res, ['status is invalid']);
  }
  next();
};

const validateResumeCreatePayload = (req, res, next) => {
  const { title, professionalSummary } = req.body;
  const errors = [];

  if (title !== undefined && !isNonEmptyString(title)) errors.push('title must be a non-empty string');
  if (!isNonEmptyString(professionalSummary)) errors.push('professionalSummary is required');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateResumeUpdatePayload = (req, res, next) => {
  const { title, professionalSummary } = req.body;
  const errors = [];

  if (title !== undefined && !isNonEmptyString(title)) errors.push('title must be a non-empty string');
  if (professionalSummary !== undefined && !isNonEmptyString(professionalSummary)) {
    errors.push('professionalSummary is required');
  }

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateTailorPayload = (req, res, next) => {
  const { resumeText, jobDescription } = req.body;
  const errors = [];

  if (!isNonEmptyString(resumeText)) errors.push('resumeText is required');
  if (!isNonEmptyString(jobDescription)) errors.push('jobDescription is required');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateProfilePayload = (req, res, next) => {
  const { targetRole, skills, yearsExperience, preferredLocations, resumeText, summary } = req.body;
  const errors = [];

  if (targetRole !== undefined && !isNonEmptyString(targetRole)) errors.push('targetRole must be a non-empty string');
  if (skills !== undefined && !Array.isArray(skills)) errors.push('skills must be an array');
  if (yearsExperience !== undefined && Number.isNaN(Number(yearsExperience))) errors.push('yearsExperience must be a number');
  if (preferredLocations !== undefined && !Array.isArray(preferredLocations)) errors.push('preferredLocations must be an array');
  if (resumeText !== undefined && typeof resumeText !== 'string') errors.push('resumeText must be a string');
  if (summary !== undefined && typeof summary !== 'string') errors.push('summary must be a string');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateJobPayload = (req, res, next) => {
  const { title, company, description, requiredSkills } = req.body;
  const errors = [];

  if (!isNonEmptyString(title)) errors.push('title is required');
  if (!isNonEmptyString(company)) errors.push('company is required');
  if (description !== undefined && typeof description !== 'string') errors.push('description must be a string');
  if (requiredSkills !== undefined && !Array.isArray(requiredSkills)) errors.push('requiredSkills must be an array');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateJobUpdatePayload = (req, res, next) => {
  const { title, company, description, requiredSkills } = req.body;
  const errors = [];

  if (title !== undefined && !isNonEmptyString(title)) errors.push('title must be a non-empty string');
  if (company !== undefined && !isNonEmptyString(company)) errors.push('company must be a non-empty string');
  if (description !== undefined && typeof description !== 'string') errors.push('description must be a string');
  if (requiredSkills !== undefined && !Array.isArray(requiredSkills)) errors.push('requiredSkills must be an array');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

const validateJobIngestPayload = (req, res, next) => {
  const { source, role, location, limit } = req.body;
  const errors = [];

  if (source && !['remotive', 'adzuna'].includes(source)) errors.push('source must be remotive or adzuna');
  if (role !== undefined && typeof role !== 'string') errors.push('role must be a string');
  if (location !== undefined && typeof location !== 'string') errors.push('location must be a string');
  if (limit !== undefined && Number.isNaN(Number(limit))) errors.push('limit must be a number');

  if (errors.length) return respondValidationError(res, errors);
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateApplicationPayload,
  validateApplicationUpdatePayload,
  validateResumeCreatePayload,
  validateResumeUpdatePayload,
  validateTailorPayload,
  validateProfilePayload,
  validateJobPayload,
  validateJobUpdatePayload,
  validateJobIngestPayload
};
