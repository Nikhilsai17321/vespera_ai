const BaseIntegration = require('./baseIntegration');

class GmailIntegration extends BaseIntegration {
  constructor() {
    super('gmail');
  }

  getAuthUrl(userId) {
    const redirectUri = encodeURIComponent(`http://localhost:5000/api/integrations/oauth/gmail/callback`);
    return `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=mock_gmail_client_id&redirect_uri=${redirectUri}&scope=https://www.googleapis.com/auth/gmail.send&state=${userId}`;
  }

  async handleCallback(code, userId) {
    return {
      accessToken: `mock_gmail_access_token_${Date.now()}`,
      refreshToken: `mock_gmail_refresh_token_${Date.now()}`,
      expiresAt: new Date(Date.now() + 3600 * 1000).toISOString()
    };
  }

  async executeAction(actionName, payload, decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      const err = new Error('Gmail integration credentials missing or invalid');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    if (actionName === 'send_email' || actionName === 'sendEmail') {
      const to = payload.to || 'recipient@example.com';
      const subject = payload.subject || 'Agentflow_AI Notification';
      const body = payload.body || payload.message || 'Execution completed.';
      console.log(`[GmailIntegration] Sending email to ${to} with subject "${subject}"`);
      return { success: true, messageId: `msg_${Date.now()}`, to, subject, status: 'sent' };
    }

    return { success: true, result: 'Gmail action simulated successfully' };
  }

  async checkStatus(decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      return { isConnected: false, reason: 'INTEGRATION_NOT_CONNECTED' };
    }
    return { isConnected: true, provider: 'gmail', status: 'active' };
  }
}

module.exports = new GmailIntegration();

