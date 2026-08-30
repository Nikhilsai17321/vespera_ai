const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const env = require('../config/env');
const { runOrchestrator } = require('../agents/orchestrator');

let executionQueue = null;
let isRedisAvailable = false;

try {
  const connection = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableOfflineQueue: false,
    connectTimeout: 1000,
    retryStrategy: () => null // Disable repeated connection retry logs when offline
  });

  connection.on('connect', () => {
    console.log('[Queue] Connected to Redis for BullMQ');
    isRedisAvailable = true;
  });

  connection.on('error', () => {
    isRedisAvailable = false;
  });

  executionQueue = new Queue('workflowExecutions', { connection });

  new Worker(
    'workflowExecutions',
    async (job) => {
      const { executionId, userId } = job.data;
      await runOrchestrator(executionId, userId);
    },
    { connection }
  );
} catch (error) {
  isRedisAvailable = false;
}

const addExecutionJob = async (executionId, userId) => {
  if (isRedisAvailable && executionQueue) {
    try {
      await executionQueue.add('executeWorkflow', { executionId, userId });
      return;
    } catch (err) {}
  }

  // Async in-memory worker fallback
  setImmediate(async () => {
    try {
      await runOrchestrator(executionId, userId);
    } catch (err) {
      console.error('[Queue] In-memory orchestrator execution error:', err.message);
    }
  });
};

module.exports = {
  addExecutionJob
};

