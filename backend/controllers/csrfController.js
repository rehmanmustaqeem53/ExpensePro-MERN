
import { generateCsrfToken } from "../middleware/csrfMiddleware.js";

// Generate and return a CSRF token
const getCsrfToken = (req, res) => {
  const csrfToken = generateCsrfToken(req, res);

  return res.status(200).json({
    success: true,
    csrfToken,
  });
};

export { getCsrfToken };
