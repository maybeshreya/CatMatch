import { create } from 'zustand';
import type { Result } from '../types';
import { MOCK_LEADERBOARD } from '../utils/mockData';
import { useUserStore } from './userStore';
import { api } from '../services/api';

interface ResultState {
  currentResult: Result | null;
  leaderboard: typeof MOCK_LEADERBOARD;
  isLoading: boolean;
  error: string | null;
  calculateResult: () => void;
  loadResultFromServer: (roomId: string) => Promise<void>;
  fetchLeaderboard: () => void;
}

export const useResultStore = create<ResultState>((set) => {
  return {
    currentResult: null,
    leaderboard: MOCK_LEADERBOARD,
    isLoading: false,
    error: null,

    calculateResult: () => {
      // Handled server-side. Setting state to loading to wait for Socket.io push event.
      set({ isLoading: true, error: null });
    },

    loadResultFromServer: async (roomId: string) => {
      set({ isLoading: true, error: null });
      try {
        console.log(`Downloading live compatibility result for: ${roomId}`);
        const result = await api.get<Result>(`/results/${roomId}`);
        
        // Load updated global leaderboard rankings
        const freshLeaderboard = await api.get<any[]>('/results/leaderboard');

        set({ 
          currentResult: result, 
          leaderboard: freshLeaderboard,
          isLoading: false 
        });

        // Update statistics
        const currentUser = useUserStore.getState().currentUser;
        if (currentUser) {
          useUserStore.getState().updateStats(1, result.compatibilityScore, result.personality);
        }
      } catch (err: any) {
        set({ error: err.message || 'Failed to download results', isLoading: false });
      }
    },

    fetchLeaderboard: async () => {
      try {
        const freshLeaderboard = await api.get<any[]>('/results/leaderboard');
        set({ leaderboard: freshLeaderboard });
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      }
    }
  };
});
