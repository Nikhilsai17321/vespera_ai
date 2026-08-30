const express = require('express');
const integrationController = require('../controllers/integrationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/oauth/:provider/callback', integrationController.handleCallback);
router.get('/oauth/error', integrationController.oauthError);

router.use(protect);

router.get('/', integrationController.listIntegrations);
router.get('/status', integrationController.getStatus);
router.get('/oauth/:provider/start', integrationController.startOAuth);
router.post('/', integrationController.saveManual);

module.exports = router;

