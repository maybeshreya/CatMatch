import { Schema, model, Document } from 'mongoose';

export interface IResult extends Document {
  roomId: string;
  participants: string[];
  compatibilityScore: number;
  breakdown: {
    agreementRate: number;
    superLikeBonus: number;
    speedBonus: number;
  };
  personality: string;
  horoscope: string;
  memeCaption: string;
  memeImageUrl: string;
  catAdvice?: string;
  zodiacSign?: string;
  rulingHouse?: string;
  createdAt: Date;
}

const ResultSchema = new Schema<IResult>({
  roomId: { type: String, required: true, unique: true },
  participants: { type: [String], required: true },
  compatibilityScore: { type: Number, required: true },
  breakdown: {
    agreementRate: { type: Number, required: true },
    superLikeBonus: { type: Number, required: true },
    speedBonus: { type: Number, required: true }
  },
  personality: { type: String, required: true },
  horoscope: { type: String, required: true },
  memeCaption: { type: String, required: true },
  memeImageUrl: { type: String, required: true },
  catAdvice: { type: String, default: '' },
  zodiacSign: { type: String, default: '' },
  rulingHouse: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

export const ResultModel = model<IResult>('Result', ResultSchema);

// In-Memory Database Fallback Store
export const memoryResults: Record<string, {
  _id: string;
  roomId: string;
  participants: string[];
  compatibilityScore: number;
  breakdown: {
    agreementRate: number;
    superLikeBonus: number;
    speedBonus: number;
  };
  personality: string;
  horoscope: string;
  memeCaption: string;
  memeImageUrl: string;
  catAdvice?: string;
  zodiacSign?: string;
  rulingHouse?: string;
  createdAt: Date;
}> = {};
export const memoryLeaderboard: Array<{
  roomCode: string;
  players: string[];
  score: number;
  personality: string;
  date: string;
}> = [];
