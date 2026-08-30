const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');

const listWorkflows = async (userId, { search, status, page = 1, limit = 10 }) => {
  if (isFallback()) {
    let filtered = inMemoryStore.workflows.filter(w => String(w.owner) === String(userId));
    if (status) {
      filtered = filtered.filter(w => w.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(w => w.name.toLowerCase().includes(q) || (w.description && w.description.toLowerCase().includes(q)));
    }
    const total = filtered.length;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + Number(limit));
    return { items, total, page: Number(page), pages: Math.ceil(total / limit) || 1 };
  }

  const query = { owner: userId };
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;
  const items = await Workflow.find(query).sort({ updatedAt: -1 }).skip(skip).limit(Number(limit));
  const total = await Workflow.countDocuments(query);
  return { items, total, page: Number(page), pages: Math.ceil(total / limit) || 1 };
};

const createWorkflow = async (userId, data) => {
  const payload = {
    name: data.name || 'Untitled Workflow',
    description: data.description || '',
    owner: userId,
    status: data.status || 'draft',
    triggerConfig: data.triggerConfig || { type: 'manual' },
    nodes: data.nodes || [],
    edges: data.edges || [],
    tags: data.tags || [],
    version: 1
  };

  if (isFallback()) {
    const item = {
      _id: inMemoryStore.generateId(),
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.workflows.push(item);
    return item;
  }

  return await Workflow.create(payload);
};

const getWorkflowById = async (userId, id) => {
  if (isFallback()) {
    const item = inMemoryStore.workflows.find(w => String(w._id) === String(id) && String(w.owner) === String(userId));
    if (!item) throw new Error('Workflow not found');
    return item;
  }

  const item = await Workflow.findOne({ _id: id, owner: userId });
  if (!item) throw new Error('Workflow not found');
  return item;
};

const updateWorkflow = async (userId, id, data) => {
  if (isFallback()) {
    const idx = inMemoryStore.workflows.findIndex(w => String(w._id) === String(id) && String(w.owner) === String(userId));
    if (idx === -1) throw new Error('Workflow not found');
    
    const existing = inMemoryStore.workflows[idx];
    const updated = {
      ...existing,
      ...data,
      version: (existing.version || 1) + 1,
      updatedAt: new Date()
    };
    inMemoryStore.workflows[idx] = updated;
    return updated;
  }

  const item = await Workflow.findOne({ _id: id, owner: userId });
  if (!item) throw new Error('Workflow not found');

  Object.assign(item, data);
  item.version = (item.version || 1) + 1;
  await item.save();
  return item;
};

const duplicateWorkflow = async (userId, id) => {
  const original = await getWorkflowById(userId, id);
  
  const copyPayload = {
    name: `${original.name} (Copy)`,
    description: original.description,
    owner: userId,
    status: 'draft',
    triggerConfig: original.triggerConfig,
    nodes: original.nodes,
    edges: original.edges,
    tags: original.tags,
    version: 1
  };

  if (isFallback()) {
    const copy = {
      _id: inMemoryStore.generateId(),
      ...copyPayload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.workflows.push(copy);
    return copy;
  }

  return await Workflow.create(copyPayload);
};

const deleteWorkflow = async (userId, id) => {
  if (isFallback()) {
    const idx = inMemoryStore.workflows.findIndex(w => String(w._id) === String(id) && String(w.owner) === String(userId));
    if (idx === -1) throw new Error('Workflow not found');
    inMemoryStore.workflows.splice(idx, 1);
    return true;
  }

  const item = await Workflow.findOneAndDelete({ _id: id, owner: userId });
  if (!item) throw new Error('Workflow not found');
  return true;
};

const getDashboardStats = async (userId) => {
  if (isFallback()) {
    const userWorkflows = inMemoryStore.workflows.filter(w => String(w.owner) === String(userId));
    const workflowIds = userWorkflows.map(w => String(w._id));
    const userExecutions = inMemoryStore.executions.filter(e => workflowIds.includes(String(e.workflowId)));
    
    const activeWorkflows = userWorkflows.filter(w => w.status === 'active').length;
    const totalExecutions = userExecutions.length;
    const completedExecutions = userExecutions.filter(e => e.status === 'COMPLETED').length;
    const failedExecutions = userExecutions.filter(e => e.status === 'FAILED').length;
    const successRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;

    return {
      totalWorkflows: userWorkflows.length,
      activeWorkflows,
      totalExecutions,
      completedExecutions,
      failedExecutions,
      successRate,
      recentExecutions: userExecutions.slice(-5).reverse(),
      activeWorkflowsList: userWorkflows.filter(w => w.status === 'active').slice(0, 5)
    };
  }

  const userWorkflows = await Workflow.find({ owner: userId });
  const workflowIds = userWorkflows.map(w => w._id);
  const totalWorkflows = userWorkflows.length;
  const activeWorkflows = userWorkflows.filter(w => w.status === 'active').length;

  const totalExecutions = await Execution.countDocuments({ workflowId: { $in: workflowIds } });
  const completedExecutions = await Execution.countDocuments({ workflowId: { $in: workflowIds }, status: 'COMPLETED' });
  const failedExecutions = await Execution.countDocuments({ workflowId: { $in: workflowIds }, status: 'FAILED' });
  const successRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;

  const recentExecutions = await Execution.find({ workflowId: { $in: workflowIds } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('workflowId', 'name');

  return {
    totalWorkflows,
    activeWorkflows,
    totalExecutions,
    completedExecutions,
    failedExecutions,
    successRate,
    recentExecutions,
    activeWorkflowsList: userWorkflows.filter(w => w.status === 'active').slice(0, 5)
  };
};

module.exports = {
  listWorkflows,
  createWorkflow,
  getWorkflowById,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  getDashboardStats
};

