import type { Cat, Result, Participant } from '../types';

export const MOCK_CATS: Cat[] = [
  {
    _id: 'cat_1',
    name: 'Sir Pounce, III',
    description: 'Expert biscuit maker & professional napper. Enjoys sunny spots and judging humans.',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop&q=80',
    tags: ['4.2 Miles', 'Loves Tuna', 'Zoomies Expert'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_2',
    name: 'Whiskers McGillicuddy',
    description: 'Specializes in high-speed hallway sprints at 3:00 AM. Opinionated about wet food brands.',
    imageUrl: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=600&auto=format&fit=crop&q=80',
    tags: ['0.8 Miles', '3AM Zoomies', 'Fluffy'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_3',
    name: 'Princess Barnaby',
    description: 'Looks like a cloud, behaves like a hurricane. Will knock your glass off the table with eye contact.',
    imageUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=80',
    tags: ['1.5 Miles', 'Chonky', 'Chaotic Good'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_4',
    name: 'Madame Shadow',
    description: 'A mysterious void that only speaks in soft chirps. Obsessed with cardboard boxes.',
    imageUrl: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=600&auto=format&fit=crop&q=80',
    tags: ['3.1 Miles', 'Cardboard Lover', 'Void Energy'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_5',
    name: 'Captain Cheddar',
    description: 'Extremely orange. Zero thoughts behind those beautiful eyes. Purrs like a diesel engine.',
    imageUrl: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600&auto=format&fit=crop&q=80',
    tags: ['2.7 Miles', 'Single Braincell', 'Loves Cuddles'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_6',
    name: 'Mochi',
    description: 'Professional blanket inspector. Demands chin scratches but only on her terms (exactly 3, no more).',
    imageUrl: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=600&auto=format&fit=crop&q=80',
    tags: ['0.2 Miles', 'Aggressive Napper', 'Polite'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_7',
    name: 'Inspector Meow',
    description: 'Always curious, always sniffing bags. Will supervise your showers with intense concern.',
    imageUrl: 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=600&auto=format&fit=crop&q=80',
    tags: ['5.0 Miles', 'Shower Monitor', 'Tuna Enthusiast'],
    source: 'Unsplash'
  },
  {
    _id: 'cat_8',
    name: 'Barnaby Jr.',
    description: 'Distinguished gentleman who wears a permanent tuxedo. High-speed judgement is his hobby.',
    imageUrl: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?w=600&auto=format&fit=crop&q=80',
    tags: ['1.2 Miles', 'Tuxedo', 'Judgmental'],
    source: 'Unsplash'
  }
];

export const MOCK_PARTICIPANTS: Participant[] = [
  { userId: 'user_1', displayName: 'PawsomeDev', joinedAt: new Date().toISOString(), isConnected: true, isReady: true },
  { userId: 'user_2', displayName: 'MeowMatrix', joinedAt: new Date().toISOString(), isConnected: true, isReady: true },
  { userId: 'user_3', displayName: 'SleepyKitten', joinedAt: new Date().toISOString(), isConnected: true, isReady: false },
  { userId: 'user_4', displayName: 'SherlockPurrs', joinedAt: new Date().toISOString(), isConnected: true, isReady: true },
];

export const MOCK_RESULTS: Record<string, Result> = {
  'result_default': {
    _id: 'res_1',
    roomId: 'room_99',
    participants: ['user_1', 'user_2'],
    compatibilityScore: 87,
    breakdown: {
      agreementRate: 85,
      superLikeBonus: 10,
      speedBonus: 2
    },
    personality: 'Golden Retriever + Black Cat Duo',
    horoscope: 'Your cosmic alignment is practically mirrored. The stars indicate that if you were cats, you\'d be grooming each other\'s ears and sharing the premium salmon paste without any hissing right now.',
    memeCaption: 'One of you is a chaotic sunbeam of pure energy, and the other is a mysterious void that only speaks in sarcasm. It shouldn\'t work, but it\'s basically the plot of every favorite sitcom ever.',
    memeImageUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80', // Cute dog + cat image or funny one
    catAdvice: 'Your cats advise that you buy a bigger cardboard box because both of you are definitely trying to squeeze into the same one.',
    createdAt: new Date().toISOString()
  }
};

export const MOCK_LEADERBOARD = [
  { roomCode: 'MEOW99', players: ['PawsomeDev', 'MeowMatrix'], score: 87, personality: 'Golden Retriever + Black Cat Duo', date: 'Just now' },
  { roomCode: 'FELINE8', players: ['PurrfectPair', 'CatNapPro'], score: 94, personality: 'Certified Cat Parents', date: '2 hours ago' },
  { roomCode: 'CLAW77', players: ['Scratchy', 'BitesMany'], score: 72, personality: 'Chaotic Floof Duo', date: '1 day ago' },
  { roomCode: 'BOOST2', players: ['WhiskersFan', 'CatnipCrazed'], score: 55, personality: 'Opposites Attract (Cats)', date: '3 days ago' },
  { roomCode: 'CHAOS4', players: ['HissLord', 'ScratchMaster'], score: 28, personality: 'Cat Chaos Agents', date: '1 week ago' },
];
