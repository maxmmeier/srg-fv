import { createHash, randomBytes } from 'crypto';

export function createToken(): string {
  return randomBytes(32).toString('base64url');
}

// Only the hash is stored, so the database alone cannot confirm anything
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
