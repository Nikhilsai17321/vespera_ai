/**
 * Monitoring Agent
 * Emits timeline events and writes ExecutionLog entries.
 */
const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const ExecutionLog = require('../models/ExecutionLog');
const { emitExecutionEvent, emitNotification } = require('../config/socket');

const logAgentEvent = async ({ executionId, workflowId, nodeId, agent, level = 'info', message, metadata = {} }) => {
  const timestamp = new Date();

  const logPayload = {
    executionId,
    workflowId,
    nodeId,
    agent,
    level,
    message,
    metadata,
    createdAt: timestamp
  };

  if (isFallback()) {
    logPayload._id = inMemoryStore.generateId();
    inMemoryStore.executionLogs.push(logPayload);
  } else {
    try {
      await ExecutionLog.create(logPayload);
    } catch (err) {
      console.error('[Monitoring Agent] Error saving ExecutionLog:', err.message);
    }
  }

  // Stream event live via Socket.IO
  emitExecutionEvent(executionId, {
    executionId,
    workflowId,
    nodeId,
    agent,
    level,
    message,
    metadata,
    timestamp
  });

  return logPayload;
};

const notifyUser = async (userId, notificationData) => {
  emitNotification(userId, notificationData);
};

module.exports = {
  logAgentEvent,
  notifyUser
};

