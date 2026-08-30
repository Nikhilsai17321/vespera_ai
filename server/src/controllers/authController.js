const { validationResult } = require('express-validator');
const authService = require('../services/authService');

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, password, role } = req.body;
    const data = await authService.registerUser({ name, email, password, role });
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { email, password } = req.body;
    const data = await authService.loginUser({ email, password });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(401).json({ success: false, error: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const data = await authService.getUserProfile(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe
};

