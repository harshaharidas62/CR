const { validationResult } = require('express-validator');
const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');

const formatUserResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  username: user.username || '',
  email: user.email,
  role: user.role,
  avatar: user.avatar || '',
  createdAt: user.createdAt,
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
        data: null,
      });
    }

    const { firstName, lastName, username, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username ? username.trim().toLowerCase() : undefined;

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
        data: null,
      });
    }

    if (normalizedUsername) {
      const existingUsername = await User.findOne({ username: normalizedUsername });
      if (existingUsername) {
        return res.status(409).json({
          success: false,
          message: 'This username is already taken.',
          data: null,
        });
      }
    }

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(normalizedUsername ? { username: normalizedUsername } : {}),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: formatUserResponse(user),
        token,
        accessToken: token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
        data: null,
      });
    }

    const { email, username, password } = req.body;
    const identifier = (email || username || '').trim().toLowerCase();

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email/username and password.',
        data: null,
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: formatUserResponse(user),
        token,
        accessToken: token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'User profile fetched successfully',
    data: formatUserResponse(req.user),
  });
};

// @desc    Logout current user (client clears JWT token)
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = async (_req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
};
