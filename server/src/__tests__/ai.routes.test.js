const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');

jest.mock('../models/User');

describe('AI routes', () => {
  let token;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        name: 'Test User',
        email: 'test@example.com'
      })
    });
  });

  it('tailors resume with valid token', async () => {
    const response = await request(app)
      .post('/api/ai/tailor')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resumeText: 'Built API integrations and improved platform reliability.',
        jobDescription: 'Looking for backend engineer with API, Node.js, and reliability experience.'
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Tailored resume generated');
    expect(response.body.data.tailoredResume).toContain('Tailored Resume Draft');
    expect(Array.isArray(response.body.data.suggestions)).toBe(true);
    expect(response.body.meta).toBeNull();
  });

  it('rejects invalid tailor payload with token', async () => {
    const response = await request(app)
      .post('/api/ai/tailor')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resumeText: '',
        jobDescription: ''
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('resumeText is required');
  });

  it('rejects tailor request without token', async () => {
    const response = await request(app).post('/api/ai/tailor').send({
      resumeText: 'Some resume text',
      jobDescription: 'Some job description'
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, no token provided');
  });
});
