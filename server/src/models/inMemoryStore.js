// In-memory data fallback store for offline/local development without MongoDB
class InMemoryStore {
  constructor() {
    this.users = [];
    this.workflows = [];
    this.executions = [];
    this.executionLogs = [];
    this.integrations = [];
    this.notifications = [];
    this.agentMemories = [];
    this.idCounter = 1000;
  }

  generateId() {
    this.idCounter += 1;
    return `mem_${Date.now()}_${this.idCounter}`;
  }
}

const store = new InMemoryStore();
module.exports = store;

