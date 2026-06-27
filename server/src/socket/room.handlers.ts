import { Server, Socket } from 'socket.io';
import { RoomService } from '../services/roomService';

export const registerRoomHandlers = (io: Server, socket: Socket) => {
  const userId = socket.data.userId;
  const displayName = socket.data.displayName;

  // Handle client joining a room socket namespace
  socket.on('room:join', async ({ roomCode }: { roomCode: string }) => {
    const cleanCode = roomCode.trim().toUpperCase();
    
    try {
      // Connect participant in Room database / memory
      const room = await RoomService.joinRoom(cleanCode, userId, displayName);
      
      if (!room) {
        socket.emit('error', { code: 'ROOM_NOT_FOUND', message: 'Room could not be found.' });
        return;
      }

      // Join the socket room channel
      const socketRoomId = `room:${cleanCode}`;
      socket.join(socketRoomId);
      socket.data.roomCode = cleanCode;

      console.log(`User ${displayName} joined socket channel ${socketRoomId}`);

      // Broadcast updated room state to all in room
      io.to(socketRoomId).emit('room:state', {
        participants: room.participants,
        status: room.status,
        settings: room.settings,
        code: room.code,
        hostId: room.hostId
      });

      // Broadcast join event to others
      socket.to(socketRoomId).emit('room:participant_joined', { userId, displayName });

    } catch (err: any) {
      socket.emit('error', { code: 'JOIN_ERROR', message: err.message || 'Failed to join room' });
    }
  });

  // Handle player ready state toggle
  socket.on('room:ready', async ({ roomCode, isReady }: { roomCode: string; isReady: boolean }) => {
    const cleanCode = roomCode.trim().toUpperCase();
    const socketRoomId = `room:${cleanCode}`;

    try {
      const room = await RoomService.toggleReady(cleanCode, userId, isReady);
      if (!room) return;

      // Broadcast updated state to room
      io.to(socketRoomId).emit('room:state', {
        participants: room.participants,
        status: room.status,
        settings: room.settings,
        code: room.code,
        hostId: room.hostId
      });
    } catch (err: any) {
      socket.emit('error', { code: 'READY_ERROR', message: err.message || 'Failed to toggle ready state' });
    }
  });

  // Handle game start trigger (Host only)
  socket.on('room:start', async ({ roomCode }: { roomCode: string }) => {
    const cleanCode = roomCode.trim().toUpperCase();
    const socketRoomId = `room:${cleanCode}`;

    try {
      const room = await RoomService.getRoomByCode(cleanCode);
      if (!room) {
        socket.emit('error', { code: 'ROOM_NOT_FOUND', message: 'Room not found.' });
        return;
      }

      if (room.hostId !== userId) {
        socket.emit('error', { code: 'FORBIDDEN', message: 'Only the room host can start swiping.' });
        return;
      }

      // Check if everyone is ready
      const allReady = room.participants.every((p: any) => p.isReady);
      if (!allReady) {
        socket.emit('error', { code: 'PLAYERS_NOT_READY', message: 'All participants must be ready to start.' });
        return;
      }

      // Update room state to active
      const updatedRoom = await RoomService.startRoom(cleanCode);
      
      // Emit startup signal, delivering cat Queue to client
      io.to(socketRoomId).emit('room:started', {
        catQueue: updatedRoom.catQueue,
        startAt: new Date().toISOString()
      });

    } catch (err: any) {
      socket.emit('error', { code: 'START_ERROR', message: err.message || 'Failed to start game' });
    }
  });

  // Handle room leave
  socket.on('room:leave', async ({ roomCode }: { roomCode: string }) => {
    const cleanCode = roomCode.trim().toUpperCase();
    const socketRoomId = `room:${cleanCode}`;

    try {
      const room = await RoomService.setConnectionState(cleanCode, userId, false);
      socket.leave(socketRoomId);
      socket.data.roomCode = null;

      if (room) {
        // Broadcast updated state to room
        io.to(socketRoomId).emit('room:state', {
          participants: room.participants,
          status: room.status,
          settings: room.settings,
          code: room.code,
          hostId: room.hostId
        });
        socket.to(socketRoomId).emit('room:participant_left', { userId });
      }
    } catch (err) {
      console.error(err);
    }
  });

  // Handle disconnect
  socket.on('disconnecting', async () => {
    const activeRooms = Array.from(socket.rooms).filter(r => r.startsWith('room:'));
    for (const socketRoomId of activeRooms) {
      const roomCode = socketRoomId.split(':')[1];
      try {
        const room = await RoomService.setConnectionState(roomCode, userId, false);
        if (room) {
          io.to(socketRoomId).emit('room:state', {
            participants: room.participants,
            status: room.status,
            settings: room.settings,
            code: room.code,
            hostId: room.hostId
          });
          socket.to(socketRoomId).emit('room:participant_left', { userId });
        }
      } catch (err) {
        console.error(err);
      }
    }
  });
};
