const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const Profile = require('../models/Profile');
const User = require('../models/User');

jest.mock('../models/User');
jest.mock('../models/Profile');

describe('Profile routes', () => {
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

  it('creates a profile if missing', async () => {
    Profile.findOne.mockResolvedValue(null);
    Profile.create.mockResolvedValue({
      _id: 'p1',
      user: 'u1'
    });

    const response = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Fetched profile');
    expect(response.body.data._id).toBe('p1');
  });

  it('updates profile', async () => {
    Profile.findOneAndUpdate.mockResolvedValue({
      _id: 'p1',
      targetRole: 'Backend Engineer',
      skills: ['Node.js']
    });

    const response = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetRole: 'Backend Engineer',
        skills: ['Node.js'],
        yearsExperience: 5
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Profile updated');
    expect(response.body.data.targetRole).toBe('Backend Engineer');
  });
});
