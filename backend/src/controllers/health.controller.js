import mongoose from 'mongoose';

const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealthStatus(req, res) {
  const connectionState = mongoose.connection.readyState;
  const database = CONNECTION_STATES[connectionState] || 'unknown';

  return res.status(200).json({
    success: true,
    message: 'Hospital Management System API is running',
    database,
  });
}
