
import { createServer } from "node:http";
import { Server } from "socket.io";

import app from "../app.js";
import connectDB from "../config/db.js";
import socketAuthMiddleware from "../middleware/socketAuthMiddleware.js";
import { setSocketIO } from "../config/socket.js";

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

// Create HTTP server
const server = createServer(async (req, res) => {
  try {
    await connectDB();
    app(req, res);
  } catch (error) {
    console.error("Backend request failed:", error.message);

    if (!res.headersSent) {
      res.writeHead(503, {
        "Content-Type": "application/json",
      });

      res.end(
        JSON.stringify({
          success: false,
          message: "Server temporarily unavailable.",
        })
      );
    }
  }
});

// Initialize Socket.IO
const io = new Server(server, {
  path: "/api/socket.io",
  cors: {
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket"],
});

setSocketIO(io);

// Authenticate socket connections
io.use(async (socket, next) => {
  try {
    await connectDB();
    await socketAuthMiddleware(socket, next);
  } catch (error) {
    next(new Error("Socket authentication failed"));
  }
});

// Handle authenticated connections
io.on("connection", (socket) => {
  const userId = socket.data.userId;

  socket.join(userId.toString());

  console.log(`User connected to Socket.IO: ${userId}`);

  socket.on("disconnect", (reason) => {
    console.log(`User disconnected: ${userId}`, reason);
  });
});

export default server;
