class BaseIntegration {
  constructor(name) {
    this.name = name;
  }

  getAuthUrl(userId) {
    throw new Error('getAuthUrl must be implemented');
  }

  async handleCallback(code, userId) {
    throw new Error('handleCallback must be implemented');
  }

  async executeAction(actionName, payload, decryptedTokens) {
    throw new Error('executeAction must be implemented');
  }

  async checkStatus(decryptedTokens) {
    throw new Error('checkStatus must be implemented');
  }
}

module.exports = BaseIntegration;

