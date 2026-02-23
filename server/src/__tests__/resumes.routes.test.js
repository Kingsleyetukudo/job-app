const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Resume = require('../models/Resume');

jest.mock('../models/User');
jest.mock('../models/Resume');

describe('Resumes routes', () => {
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

  it('lists resumes', async () => {
    Resume.countDocuments.mockResolvedValue(1);
    const chain = {
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnValue([{ _id: 'r1', title: 'Master Resume', professionalSummary: 'Summary' }])
    };
    Resume.find.mockReturnValue({
      sort: jest.fn().mockReturnValue(chain)
    });

    const response = await request(app)
      .get('/api/resumes')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Fetched resumes');
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta).toMatchObject({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('supports pagination and search query params', async () => {
    Resume.countDocuments.mockResolvedValue(2);
    const chain = {
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnValue([{ _id: 'r2', title: 'Frontend Resume', professionalSummary: 'React' }])
    };
    Resume.find.mockReturnValue({ sort: jest.fn().mockReturnValue(chain) });

    const response = await request(app)
      .get('/api/resumes?page=2&limit=1&q=front')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Resume.find).toHaveBeenCalledWith({
      user: 'u1',
      $or: [
        { title: { $regex: 'front', $options: 'i' } },
        { professionalSummary: { $regex: 'front', $options: 'i' } }
      ]
    });
    expect(chain.skip).toHaveBeenCalledWith(1);
    expect(chain.limit).toHaveBeenCalledWith(1);
    expect(response.body.meta).toMatchObject({ page: 2, limit: 1, total: 2, totalPages: 2 });
  });

  it('rejects list when token is missing', async () => {
    const response = await request(app).get('/api/resumes');
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, no token provided');
  });

  it('creates a resume', async () => {
    Resume.create.mockResolvedValue({
      _id: 'r1',
      user: 'u1',
      title: 'Master Resume',
      professionalSummary: 'Summary'
    });

    const response = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Master Resume',
        professionalSummary: 'Summary'
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Resume created');
    expect(response.body.data.title).toBe('Master Resume');
  });

  it('rejects invalid create payload', async () => {
    const response = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: '',
        professionalSummary: ''
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('title must be a non-empty string');
  });

  it('updates a resume', async () => {
    Resume.findOneAndUpdate.mockResolvedValue({
      _id: 'r1',
      title: 'Updated Resume'
    });

    const response = await request(app)
      .put('/api/resumes/r1')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Resume' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Resume updated');
    expect(response.body.data.title).toBe('Updated Resume');
  });

  it('rejects invalid update payload', async () => {
    const response = await request(app)
      .put('/api/resumes/r1')
      .set('Authorization', `Bearer ${token}`)
      .send({ professionalSummary: '' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('professionalSummary is required');
  });

  it('returns 404 when updating missing resume', async () => {
    Resume.findOneAndUpdate.mockResolvedValue(null);

    const response = await request(app)
      .put('/api/resumes/missing-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Nope' });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Resume not found');
  });

  it('deletes a resume', async () => {
    Resume.findOneAndDelete.mockResolvedValue({ _id: 'r1' });

    const response = await request(app)
      .delete('/api/resumes/r1')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Resume deleted');
  });

  it('returns 404 when deleting missing resume', async () => {
    Resume.findOneAndDelete.mockResolvedValue(null);

    const response = await request(app)
      .delete('/api/resumes/missing-id')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Resume not found');
  });
});
