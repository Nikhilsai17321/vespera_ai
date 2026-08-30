const express = require('express');
const { body } = require('express-validator');
const workflowController = require('../controllers/workflowController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', workflowController.getDashboardStats);
router.get('/', workflowController.listWorkflows);
router.post(
  '/',
  [body('name').notEmpty().withMessage('Workflow name is required')],
  workflowController.createWorkflow
);
router.post('/generate', workflowController.generateWorkflow);
router.get('/:id', workflowController.getWorkflow);
router.put('/:id', workflowController.updateWorkflow);
router.post('/:id/duplicate', workflowController.duplicateWorkflow);
router.delete('/:id', workflowController.deleteWorkflow);

module.exports = router;

