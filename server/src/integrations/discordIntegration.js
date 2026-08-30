const BaseIntegration = require('./baseIntegration');

class DiscordIntegration extends BaseIntegration {
  constructor() {
    super('discord');
  }

  getAuthUrl(userId) {
    const redirectUri = encodeURIComponent(`http://localhost:5000/api/integrations/oauth/discord/callback`);
    return `https://discord.com/api/oauth2/authorize?client_id=mock_discord_client_id&redirect_uri=${redirectUri}&response_type=code&scope=bot,messages.read&state=${userId}`;
  }

  async handleCallback(code, userId) {
    return {
      accessToken: `mock_discord_bot_token_${Date.now()}`,
      guildId: '123456789',
      expiresAt: new Date(Date.now() + 86400 * 1000).toISOString()
    };
  }

  async executeAction(actionName, payload, decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      const err = new Error('Discord integration credentials missing or invalid');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    const channel = payload.channel || 'general';
    const content = payload.content || payload.message || 'Notification from Agentflow_AI';
    console.log(`[DiscordIntegration] Posting to Discord channel ${channel}: "${content}"`);
    return { success: true, id: `discord_msg_${Date.now()}`, channel, content, status: 'sent' };
  }

  async checkStatus(decryptedTokens) {
    if (!decryptedTokens || !decryptedTokens.accessToken) {
      return { isConnected: false, reason: 'INTEGRATION_NOT_CONNECTED' };
    }
    return { isConnected: true, provider: 'discord', status: 'active' };
  }
}

module.exports = new DiscordIntegration();

