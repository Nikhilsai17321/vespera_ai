const executionService = require('../services/executionService');

const listExecutions = async (req, res) => {
  try {
    const { status, page, limit } = req.query;
    const data = await executionService.listExecutions(req.user._id, { status, page, limit });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getExecution = async (req, res) => {
  try {
    const data = await executionService.getExecutionById(req.user._id, req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, error: error.message });
  }
};

const getTimeline = async (req, res) => {
  try {
    const data = await executionService.getExecutionTimeline(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(404).json({ success: false, error: error.message });
  }
};

const executeWorkflow = async (req, res) => {
  try {
    const { id } = req.params; // workflowId
    const { inputs } = req.body;
    const data = await executionService.triggerExecution(req.user._id, id, inputs);
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const pause = async (req, res) => {
  try {
    const data = await executionService.pauseExecution(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const resume = async (req, res) => {
  try {
    const data = await executionService.resumeExecution(req.params.id, req.user._id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const cancel = async (req, res) => {
  try {
    const data = await executionService.cancelExecution(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  listExecutions,
  getExecution,
  getTimeline,
  executeWorkflow,
  pause,
  resume,
  cancel
};

