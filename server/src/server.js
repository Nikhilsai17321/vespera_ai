const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const env = require('./config/env');
const { connectDB, isFallback } = require('./config/db');
const { initSocket } = require('./config/socket');

const authRoutes = require('./routes/authRoutes');
const workflowRoutes = require('./routes/workflowRoutes');
const executionRoutes = require('./routes/executionRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const workflowController = require('./controllers/workflowController');

const app = express();
const server = http.createServer(app);

// Security & Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Agentflow_AI Server',
    timestamp: new Date().toISOString(),
    database: isFallback() ? 'in-memory-fallback' : 'mongodb',
    langGraph: 'available'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/notifications', notificationRoutes);

// Direct workflow execute route per API endpoints spec: POST /api/workflows/:id/execute
const { protect } = require('./middleware/authMiddleware');
app.post('/api/workflows/:id/execute', protect, (req, res, next) => {
  req.params.id = req.params.id;
  const executionController = require('./controllers/executionController');
  executionController.executeWorkflow(req, res, next);
});

// Initialize Socket.IO
initSocket(server, env.CLIENT_URL);

// Start Server & Connect Database
const startServer = async () => {
  await connectDB();
  server.listen(env.PORT, () => {
    console.log(`[Agentflow_AI Server] Running on port ${env.PORT} (${env.NODE_ENV})`);
    console.log(`[Agentflow_AI Server] Health check available at http://localhost:${env.PORT}/api/health`);
  });
};

startServer();

