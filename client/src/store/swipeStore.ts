import { create } from 'zustand';
import type { Cat, LiveActivityItem } from '../types';
import { useUserStore } from './userStore';
import { useRoomStore } from './roomStore';
import { useResultStore } from './resultStore';
import { getSocket } from '../services/socket';

interface SwipeState {
  catQueue: Cat[];
  currentCatIndex: number;
  swipes: Record<string, 'left' | 'right' | 'super'>;
  partnerSwipes: Record<string, 'left' | 'right' | 'super'>;
  swipeTimestamps: Record<string, number>;
  partnerSwipeTimestamps: Record<string, number>;
  liveActivity: LiveActivityItem[];
  partnerLastSwipeDirection: 'left' | 'right' | 'super' | null;
  partnerIsSwiping: boolean;
  initializeQueue: (cats: Cat[]) => void;
  castSwipe: (direction: 'left' | 'right' | 'super') => void;
  receivePartnerSwipe: (catId: string, direction: 'left' | 'right' | 'super') => void;
  addLiveActivity: (item: Omit<LiveActivityItem, 'id' | 'time'>) => void;
  resetSwipes: () => void;
}

export const useSwipeStore = create<SwipeState>((set, get) => {
  return {
    catQueue: [],
    currentCatIndex: 0,
    swipes: {},
    partnerSwipes: {},
    swipeTimestamps: {},
    partnerSwipeTimestamps: {},
    liveActivity: [],
    partnerLastSwipeDirection: null,
    partnerIsSwiping: false,

    initializeQueue: (cats) => {
      set({
        catQueue: cats,
        currentCatIndex: 0,
        swipes: {},
        partnerSwipes: {},
        swipeTimestamps: {},
        partnerSwipeTimestamps: {},
        partnerLastSwipeDirection: null,
        partnerIsSwiping: false,
        liveActivity: [
          { id: 'act_init', user: 'Litterbox', action: 'match', target: 'Lobby synchronization completed!', time: 'Just now' }
        ]
      });
    },

    castSwipe: (direction) => {
      const { catQueue, currentCatIndex, swipes, swipeTimestamps } = get();
      if (currentCatIndex >= catQueue.length) return;

      const currentCat = catQueue[currentCatIndex];
      const catId = currentCat._id;
      const timestamp = Date.now();

      const newSwipes = { ...swipes, [catId]: direction };
      const newTimestamps = { ...swipeTimestamps, [catId]: timestamp };

      set({
        swipes: newSwipes,
        swipeTimestamps: newTimestamps,
      });

      // Add to live activity feed
      const currentUser = useUserStore.getState().currentUser;
      const userName = currentUser ? currentUser.displayName : 'You';
      get().addLiveActivity({
        user: userName,
        action: direction === 'left' ? 'dislike' : direction === 'right' ? 'like' : 'super',
        target: currentCat.name,
      });

      // Emit swipe to Socket.IO server
      const socket = getSocket();
      const currentRoom = useRoomStore.getState().currentRoom;
      if (socket && currentRoom) {
        socket.emit('swipe:cast', {
          roomCode: currentRoom.code,
          catId,
          direction
        });
      }

      // Advance to the next cat or finish
      setTimeout(() => {
        const nextIndex = currentCatIndex + 1;
        set({
          currentCatIndex: nextIndex,
          partnerLastSwipeDirection: null,
          partnerIsSwiping: false
        });

        // Check if session complete
        if (nextIndex >= catQueue.length) {
          useResultStore.getState().calculateResult();
          useUserStore.getState().setView('results');
        }
      }, 500);
    },

    receivePartnerSwipe: (catId, direction) => {
      const partnerTimestamp = Date.now();
      const currentRoom = useRoomStore.getState().currentRoom;
      const currentUser = useUserStore.getState().currentUser;
      
      const partner = currentRoom?.participants.find(p => p.userId !== currentUser?._id);
      const partnerName = partner ? partner.displayName : 'Partner';

      set((state) => {
        const newPartnerSwipes = { ...state.partnerSwipes, [catId]: direction };
        const newPartnerTimestamps = { ...state.partnerSwipeTimestamps, [catId]: partnerTimestamp };
        
        // Determine if we match
        const userSwipe = state.swipes[catId];
        const isMatch = userSwipe && (
          (userSwipe === 'right' && direction === 'right') ||
          (userSwipe === 'super' && direction === 'super')
        );

        const catName = state.catQueue.find(c => c._id === catId)?.name || 'the cat';
        
        setTimeout(() => {
          get().addLiveActivity({
            user: partnerName,
            action: isMatch ? 'match' : direction === 'left' ? 'dislike' : direction === 'right' ? 'like' : 'super',
            target: catName,
          });
        }, 100);

        return {
          partnerSwipes: newPartnerSwipes,
          partnerSwipeTimestamps: newPartnerTimestamps,
          partnerLastSwipeDirection: direction,
          partnerIsSwiping: true
        };
      });
    },

    addLiveActivity: (item) => {
      const newItem: LiveActivityItem = {
        ...item,
        id: 'act_' + Math.random().toString(36).substr(2, 9),
        time: 'Just now'
      };
      set((state) => ({
        liveActivity: [newItem, ...state.liveActivity.slice(0, 15)]
      }));
    },

    resetSwipes: () => {
      set({
        currentCatIndex: 0,
        swipes: {},
        partnerSwipes: {},
        swipeTimestamps: {},
        partnerSwipeTimestamps: {},
        partnerLastSwipeDirection: null,
        partnerIsSwiping: false
      });
    }
  };
});
