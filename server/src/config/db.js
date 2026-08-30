const mongoose = require('mongoose');
const env = require('./env');

let isInMemoryFallback = false;

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);
    // Short timeout so if MongoDB isn't running, fallback triggers quickly without blocking startup
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`[Database] Connected to MongoDB: ${mongoose.connection.host}`);
    isInMemoryFallback = false;
  } catch (error) {
    console.warn(`[Database] MongoDB connection failed (${error.message}). Activating In-Memory Storage Fallback.`);
    isInMemoryFallback = true;
  }
};

const isFallback = () => isInMemoryFallback;

module.exports = {
  connectDB,
  isFallback
};

