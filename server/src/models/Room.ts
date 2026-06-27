import { Schema, model, Document, Types } from 'mongoose';

export interface IParticipant {
  userId: string;
  displayName: string;
  joinedAt: Date;
  isConnected: boolean;
  isReady: boolean;
}

export interface ISwipe {
  userId: string;
  catId: string;
  direction: 'left' | 'right' | 'super';
  timestamp: Date;
}

export interface IRoom extends Document {
  code: string;
  hostId: string;
  status: 'waiting' | 'active' | 'finished';
  participants: IParticipant[];
  catQueue: string[]; // List of cat IDs
  swipes: ISwipe[];
  settings: {
    maxParticipants: number;
    catCount: number;
    roundDurationMs: number;
  };
  createdAt: Date;
  finishedAt: Date | null;
}

const ParticipantSchema = new Schema<IParticipant>({
  userId: { type: String, required: true },
  displayName: { type: String, required: true },
  joinedAt: { type: Date, default: Date.now },
  isConnected: { type: Boolean, default: true },
  isReady: { type: Boolean, default: false }
}, { _id: false });

const SwipeSchema = new Schema<ISwipe>({
  userId: { type: String, required: true },
  catId: { type: String, required: true },
  direction: { type: String, enum: ['left', 'right', 'super'], required: true },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const RoomSchema = new Schema<IRoom>({
  code: { type: String, required: true, unique: true, index: true },
  hostId: { type: String, required: true },
  status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
  participants: { type: [ParticipantSchema], default: [] },
  catQueue: { type: [String], default: [] },
  swipes: { type: [SwipeSchema], default: [] },
  settings: {
    maxParticipants: { type: Number, default: 4 },
    catCount: { type: Number, default: 8 },
    roundDurationMs: { type: Number, default: 10000 }
  },
  createdAt: { type: Date, default: Date.now },
  finishedAt: { type: Date, default: null }
});

export const RoomModel = model<IRoom>('Room', RoomSchema);

// In-Memory Database Fallback Store
export const memoryRooms: Record<string, {
  _id: string;
  code: string;
  hostId: string;
  status: 'waiting' | 'active' | 'finished';
  participants: IParticipant[];
  catQueue: string[];
  swipes: ISwipe[];
  settings: {
    maxParticipants: number;
    catCount: number;
    roundDurationMs: number;
  };
  createdAt: Date;
  finishedAt: Date | null;
}> = {};
