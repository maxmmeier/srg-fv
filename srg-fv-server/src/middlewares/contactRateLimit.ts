import { rateLimit } from 'express-rate-limit';

// Per IP address, counted separately from the applications
export const contactRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages' },
});

// Per email address, so that nobody can be flooded with confirmations from
// many IP addresses. Needs validated data.
export const contactRecipientRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.body.email.toLowerCase(),
  message: { error: 'Too many messages' },
});
