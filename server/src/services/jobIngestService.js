const ApiError = require('../utils/apiError');

const normalizeText = (value) => String(value || '').trim();

const ingestFromRemotive = async ({ role, location, limit }) => {
  const params = new URLSearchParams();
  if (role) params.set('search', role);
  if (location) params.set('location', location);
  const url = `https://remotive.com/api/remote-jobs?${params.toString()}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError(502, 'Failed to fetch Remotive jobs');
  }

  const data = await response.json();
  const jobs = (data.jobs || []).slice(0, limit || 20).map((job) => ({
    externalId: String(job.id),
    source: 'remotive',
    title: normalizeText(job.title),
    company: normalizeText(job.company_name),
    description: normalizeText(job.description || ''),
    location: normalizeText(job.candidate_required_location || 'Remote'),
    sourceUrl: normalizeText(job.url),
    requiredSkills: Array.isArray(job.tags) ? job.tags : [],
    employmentType: normalizeText(job.job_type || ''),
    remote: true,
    publishedAt: job.publication_date ? new Date(job.publication_date) : undefined
  }));

  return jobs;
};

const ingestFromAdzuna = async ({ role, location, limit }) => {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  const country = process.env.ADZUNA_COUNTRY || 'us';
  if (!appId || !appKey) {
    throw new ApiError(400, 'Adzuna credentials are missing. Set ADZUNA_APP_ID and ADZUNA_APP_KEY.');
  }

  const params = new URLSearchParams();
  if (role) params.set('what', role);
  if (location) params.set('where', location);
  params.set('results_per_page', String(limit || 20));
  params.set('content-type', 'application/json');
  const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?app_id=${appId}&app_key=${appKey}&${params.toString()}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError(502, 'Failed to fetch Adzuna jobs');
  }

  const data = await response.json();
  const jobs = (data.results || []).map((job) => ({
    externalId: String(job.id),
    source: 'adzuna',
    title: normalizeText(job.title),
    company: normalizeText(job.company?.display_name || ''),
    description: normalizeText(job.description || ''),
    location: normalizeText(job.location?.display_name || ''),
    sourceUrl: normalizeText(job.redirect_url || ''),
    requiredSkills: [],
    employmentType: normalizeText(job.contract_time || ''),
    remote: false,
    publishedAt: job.created ? new Date(job.created) : undefined,
    salaryMin: job.salary_min || 0,
    salaryMax: job.salary_max || 0
  }));

  return jobs;
};

const ingestJobs = async ({ source, role, location, limit }) => {
  if (source === 'adzuna') {
    return ingestFromAdzuna({ role, location, limit });
  }
  return ingestFromRemotive({ role, location, limit });
};

module.exports = { ingestJobs };
