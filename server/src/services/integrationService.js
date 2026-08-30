const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const Integration = require('../models/Integration');
const { encryptTokens, decryptTokens } = require('../utils/cryptoUtils');

const gmailIntegration = require('../integrations/gmailIntegration');
const slackIntegration = require('../integrations/slackIntegration');
const discordIntegration = require('../integrations/discordIntegration');
const googleSheetsIntegration = require('../integrations/googleSheetsIntegration');

const getIntegrationInstance = (provider) => {
  switch (provider) {
    case 'gmail': return gmailIntegration;
    case 'slack': return slackIntegration;
    case 'discord': return discordIntegration;
    case 'google-sheets': return googleSheetsIntegration;
    default:
      throw new Error(`Unsupported integration provider: ${provider}`);
  }
};

const getUserIntegrations = async (userId) => {
  const providers = ['gmail', 'slack', 'discord', 'google-sheets'];

  if (isFallback()) {
    return providers.map(p => {
      const found = inMemoryStore.integrations.find(i => String(i.owner) === String(userId) && i.provider === p);
      return {
        provider: p,
        isConnected: found ? Boolean(found.isConnected) : false,
        updatedAt: found ? found.updatedAt : null
      };
    });
  }

  const existing = await Integration.find({ owner: userId });
  return providers.map(p => {
    const found = existing.find(i => i.provider === p);
    return {
      provider: p,
      isConnected: found ? Boolean(found.isConnected) : false,
      updatedAt: found ? found.updatedAt : null
    };
  });
};

const getOAuthStartUrl = (provider, userId) => {
  const instance = getIntegrationInstance(provider);
  return instance.getAuthUrl(userId);
};

const processOAuthCallback = async (provider, code, userId) => {
  const instance = getIntegrationInstance(provider);
  const tokenData = await instance.handleCallback(code, userId);
  const encrypted = encryptTokens(tokenData);

  if (isFallback()) {
    const idx = inMemoryStore.integrations.findIndex(i => String(i.owner) === String(userId) && i.provider === provider);
    const item = {
      _id: idx !== -1 ? inMemoryStore.integrations[idx]._id : inMemoryStore.generateId(),
      owner: userId,
      provider,
      isConnected: true,
      encryptedTokens: encrypted,
      updatedAt: new Date()
    };
    if (idx !== -1) inMemoryStore.integrations[idx] = item;
    else inMemoryStore.integrations.push(item);
    return item;
  }

  let integration = await Integration.findOne({ owner: userId, provider });
  if (!integration) {
    integration = new Integration({ owner: userId, provider });
  }
  integration.isConnected = true;
  integration.encryptedTokens = encrypted;
  await integration.save();
  return integration;
};

const saveManualCredentials = async (userId, provider, credentialsObj) => {
  const encrypted = encryptTokens(credentialsObj);

  if (isFallback()) {
    const idx = inMemoryStore.integrations.findIndex(i => String(i.owner) === String(userId) && i.provider === provider);
    const item = {
      _id: idx !== -1 ? inMemoryStore.integrations[idx]._id : inMemoryStore.generateId(),
      owner: userId,
      provider,
      isConnected: true,
      encryptedTokens: encrypted,
      updatedAt: new Date()
    };
    if (idx !== -1) inMemoryStore.integrations[idx] = item;
    else inMemoryStore.integrations.push(item);
    return item;
  }

  let integration = await Integration.findOne({ owner: userId, provider });
  if (!integration) {
    integration = new Integration({ owner: userId, provider });
  }
  integration.isConnected = true;
  integration.encryptedTokens = encrypted;
  await integration.save();
  return integration;
};

const executeIntegrationAction = async (userId, provider, actionName, payload) => {
  const instance = getIntegrationInstance(provider);
  
  let encryptedTokens = '';
  if (isFallback()) {
    const found = inMemoryStore.integrations.find(i => String(i.owner) === String(userId) && i.provider === provider);
    if (found) encryptedTokens = found.encryptedTokens;
  } else {
    const found = await Integration.findOne({ owner: userId, provider });
    if (found) encryptedTokens = found.encryptedTokens;
  }

  const decrypted = decryptTokens(encryptedTokens);
  return await instance.executeAction(actionName, payload, decrypted);
};

const getProviderHealthStatus = async (userId) => {
  const providers = ['gmail', 'slack', 'discord', 'google-sheets'];
  const healthResults = {};

  for (const p of providers) {
    const instance = getIntegrationInstance(p);
    let encryptedTokens = '';
    if (isFallback()) {
      const found = inMemoryStore.integrations.find(i => String(i.owner) === String(userId) && i.provider === p);
      if (found) encryptedTokens = found.encryptedTokens;
    } else {
      const found = await Integration.findOne({ owner: userId, provider: p });
      if (found) encryptedTokens = found.encryptedTokens;
    }
    const decrypted = decryptTokens(encryptedTokens);
    healthResults[p] = await instance.checkStatus(decrypted);
  }

  return healthResults;
};

module.exports = {
  getUserIntegrations,
  getOAuthStartUrl,
  processOAuthCallback,
  saveManualCredentials,
  executeIntegrationAction,
  getProviderHealthStatus
};

