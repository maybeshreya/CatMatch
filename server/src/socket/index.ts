import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { registerRoomHandlers } from './room.handlers';
import { registerSwipeHandlers } from './swipe.handlers';

const JWT_SECRET = process.env.JWT_SECRET || 'super_catmatch_secret_key_1234!';

export const initSocketServer = (io: Server) => {
  // Middleware to authenticate socket connection via guest JWT
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers['authorization']?.split(' ')[1];
    
    if (!token) {
      return next(new Error('Authentication token missing'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; displayName: string };
      socket.data.userId = decoded.userId;
      socket.data.displayName = decoded.displayName;
      next();
    } catch (error) {
      return next(new Error('Authentication failed: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const { userId, displayName } = socket.data;
    console.log(`Socket connected: ${displayName} (${userId}) - SocketID: ${socket.id}`);

    // Register Handlers
    registerRoomHandlers(io, socket);
    registerSwipeHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${displayName} - SocketID: ${socket.id}`);
    });
  });
};
