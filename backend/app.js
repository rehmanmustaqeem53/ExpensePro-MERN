
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";

// Routes
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

// Middleware
import {
  verifyRequestOrigin,
} from "./middleware/authMiddleware.js";

import {
  ensureCsrfSession,
  doubleCsrfProtection,
} from "./middleware/csrfMiddleware.js";

import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// Trust the reverse proxy (Render)
app.set("trust proxy", 1);

// Allowed frontend origin
const allowedOrigin =
  process.env.CLIENT_URL || "http://localhost:5173";

// Disable Express identification header
app.disable("x-powered-by");

// Security HTTP headers
app.use(helmet());

// Configure CORS
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-Token",
    ],
  })
);

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

// Parse URL-encoded requests
app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  })
);

// Parse cookies
app.use(cookieParser());

// Create CSRF session identifier
app.use(ensureCsrfSession);

// Verify browser request origin
app.use(verifyRequestOrigin);

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use(globalLimiter);

// Validate CSRF tokens
app.use(doubleCsrfProtection);

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);

// Handle unknown routes
app.use(notFoundMiddleware);

// Global error handler
app.use(errorMiddleware);

export default app;
