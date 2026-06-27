import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  displayName: string;
  isGuest: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  displayName: { type: String, required: true },
  isGuest: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const UserModel = model<IUser>('User', UserSchema);

// In-Memory Database Fallback Store
export const memoryUsers: Record<string, { _id: string; displayName: string; isGuest: boolean; createdAt: Date }> = {};
