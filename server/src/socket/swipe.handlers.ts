import { Server, Socket } from 'socket.io';
import { RoomService } from '../services/roomService';
import { CompatibilityService } from '../services/compatibilityService';

export const registerSwipeHandlers = (io: Server, socket: Socket) => {
  const userId = socket.data.userId;

  socket.on('swipe:cast', async ({ 
    roomCode, 
    catId, 
    direction 
  }: { 
    roomCode: string; 
    catId: string; 
    direction: 'left' | 'right' | 'super'; 
  }) => {
    const cleanCode = roomCode.trim().toUpperCase();
    const socketRoomId = `room:${cleanCode}`;

    try {
      let room = await RoomService.addSwipe(cleanCode, userId, catId, direction);
      if (!room) return;

      // Acknowledge receipt back to the client
      socket.emit('swipe:ack', { catId, userId });

      // Broadcast partner swiped indicator
      socket.to(socketRoomId).emit('swipe:partner', { catId, direction });

      // If there is a simulated AI partner, automatically add a swipe for them!
      const hasAIPartner = room.participants.some((p: any) => p.userId === 'simulated_partner_ai');
      if (hasAIPartner) {
        const rand = Math.random();
        let aiDirection: 'left' | 'right' | 'super' = 'right';
        if (rand < 0.7) {
          aiDirection = direction;
        } else if (rand < 0.9) {
          aiDirection = direction === 'left' ? 'right' : 'left';
        } else {
          aiDirection = 'super';
        }

        room = await RoomService.addSwipe(cleanCode, 'simulated_partner_ai', catId, aiDirection);
        if (!room) return;

        // Emit partner swipe back to client so they see the live activity & animation
        socket.emit('swipe:partner', { catId, direction: aiDirection });
      }

      // Check if all connected players have completed swiping all cats in the queue
      const totalCatsInQueue = room.catQueue.length;
      const connectedParticipants = room.participants.filter((p: any) => p.isConnected);
      
      const allConnectedFinished = connectedParticipants.every((p: any) => {
        const userSwipes = room.swipes.filter((s: any) => s.userId === p.userId && room.catQueue.includes(s.catId));
        return userSwipes.length >= totalCatsInQueue;
      });

      if (allConnectedFinished && connectedParticipants.length > 0) {
        console.log(`Lobby [${cleanCode}] swiping loop finished. Triggering Compatibility Engine.`);
        
        // Broadcast session completion to notify client loaders
        io.to(socketRoomId).emit('session:complete', { roomId: room._id.toString() });

        try {
          // Execute matching score math and AI enrichment
          const result = await CompatibilityService.calculateCompatibility(cleanCode);

          // Broadcast result data to everyone in the room
          io.to(socketRoomId).emit('result:ready', {
            resultId: result._id,
            roomId: result.roomId,
            score: result.compatibilityScore,
            personality: result.personality,
            memeCaption: result.memeCaption
          });
        } catch (err: any) {
          console.error('Compatibility calculation failed:', err.message);
          io.to(socketRoomId).emit('result:error', {
            message: err.message || 'Failed to compute compatibility'
          });
        }
      }

    } catch (err: any) {
      socket.emit('error', { code: 'SWIPE_ERROR', message: err.message || 'Failed to cast swipe' });
    }
  });
};
