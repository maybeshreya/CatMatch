import { Schema, model, Document } from 'mongoose';

export interface ICat extends Document {
  imageUrl: string;
  tags: string[];
  source?: string;
  name: string;
  description: string;
  addedAt: Date;
}

const CatSchema = new Schema<ICat>({
  imageUrl: { type: String, required: true },
  tags: { type: [String], default: [] },
  source: { type: String, default: '' },
  name: { type: String, required: true },
  description: { type: String, required: true },
  addedAt: { type: Date, default: Date.now }
});

export const CatModel = model<ICat>('Cat', CatSchema);

// In-Memory Database Fallback Store
export const memoryCats: Array<{
  _id: string;
  imageUrl: string;
  tags: string[];
  source?: string;
  name: string;
  description: string;
  addedAt: Date;
}> = [];
