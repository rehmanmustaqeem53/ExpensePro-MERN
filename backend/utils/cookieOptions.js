
const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  // Prevent JavaScript from accessing the authentication cookie
  httpOnly: true,

  // HTTPS required in production
  secure: isProduction,

  // Cross-site cookies in production, same-site in development
  sameSite: isProduction ? "none" : "lax",

  // Cookie available across the application
  path: "/",

  // Cookie expires after 7 days
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export default cookieOptions;
