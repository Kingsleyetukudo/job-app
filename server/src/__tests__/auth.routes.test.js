const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');

jest.mock('../models/User');

describe('Auth routes', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers a user', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'u1',
      name: 'Test User',
      email: 'test@example.com'
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Registered successfully');
    expect(response.body.data.user.email).toBe('test@example.com');
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.meta).toBeNull();
  });

  it('rejects invalid register payload', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'invalid-email',
      password: '123'
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('name is required');
  });

  it('rejects duplicate registration', async () => {
    User.findOne.mockResolvedValue({ _id: 'u-existing' });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Existing User',
      email: 'existing@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('User already exists');
  });

  it('logs in a user', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        name: 'Test User',
        email: 'test@example.com',
        comparePassword: jest.fn().mockResolvedValue(true)
      })
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged in successfully');
    expect(response.body.data.user.name).toBe('Test User');
    expect(response.body.data.token).toBeTruthy();
  });

  it('rejects invalid login credentials', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'wrong-password'
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid credentials');
  });

  it('rejects invalid login payload', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'no-at-sign',
      password: ''
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toContain('valid email is required');
  });

  it('returns current user with valid token', async () => {
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        name: 'Test User',
        email: 'test@example.com'
      })
    });

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Fetched current user');
    expect(response.body.data.email).toBe('test@example.com');
  });

  it('rejects /me request without token', async () => {
    const response = await request(app).get('/api/auth/me');
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Not authorized, no token provided');
  });

  it('logs out an authenticated user', async () => {
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        name: 'Test User',
        email: 'test@example.com'
      })
    });

    const response = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged out successfully');
  });
});
