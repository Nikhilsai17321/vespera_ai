const BaseIntegration = require('./baseIntegration');

class GoogleSheetsIntegration extends BaseIntegration {
  constructor() {
    super('google-sheets');
  }

  getAuthUrl(userId) {
    const redirectUri = encodeURIComponent(`http://localhost:5000/api/integrations/oauth/google-sheets/callback`);
    return `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=mock_sheets_client_id&redirect_uri=${redirectUri}&scope=https://www.googleapis.com/auth/spreadsheets&state=${userId}`;
  }

  async handleCallback(code, userId) {
    return {
      accessToken: `mock_sheets_access_token_${Date.now()}`,
      refreshToken: `mock_sheets_refresh_token_${Date.now()}`,
      expiresAt: new Date(Date.now() + 3600 * 1000).toISOString()
    };
  }

  async executeAction(actionName, payload, decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      const err = new Error('Google Sheets integration credentials missing or invalid');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    const spreadsheetId = payload.spreadsheetId || 'default_sheet_id';
    const range = payload.range || 'Sheet1!A:E';
    console.log(`[GoogleSheetsIntegration] Appending row to sheet ${spreadsheetId} at ${range}`);
    return { success: true, updatedRange: range, updatedRows: 1, status: 'appended' };
  }

  async checkStatus(decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      return { isConnected: false, reason: 'INTEGRATION_NOT_CONNECTED' };
    }
    return { isConnected: true, provider: 'google-sheets', status: 'active' };
  }
}

module.exports = new GoogleSheetsIntegration();

