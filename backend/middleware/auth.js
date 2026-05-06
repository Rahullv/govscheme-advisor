// backend/middleware/auth.js
// JWT-based auth middleware using jsonwebtoken.

import jwt from 'jsonwebtoken';
import { getUserById } from '../db/store.js';

const SECRET = () => process.env.JWT_SECRET || 'fallback-secret-change-me';

/** Sign a JWT for a user id (24h expiry) */
export const signToken = (userId) => jwt.sign({ userId }, SECRET(), { expiresIn: '24h' });

/** Verify and return decoded payload or null */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, SECRET());
  } catch {
    return null;
  }
};

/** Express middleware: require valid JWT → req.user */
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ success: false, error: 'Authentication required.' });

  const payload = verifyToken(header.split(' ')[1]);
  if (!payload)
    return res.status(401).json({ success: false, error: 'Invalid or expired token.' });

  const user = getUserById(payload.userId);
  if (!user)
    return res.status(401).json({ success: false, error: 'User not found.' });

  req.user = user;
  next();
};

/** Express middleware: attach user if token present, but do not block */
export const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const payload = verifyToken(header.split(' ')[1]);
    if (payload) req.user = getUserById(payload.userId) || null;
  }
  next();
};
