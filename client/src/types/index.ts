export interface User {
  _id: string;
  displayName: string;
  isGuest: boolean;
  guestToken: string;
  createdAt: string;
  stats?: {
    totalRooms: number;
    highestScore: number;
    favoritePersonality: string;
  };
}

export interface Participant {
  userId: string;
  displayName: string;
  joinedAt: string;
  isConnected: boolean;
  isReady?: boolean; // Front-end ready state tracker
}

export interface Swipe {
  userId: string;
  catId: string;
  direction: 'left' | 'right' | 'super';
  timestamp: string;
}

export interface Cat {
  _id: string;
  imageUrl: string;
  tags: string[];
  source?: string;
  name: string;      // Neo-brutalist cards display a name
  description: string; // Cards show a cute description
  distance?: string;   // e.g. "4.2 Miles"
}

export interface RoomSettings {
  maxParticipants: number;
  catCount: number;
  roundDurationMs: number;
}

export interface Room {
  _id: string;
  code: string;
  hostId: string;
  status: 'waiting' | 'active' | 'finished';
  participants: Participant[];
  catQueue: string[]; // IDs of cats
  swipes: Swipe[];
  settings: RoomSettings;
  createdAt: string;
  finishedAt: string | null;
}

export interface CompatibilityBreakdown {
  agreementRate: number;
  superLikeBonus: number;
  speedBonus: number;
}

export interface Result {
  _id: string;
  roomId: string;
  participants: string[]; // User IDs
  compatibilityScore: number;
  breakdown: CompatibilityBreakdown;
  personality: string;
  horoscope: string;
  memeCaption: string;
  memeImageUrl: string;
  catAdvice?: string;
  zodiacSign?: string;
  rulingHouse?: string;
  createdAt: string;
}

export interface LiveActivityItem {
  id: string;
  user: string;
  action: 'like' | 'dislike' | 'super' | 'match';
  target: string;
  time: string;
}
