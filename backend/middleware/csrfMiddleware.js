
import { randomBytes } from "crypto";
import { doubleCsrf } from "csrf-csrf";

const isProduction = process.env.NODE_ENV === "production";

// Cookie settings for the CSRF session
const csrfSessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// Validate or create a browser session identifier
const ensureCsrfSession = (req, res, next) => {
  const existingSession = req.cookies?.csrfSession;

  const isValidSession =
    typeof existingSession === "string" &&
    /^[a-f0-9]{64}$/i.test(existingSession);

  if (!isValidSession) {
    const sessionId = randomBytes(32).toString("hex");

    res.cookie(
      "csrfSession",
      sessionId,
      csrfSessionCookieOptions
    );

    req.cookies = req.cookies || {};
    req.cookies.csrfSession = sessionId;
  }

  next();
};

// Configure CSRF protection
const {
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => {
    if (!process.env.CSRF_SECRET) {
      throw new Error("CSRF_SECRET is not configured");
    }

    return process.env.CSRF_SECRET;
  },

  getSessionIdentifier: (req) => req.cookies.csrfSession,

  cookieName: isProduction
    ? "__Host-expensepro.csrf"
    : "expensepro.csrf",

  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },

  ignoredMethods: ["GET", "HEAD", "OPTIONS"],

  getCsrfTokenFromRequest: (req) =>
    req.headers["x-csrf-token"],
});

export {
  ensureCsrfSession,
  generateCsrfToken,
  doubleCsrfProtection,
};
