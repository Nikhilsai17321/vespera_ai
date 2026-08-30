const BaseIntegration = require('./baseIntegration');

class SlackIntegration extends BaseIntegration {
  constructor() {
    super('slack');
  }

  getAuthUrl(userId) {
    const redirectUri = encodeURIComponent(`http://localhost:5000/api/integrations/oauth/slack/callback`);
    return `https://slack.com/oauth/v2/authorize?client_id=mock_slack_client_id&scope=chat:write,channels:read&redirect_uri=${redirectUri}&state=${userId}`;
  }

  async handleCallback(code, userId) {
    return {
      accessToken: `xoxb-mock-slack-token-${Date.now()}`,
      teamId: 'T12345678',
      expiresAt: new Date(Date.now() + 86400 * 1000).toISOString()
    };
  }

  async executeAction(actionName, payload, decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      const err = new Error('Slack integration credentials missing or invalid');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    const channel = payload.channel || '#general';
    const message = payload.message || payload.text || 'Notification from Agentflow_AI';
    console.log(`[SlackIntegration] Posting to channel ${channel}: "${message}"`);
    return { success: true, ts: `${Date.now()}`, channel, message, status: 'posted' };
  }

  async checkStatus(decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      return { isConnected: false, reason: 'INTEGRATION_NOT_CONNECTED' };
    }
    return { isConnected: true, provider: 'slack', status: 'active' };
  }
}

module.exports = new SlackIntegration();

