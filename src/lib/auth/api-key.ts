/**
 * api-key.ts — API key generation, hashing, and verification for ClawPub
 * Format: agdot_sk_ + 32 random chars
 */

import { randomBytes, createHash } from 'crypto';

const API_KEY_PREFIX = 'agdot_sk_';
const KEY_LENGTH = 32;

/** Generate a new API key. Returns the full plaintext key (show once) and the hash for storage. */
export function generateApiKey(): { key: string; prefix: string; hash: string } {
  const random = randomBytes(KEY_LENGTH).toString('base64url').slice(0, KEY_LENGTH);
  const key = `${API_KEY_PREFIX}${random}`;
  const prefix = key.slice(0, 16); // agdot_sk_ + 7 chars
  const hash = hashApiKey(key);
  return { key, prefix, hash };
}

/** Hash an API key with SHA-256 */
export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/** Verify a key against a stored hash */
export function verifyApiKey(key: string, storedHash: string): boolean {
  const hash = hashApiKey(key);
  // Constant-time comparison
  if (hash.length !== storedHash.length) return false;
  let result = 0;
  for (let i = 0; i < hash.length; i++) {
    result |= hash.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return result === 0;
}

/** Check if a string looks like a valid API key */
export function isValidApiKeyFormat(key: string): boolean {
  return key.startsWith(API_KEY_PREFIX) && key.length === API_KEY_PREFIX.length + KEY_LENGTH;
}
