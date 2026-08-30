const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
};

const registerUser = async ({ name, email, password, role = 'operator' }) => {
  const normalizedEmail = email.toLowerCase().trim();

  if (isFallback()) {
    const existing = inMemoryStore.users.find(u => u.email === normalizedEmail);
    if (existing) {
      throw new Error('User with this email already exists');
    }
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const newUser = {
      _id: inMemoryStore.generateId(),
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      lastLogin: new Date(),
      createdAt: new Date()
    };
    inMemoryStore.users.push(newUser);
    const token = generateToken(newUser._id);
    const { password: _, ...userWithoutPass } = newUser;
    return { user: userWithoutPass, token };
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new Error('User with this email already exists');
  }

  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role
  });

  const token = generateToken(user._id);
  const userObj = user.toObject();
  delete userObj.password;
  return { user: userObj, token };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  if (isFallback()) {
    const user = inMemoryStore.users.find(u => u.email === normalizedEmail);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }
    user.lastLogin = new Date();
    const token = generateToken(user._id);
    const { password: _, ...userWithoutPass } = user;
    return { user: userWithoutPass, token };
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id);
  const userObj = user.toObject();
  delete userObj.password;
  return { user: userObj, token };
};

const getUserProfile = async (userId) => {
  if (isFallback()) {
    const user = inMemoryStore.users.find(u => String(u._id) === String(userId));
    if (!user) throw new Error('User not found');
    const { password: _, ...userWithoutPass } = user;
    return userWithoutPass;
  }

  const user = await User.findById(userId).select('-password');
  if (!user) throw new Error('User not found');
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};

