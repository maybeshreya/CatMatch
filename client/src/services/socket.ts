import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket) {
    socket.disconnect();
  }

  // Connect to backend port 5000
  socket = io('http://localhost:5000', {
    auth: { token },
    autoConnect: false
  });

  socket.connect();
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = (): Socket | null => {
  return socket;
};
export const isSocketConnected = (): boolean => {
  return socket ? socket.connected : false;
};
