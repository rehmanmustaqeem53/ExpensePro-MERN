
import { io } from "socket.io-client";

// Socket.IO backend URL
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

// Keep one socket connection throughout the application
let socket = null;

// Connect to Socket.IO server
export const connectSocket = () => {
  if (socket?.connected) {
    return socket;
  }

  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      autoConnect: false,
    });
  }

  socket.connect();

  return socket;
};

// Disconnect from Socket.IO server
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Get existing socket instance
export const getSocket = () => socket;
