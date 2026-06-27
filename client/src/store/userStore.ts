import { create } from 'zustand';
import type { User } from '../types';
import { api } from '../services/api';

interface UserState {
  currentUser: User | null;
  currentView: 'lobby' | 'waiting' | 'swipe' | 'results' | 'leaderboard';
  isLoading: boolean;
  error: string | null;
  setView: (view: 'lobby' | 'waiting' | 'swipe' | 'results' | 'leaderboard') => void;
  loginAsGuest: (displayName: string) => Promise<User>;
  logout: () => void;
  updateStats: (roomsCount: number, score: number, favorite: string) => void;
}

export const useUserStore = create<UserState>((set) => {
  // Load initial user from localStorage if it exists
  const getInitialUser = (): User | null => {
    try {
      const savedUser = localStorage.getItem('catmatch_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  };

  return {
    currentUser: getInitialUser(),
    currentView: 'lobby',
    isLoading: false,
    error: null,
    setView: (view) => set({ currentView: view }),
    loginAsGuest: async (displayName: string) => {
      set({ isLoading: true, error: null });
      try {
        const data = await api.post<{ token: string; user: User }>('/auth/guest', { displayName });
        
        const loggedInUser: User = {
          ...data.user,
          guestToken: data.token,
          stats: data.user.stats || {
            totalRooms: 0,
            highestScore: 0,
            favoritePersonality: 'None Yet'
          }
        };

        localStorage.setItem('catmatch_user', JSON.stringify(loggedInUser));
        set({ currentUser: loggedInUser, isLoading: false });
        return loggedInUser;
      } catch (err: any) {
        set({ error: err.message || 'Failed to login', isLoading: false });
        throw err;
      }
    },
    logout: () => {
      localStorage.removeItem('catmatch_user');
      set({ currentUser: null, currentView: 'lobby' });
    },
    updateStats: (roomsCount, score, favorite) => {
      set((state) => {
        if (!state.currentUser) return {};
        const updated = {
          ...state.currentUser,
          stats: {
            totalRooms: (state.currentUser.stats?.totalRooms || 0) + roomsCount,
            highestScore: Math.max(state.currentUser.stats?.highestScore || 0, score),
            favoritePersonality: favorite
          }
        };
        localStorage.setItem('catmatch_user', JSON.stringify(updated));
        return { currentUser: updated };
      });
    }
  };
});
