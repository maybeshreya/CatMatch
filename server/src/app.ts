import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';

// Override default DNS servers to prevent querySrv ECONNREFUSED in environments with restrictive or misconfigured DNS resolver setups
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Route Imports
import authRoutes from './routes/auth.routes';
import roomRoutes from './routes/room.routes';
import catRoutes from './routes/cat.routes';
import resultRoutes from './routes/result.routes';

// Socket setup imports
import { initSocketServer } from './socket';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for dev simplicity
    methods: ['GET', 'POST', 'DELETE']
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/catmatch';

// Express Middleware
app.use(cors());
app.use(express.json());

// Routes configuration
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/cats', catRoutes);
app.use('/api/results', resultRoutes);

// Simple healthcheck
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime() });
});

// Setup Socket.IO Event listeners
initSocketServer(io);

// Connect database and start server
const startServer = async () => {
  try {
    // Attempt Mongoose connection
    console.log(`Connecting to database at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.warn('MongoDB connection failed:', error);
    console.warn('App will run in local in-memory fallback mode.');
  }

  server.listen(PORT, () => {
    console.log(`🚀 CatMatch Server running on port ${PORT}`);
  });
};

startServer();
