const { validationResult } = require('express-validator');
const workflowService = require('../services/workflowService');
const aiService = require('../services/aiService');

const listWorkflows = async (req, res) => {
  try {
    const { search, status, page, limit } = req.query;
    const data = await workflowService.listWorkflows(req.user._id, { search, status, page, limit });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const createWorkflow = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const data = await workflowService.createWorkflow(req.user._id, req.body);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const generateWorkflow = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ success: false, error: 'Prompt string is required' });
    }
    const generatedGraph = await aiService.generateWorkflowFromPrompt(prompt);
    return res.status(200).json({ success: true, data: generatedGraph });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getWorkflow = async (req, res) => {
  try {
    const data = await workflowService.getWorkflowById(req.user._id, req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, error: error.message });
  }
};

const updateWorkflow = async (req, res) => {
  try {
    const data = await workflowService.updateWorkflow(req.user._id, req.params.id, req.body);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const duplicateWorkflow = async (req, res) => {
  try {
    const data = await workflowService.duplicateWorkflow(req.user._id, req.params.id);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const deleteWorkflow = async (req, res) => {
  try {
    await workflowService.deleteWorkflow(req.user._id, req.params.id);
    return res.status(200).json({ success: true, message: 'Workflow deleted successfully' });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const data = await workflowService.getDashboardStats(req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  listWorkflows,
  createWorkflow,
  generateWorkflow,
  getWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  getDashboardStats
};

