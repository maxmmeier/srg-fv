import { randomBytes } from 'crypto';
import { CappedMap, create, randomInt } from 'altcha-lib/frameworks/express';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

// ALTCHA: the browser has to solve a small computing task. Runs completely on
// this server, without cookies and without a third party.
//
// The secrets and the used tasks only live in memory, which works because there
// is only one server process, see docker-compose.yml. After a restart, visitors
// just have to tick the box again.
const captcha = create({
  hmacSignatureSecret: randomBytes(32).toString('hex'),
  hmacKeySignatureSecret: randomBytes(32).toString('hex'),
  deriveKey,
  createChallengeParameters: () => ({
    algorithm: 'PBKDF2/SHA-256',
    cost: 5000,
    // About 2 seconds on a PC, phones take longer
    counter: randomInt(3000, 1500),
    expiresAt: new Date(Date.now() + 20 * 60 * 1000),
  }),
  // Every solution can only be used once
  store: new CappedMap<string, boolean>({ maxSize: 10000 }),
});

export const createCaptcha = captcha.challengeHandler;

// Expects the solution in the field "altcha", responds with 403 if it is wrong
export const requireCaptcha = captcha.middleware();
