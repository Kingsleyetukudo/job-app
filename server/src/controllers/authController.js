const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/apiError');
const { sendSuccess, sendMessage } = require('../utils/response');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new ApiError(400, 'User already exists'));
    }

    // Create user
    const user = await User.create({
      email,
      password,
      name
    });

    // Generate token
    const token = generateToken(user._id);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registered successfully',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email
        },
        token
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to register user', [error.message]));
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid credentials'));
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return next(new ApiError(401, 'Invalid credentials'));
    }

    // Generate token
    const token = generateToken(user._id);

    return sendSuccess(res, {
      message: 'Logged in successfully',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email
        },
        token
      }
    });
  } catch (error) {
    return next(new ApiError(500, 'Failed to log in user', [error.message]));
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
exports.logout = async (_req, res) => {
  return sendMessage(res, 'Logged out successfully');
};

// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  return sendSuccess(res, { message: 'Fetched current user', data: req.user });
};
