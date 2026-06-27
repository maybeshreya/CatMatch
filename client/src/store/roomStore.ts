import { create } from 'zustand';
import type { Room, Cat } from '../types';
import { useUserStore } from './userStore';
import { useSwipeStore } from './swipeStore';
import { useResultStore } from './resultStore';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';
import { api } from '../services/api';

interface RoomState {
  currentRoom: Room | null;
  isLoading: boolean;
  error: string | null;
  isHost: boolean;
  createRoom: () => Promise<Room>;
  joinRoom: (code: string) => Promise<Room>;
  toggleReady: () => void;
  startSwiping: () => void;
  leaveRoom: () => void;
}

const setupSocketListeners = (socket: any, set: any) => {
  socket.on('room:state', (roomState: any) => {
    const currentUser = useUserStore.getState().currentUser;
    const isHost = roomState.hostId === currentUser?._id;
    set({ currentRoom: roomState, isHost });
  });

  socket.on('room:participant_joined', (data: any) => {
    console.log('Participant joined:', data);
  });

  socket.on('room:participant_left', (data: any) => {
    console.log('Participant left:', data);
  });

  socket.on('room:started', async ({ catQueue }: { catQueue: string[] }) => {
    try {
      // Fetch specific cat details from API based on queue IDs
      const cats = await api.get<Cat[]>(`/cats?ids=${catQueue.join(',')}`);
      
      // Initialize swipe store queue
      useSwipeStore.getState().initializeQueue(cats);

      set((state: any) => {
        if (!state.currentRoom) return {};
        return {
          currentRoom: {
            ...state.currentRoom,
            status: 'active'
          }
        };
      });

      // Reset local swipes
      useSwipeStore.getState().resetSwipes();

      // Navigate to swipe view
      useUserStore.getState().setView('swipe');
    } catch (e: any) {
      console.error('Failed to load cats during game start:', e);
      set({ error: 'Failed to download cat cards queue' });
    }
  });

  socket.on('swipe:partner', ({ catId, direction }: { catId: string; direction: 'left' | 'right' | 'super' }) => {
    useSwipeStore.getState().receivePartnerSwipe(catId, direction);
  });

  socket.on('session:complete', ({ roomId }: { roomId: string }) => {
    console.log('Session complete! Compatibility calculations started on server:', roomId);
    useResultStore.getState().calculateResult();
  });

  socket.on('result:ready', async ({ roomId }: { roomId: string }) => {
    console.log('Match results successfully compiled by server! Fetching details...');
    await useResultStore.getState().loadResultFromServer(roomId);
    useUserStore.getState().setView('results');
  });

  socket.on('result:error', ({ message }: { message: string }) => {
    console.error('Server failed to compute chemistry:', message);
    useResultStore.setState({ error: message, isLoading: false });
  });

  socket.on('error', (err: any) => {
    set({ error: err.message || 'Realtime sync error' });
  });
};

export const useRoomStore = create<RoomState>((set, get) => {
  return {
    currentRoom: null,
    isLoading: false,
    error: null,
    isHost: false,

    createRoom: async () => {
      set({ isLoading: true, error: null });
      const currentUser = useUserStore.getState().currentUser;
      
      if (!currentUser) {
        set({ error: 'User session not found', isLoading: false });
        throw new Error('User not found');
      }

      try {
        // 1. Create Room via REST
        const room = await api.post<Room>('/rooms', { catCount: 8 });

        // 2. Establish Socket connection
        const socket = connectSocket(currentUser.guestToken);

        // 3. Register listeners
        setupSocketListeners(socket, set);

        // 4. Emit join lobby
        socket.emit('room:join', { roomCode: room.code });

        set({
          currentRoom: room,
          isHost: true,
          isLoading: false
        });

        useUserStore.getState().setView('waiting');
        return room;
      } catch (err: any) {
        set({ error: err.message || 'Failed to create room', isLoading: false });
        throw err;
      }
    },

    joinRoom: async (code: string) => {
      set({ isLoading: true, error: null });
      const currentUser = useUserStore.getState().currentUser;
      
      if (!currentUser) {
        set({ error: 'User session not found', isLoading: false });
        throw new Error('User not found');
      }

      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode) {
        set({ error: 'Lobby code is required', isLoading: false });
        throw new Error('Lobby code required');
      }

      try {
        // 1. Validate room via REST check
        const response = await api.post<{ code: string }>(`/rooms/${cleanCode}/join`, {});

        // 2. Establish Socket connection
        const socket = connectSocket(currentUser.guestToken);

        // 3. Register listeners
        setupSocketListeners(socket, set);

        // 4. Emit join lobby
        socket.emit('room:join', { roomCode: response.code });

        // Fetch room state info
        const room = await api.get<Room>(`/rooms/${cleanCode}`);

        set({
          currentRoom: room,
          isHost: room.hostId === currentUser._id,
          isLoading: false
        });

        useUserStore.getState().setView('waiting');
        return room;
      } catch (err: any) {
        set({ error: err.message || 'Failed to join room', isLoading: false });
        throw err;
      }
    },

    toggleReady: () => {
      const { currentRoom } = get();
      const currentUser = useUserStore.getState().currentUser;
      const socket = getSocket();
      if (!currentRoom || !currentUser || !socket) return;

      const userParticipant = currentRoom.participants.find(p => p.userId === currentUser._id);
      const isCurrentlyReady = userParticipant?.isReady || false;

      socket.emit('room:ready', {
        roomCode: currentRoom.code,
        isReady: !isCurrentlyReady
      });
    },

    startSwiping: () => {
      const { currentRoom } = get();
      const socket = getSocket();
      if (!currentRoom || !socket) return;

      socket.emit('room:start', { roomCode: currentRoom.code });
    },

    leaveRoom: () => {
      const { currentRoom } = get();
      const socket = getSocket();
      if (socket && currentRoom) {
        socket.emit('room:leave', { roomCode: currentRoom.code });
      }
      disconnectSocket();
      set({ currentRoom: null, isHost: false, error: null });
      useUserStore.getState().setView('lobby');
    }
  };
});
