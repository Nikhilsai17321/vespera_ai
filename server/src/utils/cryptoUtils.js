const crypto = require('crypto');
const env = require('../config/env');

const ALGORITHM = 'aes-256-gcm';

// Ensure 32-byte key buffer
const getKeyBuffer = () => {
  const secret = env.CREDENTIAL_ENCRYPTION_KEY || 'default_secret_32_bytes_long!!';
  return crypto.createHash('sha256').update(secret).digest();
};

const encryptTokens = (dataObj) => {
  try {
    const text = typeof dataObj === 'string' ? dataObj : JSON.stringify(dataObj);
    const iv = crypto.randomBytes(12);
    const key = getKeyBuffer();
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error('[Crypto] Encryption error:', error);
    throw new Error('Failed to encrypt integration credentials');
  }
};

const decryptTokens = (encryptedString) => {
  try {
    if (!encryptedString) return null;
    const parts = encryptedString.split(':');
    if (parts.length !== 3) return null;

    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encryptedText = parts[2];
    const key = getKeyBuffer();

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  } catch (error) {
    console.error('[Crypto] Decryption error:', error);
    return null;
  }
};

module.exports = {
  encryptTokens,
  decryptTokens
};

