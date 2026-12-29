import { rateLimit } from 'express-rate-limit';

// Per IP address, counted separately from the applications
export const contactRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages' },
});
