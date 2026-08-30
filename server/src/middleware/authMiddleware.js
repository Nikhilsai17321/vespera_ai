const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    
    if (isFallback()) {
      const user = inMemoryStore.users.find(u => String(u._id) === String(decoded.id));
      if (!user) {
        return res.status(401).json({ success: false, error: 'User not found in memory store' });
      }
      req.user = user;
    } else {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, error: 'User no longer exists' });
      }
      req.user = user;
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Not authorized, invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: `User role ${req.user.role} is unauthorized to access this resource` });
    }
    next();
  };
};

module.exports = { protect, authorize };

