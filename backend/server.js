
import "dotenv/config";

import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import socketAuthMiddleware from "./middleware/socketAuthMiddleware.js";
import { setSocketIO } from "./config/socket.js";

const PORT = Number(process.env.PORT) || 4000;

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// Make Socket.IO available to other services
setSocketIO(io);

// Authenticate socket connections
io.use(socketAuthMiddleware);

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

// Start application
const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log(`ExpensePro server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log("Socket.IO server initialized");
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down...`);

      io.close(async () => {
        try {
          await mongoose.disconnect();

          console.log("MongoDB disconnected successfully");

          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error.message);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
