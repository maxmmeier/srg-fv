import { rateLimit } from 'express-rate-limit';

// Per IP address. High enough for several people signing up on one Wi-Fi.
export const applyRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many applications' },
});
