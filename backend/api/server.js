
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
    // Connect to MongoDB before processing API requests
    await connectDB();

    // Remove the Vercel function prefix.
    // Example: /api/server/api/auth/login
    // Becomes: /api/auth/login
    const functionPrefix = "/api/server";

    if (req.url.startsWith(functionPrefix)) {
      req.url = req.url.slice(functionPrefix.length) || "/";
    }

    app(req, res);
  } catch (error) {
    console.error("Vercel API error:", error.message);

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
});

// Initialize Socket.IO
const io = new Server(server, {
  path: "/api/server/socket.io",
  cors: {
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket"],
});

// Make Socket.IO available to notification services
setSocketIO(io);

// Authenticate Socket.IO connections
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
    console.log(
      `User disconnected from Socket.IO: ${userId}`,
      reason
    );
  });
});

// Export HTTP server for Vercel
export default server;
