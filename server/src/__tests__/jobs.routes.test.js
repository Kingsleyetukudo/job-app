const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Profile = require('../models/Profile');
const User = require('../models/User');

jest.mock('../models/User');
jest.mock('../models/Job');
jest.mock('../models/Profile');
jest.mock('../models/Application');
global.fetch = jest.fn();

describe('Jobs routes', () => {
  let token;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch.mockReset();
    token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        name: 'Test User',
        email: 'test@example.com'
      })
    });
  });

  it('lists jobs with match scores', async () => {
    Job.countDocuments.mockResolvedValue(1);
    Job.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([
          {
            _id: 'j1',
            title: 'Backend Engineer',
            company: 'Acme',
            requiredSkills: ['node.js'],
            toObject: function () {
              return {
                _id: this._id,
                title: this.title,
                company: this.company,
                requiredSkills: this.requiredSkills
              };
            }
          }
        ])
      })
    });
    Profile.findOne.mockResolvedValue({
      targetRole: 'Backend Engineer',
      skills: ['Node.js'],
      preferredLocations: []
    });

    const response = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Fetched jobs');
    expect(response.body.data[0].matchScore).toBeGreaterThan(0);
  });

  it('creates a job', async () => {
    Job.create.mockResolvedValue({
      _id: 'j1',
      title: 'Backend Engineer',
      company: 'Acme'
    });

    const response = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Backend Engineer',
        company: 'Acme'
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Job created');
    expect(response.body.data.company).toBe('Acme');
  });

  it('ingests jobs from Remotive', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        jobs: [
          {
            id: 1,
            title: 'Full Stack Engineer',
            company_name: 'Acme',
            description: 'Role',
            candidate_required_location: 'Remote',
            url: 'https://example.com/job/1',
            tags: ['Node.js'],
            job_type: 'full_time',
            publication_date: '2024-01-01T00:00:00'
          }
        ]
      })
    });
    Job.findOneAndUpdate.mockResolvedValue({
      _id: 'j1',
      title: 'Full Stack Engineer',
      company: 'Acme'
    });

    const response = await request(app)
      .post('/api/jobs/ingest')
      .set('Authorization', `Bearer ${token}`)
      .send({ source: 'remotive', role: 'engineer', location: 'remote', limit: 1 });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Jobs ingested');
    expect(response.body.data).toHaveLength(1);
  });

  it('generates application package', async () => {
    Job.findOne.mockResolvedValue({
      _id: 'j1',
      title: 'Backend Engineer',
      company: 'Acme',
      requiredSkills: ['node.js']
    });
    Profile.findOne.mockResolvedValue({
      targetRole: 'Backend Engineer',
      skills: ['Node.js'],
      summary: 'Summary',
      resumeText: 'Resume'
    });

    const response = await request(app)
      .post('/api/jobs/j1/generate-package')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Generated application package');
    expect(response.body.data.coverLetter).toBeTruthy();
  });

  it('submits job application to tracker', async () => {
    Job.findOne.mockResolvedValue({
      _id: 'j1',
      title: 'Backend Engineer',
      company: 'Acme',
      description: 'Role'
    });
    Profile.findOne.mockResolvedValue({
      targetRole: 'Backend Engineer',
      skills: ['Node.js']
    });
    Application.create.mockResolvedValue({
      _id: 'a1',
      company: 'Acme',
      position: 'Backend Engineer',
      status: 'applied'
    });

    const response = await request(app)
      .post('/api/jobs/j1/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Application submitted');
    expect(response.body.data.status).toBe('applied');
  });
});
