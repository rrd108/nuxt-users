import crypto from 'node:crypto'

/**
 * Session tokens are stored as their SHA-256 hash: the cookie holds the token, the database only its hash,
 * so a leaked database dump or backup holds no usable session. Every lookup hashes the cookie value first.
 */
export const hashSessionToken = (token: string): string => crypto.createHash('sha256').update(token).digest('hex')
