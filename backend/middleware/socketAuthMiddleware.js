
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Authenticate Socket.IO connections using the existing JWT cookie
const socketAuthMiddleware = async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie;

    if (!cookieHeader) {
      return next(new Error("Authentication required"));
    }

    // Extract the token cookie
    const cookies = Object.fromEntries(
      cookieHeader.split(";").map((cookie) => {
        const [name, ...value] = cookie.trim().split("=");

        return [name, value.join("=")];
      })
    );

    const token = cookies.token
      ? decodeURIComponent(cookies.token)
      : null;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (!decoded.id) {
      return next(new Error("Invalid authentication token"));
    }

    // Find authenticated user
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return next(new Error("User authentication failed"));
    }

    // Store authenticated user information on socket
    socket.data.userId = user._id.toString();

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return next(new Error("Invalid or expired authentication token"));
    }

    next(new Error("Socket authentication failed"));
  }
};

export default socketAuthMiddleware;
