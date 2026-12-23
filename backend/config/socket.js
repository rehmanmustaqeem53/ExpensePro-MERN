
let io = null;

// Store the Socket.IO server instance
const setSocketIO = (socketServer) => {
  io = socketServer;
};

// Get the Socket.IO server instance
const getSocketIO = () => {
  return io;
};

export {
  setSocketIO,
  getSocketIO,
};
