const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Application = require('../models/Application');

jest.mock('../models/User');
jest.mock('../models/Application');

describe('Applications routes', () => {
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

  it('lists applications', async () => {
    Application.countDocuments.mockResolvedValue(1);
    const chain = {
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnValue([{ _id: 'a1', company: 'Acme', position: 'Engineer', status: 'applied' }])
    };
    Application.find.mockReturnValue({
      sort: jest.fn().mockReturnValue(chain)
    });

    const response = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Fetched applications');
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta).toMatchObject({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('supports pagination and filtering query params', async () => {
    Application.countDocuments.mockResolvedValue(3);
    const chain = {
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnValue([{ _id: 'a2', company: 'Acme', position: 'Engineer', status: 'applied' }])
    };
    const sort = jest.fn().mockReturnValue(chain);
    Application.find.mockReturnValue({ sort });

    const response = await request(app)
      .get('/api/applications?page=2&limit=1&status=applied&q=acme')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Application.find).toHaveBeenCalledWith({
      user: 'u1',
      status: 'applied',
      $or: [
        { company: { $regex: 'acme', $options: 'i' } },
        { position: { $regex: 'acme', $options: 'i' } },
        { jobDescription: { $regex: 'acme', $options: 'i' } }
      ]
    });
    expect(chain.skip).toHaveBeenCalledWith(1);
    expect(chain.limit).toHaveBeenCalledWith(1);
    expect(response.body.meta).toMatchObject({ page: 2, limit: 1, total: 3, totalPages: 3 });
  });

  it('rejects list when token is missing', async () => {
    const response = await request(app).get('/api/applications');
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, no token provided');
  });

  it('creates an application', async () => {
    Application.create.mockResolvedValue({
      _id: 'a1',
      user: 'u1',
      company: 'Acme',
      position: 'Engineer',
      jobDescription: 'Build things'
    });

    const response = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme',
        position: 'Engineer',
        jobDescription: 'Build things'
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Application created');
    expect(response.body.data.company).toBe('Acme');
  });

  it('rejects invalid create payload', async () => {
    const response = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: '',
        position: '',
        jobDescription: ''
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('company is required');
  });

  it('updates an application', async () => {
    Application.findOneAndUpdate.mockResolvedValue({
      _id: 'a1',
      status: 'interviewing'
    });

    const response = await request(app)
      .put('/api/applications/a1')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'interviewing' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Application updated');
    expect(response.body.data.status).toBe('interviewing');
  });

  it('rejects invalid status on update payload', async () => {
    const response = await request(app)
      .put('/api/applications/a1')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'bad-status' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('status is invalid');
  });

  it('returns 404 when updating missing application', async () => {
    Application.findOneAndUpdate.mockResolvedValue(null);

    const response = await request(app)
      .put('/api/applications/missing-id')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'rejected' });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Application not found');
  });

  it('deletes an application', async () => {
    Application.findOneAndDelete.mockResolvedValue({ _id: 'a1' });

    const response = await request(app)
      .delete('/api/applications/a1')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Application deleted');
  });

  it('returns 404 when deleting missing application', async () => {
    Application.findOneAndDelete.mockResolvedValue(null);

    const response = await request(app)
      .delete('/api/applications/missing-id')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Application not found');
  });
});
