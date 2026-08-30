const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const { addExecutionJob } = require('../queues/executionQueue');

const triggerExecution = async (userId, workflowId, inputs = {}) => {
  let workflow;
  if (isFallback()) {
    workflow = inMemoryStore.workflows.find(w => String(w._id) === String(workflowId) && String(w.owner) === String(userId));
  } else {
    workflow = await Workflow.findOne({ _id: workflowId, owner: userId });
  }

  if (!workflow) {
    throw new Error('Workflow not found or not owned by user');
  }

  const snapshot = {
    name: workflow.name,
    description: workflow.description,
    triggerConfig: workflow.triggerConfig,
    nodes: workflow.nodes || [],
    edges: workflow.edges || [],
    version: workflow.version || 1
  };

  const payload = {
    workflowId,
    workflowSnapshot: snapshot,
    status: 'PENDING',
    inputs,
    outputs: {},
    startTime: new Date(),
    duration: 0,
    retryCount: 0,
    langGraphStatus: 'available'
  };

  let execution;
  if (isFallback()) {
    execution = {
      _id: inMemoryStore.generateId(),
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.executions.push(execution);
  } else {
    execution = await Execution.create(payload);
  }

  // Queue background job
  await addExecutionJob(execution._id, userId);

  return execution;
};

const listExecutions = async (userId, { status, page = 1, limit = 10 }) => {
  if (isFallback()) {
    const userWorkflows = inMemoryStore.workflows.filter(w => String(w.owner) === String(userId)).map(w => String(w._id));
    let filtered = inMemoryStore.executions.filter(e => userWorkflows.includes(String(e.workflowId)));
    if (status) {
      filtered = filtered.filter(e => e.status === status);
    }
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const total = filtered.length;
    const items = filtered.slice((page - 1) * limit, page * limit);
    return { items, total, page: Number(page), pages: Math.ceil(total / limit) || 1 };
  }

  const userWorkflows = await Workflow.find({ owner: userId }).select('_id');
  const workflowIds = userWorkflows.map(w => w._id);

  const query = { workflowId: { $in: workflowIds } };
  if (status) query.status = status;

  const skip = (page - 1) * limit;
  const items = await Execution.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate('workflowId', 'name description');

  const total = await Execution.countDocuments(query);
  return { items, total, page: Number(page), pages: Math.ceil(total / limit) || 1 };
};

const getExecutionById = async (userId, executionId) => {
  if (isFallback()) {
    const item = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
    if (!item) throw new Error('Execution run not found');
    return item;
  }

  const item = await Execution.findById(executionId).populate('workflowId', 'name description owner');
  if (!item) throw new Error('Execution run not found');
  return item;
};

const getExecutionTimeline = async (executionId) => {
  if (isFallback()) {
    return inMemoryStore.executionLogs
      .filter(l => String(l.executionId) === String(executionId))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  return await ExecutionLog.find({ executionId }).sort({ createdAt: 1 });
};

const pauseExecution = async (executionId) => {
  if (isFallback()) {
    const item = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
    if (!item) throw new Error('Execution run not found');
    item.status = 'PAUSED';
    return item;
  }

  const item = await Execution.findById(executionId);
  if (!item) throw new Error('Execution run not found');
  item.status = 'PAUSED';
  await item.save();
  return item;
};

const resumeExecution = async (executionId, userId) => {
  if (isFallback()) {
    const item = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
    if (!item) throw new Error('Execution run not found');
    item.status = 'RUNNING';
    addExecutionJob(executionId, userId);
    return item;
  }

  const item = await Execution.findById(executionId);
  if (!item) throw new Error('Execution run not found');
  item.status = 'RUNNING';
  await item.save();
  addExecutionJob(executionId, userId);
  return item;
};

const cancelExecution = async (executionId) => {
  if (isFallback()) {
    const item = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
    if (!item) throw new Error('Execution run not found');
    item.status = 'CANCELLED';
    return item;
  }

  const item = await Execution.findById(executionId);
  if (!item) throw new Error('Execution run not found');
  item.status = 'CANCELLED';
  await item.save();
  return item;
};

module.exports = {
  triggerExecution,
  listExecutions,
  getExecutionById,
  getExecutionTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution
};

