const { Server } = require('socket.io');

let io = null;

const initSocket = (server, clientUrl) => {
  io = new Server(server, {
    cors: {
      origin: [clientUrl, 'http://localhost:3000', 'http://127.0.0.1:3000'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('subscribe_execution', (executionId) => {
      socket.join(`execution_${executionId}`);
      console.log(`[Socket.IO] Socket ${socket.id} subscribed to execution_${executionId}`);
    });

    socket.on('unsubscribe_execution', (executionId) => {
      socket.leave(`execution_${executionId}`);
      console.log(`[Socket.IO] Socket ${socket.id} unsubscribed from execution_${executionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => io;

const emitExecutionEvent = (executionId, eventData) => {
  if (io) {
    io.to(`execution_${executionId}`).emit('agent_event', eventData);
    io.emit('global_agent_event', { executionId, ...eventData });
  }
};

const emitNotification = (userId, notificationData) => {
  if (io) {
    io.emit(`notification_${userId}`, notificationData);
    io.emit('global_notification', notificationData);
  }
};

module.exports = {
  initSocket,
  getIO,
  emitExecutionEvent,
  emitNotification
};

