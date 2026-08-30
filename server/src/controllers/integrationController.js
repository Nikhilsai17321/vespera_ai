const integrationService = require('../services/integrationService');

const listIntegrations = async (req, res) => {
  try {
    const data = await integrationService.getUserIntegrations(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getStatus = async (req, res) => {
  try {
    const data = await integrationService.getProviderHealthStatus(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const startOAuth = (req, res) => {
  try {
    const { provider } = req.params;
    const url = integrationService.getOAuthStartUrl(provider, req.user._id);
    return res.status(200).json({ success: true, url });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const handleCallback = async (req, res) => {
  try {
    const { provider } = req.params;
    const { code, state } = req.query;
    const userId = state || req.user._id;
    await integrationService.processOAuthCallback(provider, code || 'mock_code', userId);
    return res.redirect(`http://localhost:3000/integrations?status=connected&provider=${provider}`);
  } catch (error) {
    return res.redirect(`http://localhost:3000/integrations?status=error&message=${encodeURIComponent(error.message)}`);
  }
};

const oauthError = (req, res) => {
  return res.status(400).json({ success: false, error: req.query.message || 'OAuth authentication failed' });
};

const saveManual = async (req, res) => {
  try {
    const { provider, credentials } = req.body;
    if (!provider || !credentials) {
      return res.status(400).json({ success: false, error: 'Provider and credentials are required' });
    }
    const data = await integrationService.saveManualCredentials(req.user._id, provider, credentials);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  listIntegrations,
  getStatus,
  startOAuth,
  handleCallback,
  oauthError,
  saveManual
};

