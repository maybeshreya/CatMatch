import { RoomModel, IRoom, IParticipant, ISwipe, memoryRooms } from '../models/Room';
import { CatModel } from '../models/Cat';

export class RoomService {
  private static isDBActive(): boolean {
    return RoomModel.db.readyState === 1;
  }

  // Generate unique 6-character room code
  private static generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // Create a new room document
  static async createRoom(hostId: string, hostName: string, catCount: number = 8): Promise<any> {
    const code = this.generateRoomCode();
    const isDB = this.isDBActive();

    const hostParticipant: IParticipant = {
      userId: hostId,
      displayName: hostName,
      joinedAt: new Date(),
      isConnected: true,
      isReady: true // Host defaults to ready
    };

    // Grab cat IDs to seed the queue
    let catIds: string[] = [];
    if (isDB) {
      const cats = await CatModel.find({}, '_id').limit(catCount).lean();
      catIds = cats.map(c => c._id.toString());
    } else {
      // Create mockup IDs
      catIds = Array.from({ length: catCount }, (_, i) => `cat_f${i + 1}`);
    }

    const roomData = {
      code,
      hostId,
      status: 'waiting' as const,
      participants: [hostParticipant],
      catQueue: catIds,
      swipes: [],
      settings: {
        maxParticipants: 4,
        catCount,
        roundDurationMs: 10000
      },
      createdAt: new Date(),
      finishedAt: null
    };

    if (isDB) {
      const room = await RoomModel.create(roomData);
      return room.toObject();
    } else {
      const _id = 'room_' + Math.random().toString(36).substring(2, 11);
      const roomObj = { _id, ...roomData };
      memoryRooms[code] = roomObj;
      return roomObj;
    }
  }

  // Find room by code
  static async getRoomByCode(code: string): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();

    if (isDB) {
      const room = await RoomModel.findOne({ code: cleanCode });
      return room ? room.toObject() : null;
    } else {
      return memoryRooms[cleanCode] || null;
    }
  }

  // Add a participant to the room
  static async joinRoom(code: string, userId: string, displayName: string): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();
    const room = await this.getRoomByCode(cleanCode);

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status !== 'waiting') {
      throw new Error('Room game has already started');
    }

    // Check if player already in participants
    const existingIndex = room.participants.findIndex((p: any) => p.userId === userId);
    
    if (existingIndex !== -1) {
      // Re-connecting existing player
      room.participants[existingIndex].isConnected = true;
    } else {
      if (room.participants.length >= room.settings.maxParticipants) {
        throw new Error('Room is full');
      }

      const newParticipant: IParticipant = {
        userId,
        displayName,
        joinedAt: new Date(),
        isConnected: true,
        isReady: false
      };
      room.participants.push(newParticipant);
    }

    if (isDB) {
      const updatedRoom = await RoomModel.findOneAndUpdate(
        { code: cleanCode },
        { participants: room.participants },
        { new: true }
      );
      return updatedRoom ? updatedRoom.toObject() : null;
    } else {
      memoryRooms[cleanCode] = room;
      return room;
    }
  }

  // Toggle user ready state
  static async toggleReady(code: string, userId: string, isReady?: boolean): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();
    const room = await this.getRoomByCode(cleanCode);

    if (!room) {
      throw new Error('Room not found');
    }

    const index = room.participants.findIndex((p: any) => p.userId === userId);
    if (index === -1) {
      throw new Error('Participant not in room');
    }

    const currentVal = room.participants[index].isReady;
    room.participants[index].isReady = isReady !== undefined ? isReady : !currentVal;

    if (isDB) {
      const updatedRoom = await RoomModel.findOneAndUpdate(
        { code: cleanCode },
        { participants: room.participants },
        { new: true }
      );
      return updatedRoom ? updatedRoom.toObject() : null;
    } else {
      memoryRooms[cleanCode] = room;
      return room;
    }
  }

  // Set player connection state on disconnect/reconnect
  static async setConnectionState(code: string, userId: string, isConnected: boolean): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();
    const room = await this.getRoomByCode(cleanCode);

    if (!room) return null;

    const index = room.participants.findIndex((p: any) => p.userId === userId);
    if (index === -1) return room;

    room.participants[index].isConnected = isConnected;

    if (isDB) {
      const updatedRoom = await RoomModel.findOneAndUpdate(
        { code: cleanCode },
        { participants: room.participants },
        { new: true }
      );
      return updatedRoom ? updatedRoom.toObject() : null;
    } else {
      memoryRooms[cleanCode] = room;
      return room;
    }
  }

  // Update room status to start
  static async startRoom(code: string): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();
    const room = await this.getRoomByCode(cleanCode);

    if (!room) {
      throw new Error('Room not found');
    }

    room.status = 'active';

    if (room.participants.length === 1) {
      const aiPartner = {
        userId: 'simulated_partner_ai',
        displayName: 'MeowMatrix (AI)',
        joinedAt: new Date(),
        isConnected: true,
        isReady: true
      };
      room.participants.push(aiPartner);
    }

    if (isDB) {
      const updatedRoom = await RoomModel.findOneAndUpdate(
        { code: cleanCode },
        { status: 'active', participants: room.participants },
        { new: true }
      );
      return updatedRoom ? updatedRoom.toObject() : null;
    } else {
      memoryRooms[cleanCode] = room;
      return room;
    }
  }

  // Log a swipe
  static async addSwipe(code: string, userId: string, catId: string, direction: 'left' | 'right' | 'super'): Promise<any> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();
    const room = await this.getRoomByCode(cleanCode);

    if (!room) {
      throw new Error('Room not found');
    }

    const newSwipe: ISwipe = {
      userId,
      catId,
      direction,
      timestamp: new Date()
    };

    // Remove any existing swipe by this user on this cat
    const filteredSwipes = room.swipes.filter((s: any) => !(s.userId === userId && s.catId === catId));
    filteredSwipes.push(newSwipe);
    room.swipes = filteredSwipes;

    if (isDB) {
      const updatedRoom = await RoomModel.findOneAndUpdate(
        { code: cleanCode },
        { swipes: room.swipes },
        { new: true }
      );
      return updatedRoom ? updatedRoom.toObject() : null;
    } else {
      memoryRooms[cleanCode] = room;
      return room;
    }
  }

  // Close/Delete a room
  static async deleteRoom(code: string): Promise<boolean> {
    const cleanCode = code.trim().toUpperCase();
    const isDB = this.isDBActive();

    if (isDB) {
      const result = await RoomModel.deleteOne({ code: cleanCode });
      return result.deletedCount > 0;
    } else {
      if (memoryRooms[cleanCode]) {
        delete memoryRooms[cleanCode];
        return true;
      }
      return false;
    }
  }
}
