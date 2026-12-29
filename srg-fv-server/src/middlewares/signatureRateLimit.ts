import { rateLimit } from 'express-rate-limit';

// Per IP address, counted separately from the applications
export const signatureRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many signatures' },
});
