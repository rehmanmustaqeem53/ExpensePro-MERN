
import { createServer } from "node:http";
import { Server } from "socket.io";

import app from "../app.js";
import connectDB from "../config/db.js";
import socketAuthMiddleware from "../middleware/socketAuthMiddleware.js";
import { setSocketIO } from "../config/socket.js";

const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

// Create the Vercel HTTP server
const server = createServer(async (req, res) => {
  try {
    const requestUrl = new URL(
      req.url || "/",
      `http://${req.headers.host || "localhost"}`
    );

    // Get the original API path from the Vercel rewrite
    const originalPath = requestUrl.searchParams.get("route");

    if (!originalPath || !originalPath.startsWith("/api/")) {
      res.writeHead(400, {
        "Content-Type": "application/json",
      });

      res.end(
        JSON.stringify({
          success: false,
          message: "Invalid API route.",
        })
      );

      return;
    }

    // Remove the internal route parameter
    requestUrl.searchParams.delete("route");

    // Preserve remaining query parameters
    const remainingQuery = requestUrl.searchParams.toString();

    // Restore the original Express API path
    req.url = `${originalPath}${
      remainingQuery ? `?${remainingQuery}` : ""
    }`;

    // Connect to MongoDB
    await connectDB();

    // Handle the request with Express
    app(req, res);
  } catch (error) {
    console.error("Vercel API error:", error.message);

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
  path: "/socket.io/",
  cors: {
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket"],
});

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

export default server;
