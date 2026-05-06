// backend/routes/auth.js
// POST /auth/register
// POST /auth/login
// GET  /auth/me   (protected)

import express from 'express';
import { createUser, findUser } from '../db/store.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  const result = createUser({ name, email, password });
  if (!result.ok) return res.status(400).json({ success: false, error: result.error });

  const token = signToken(result.user.id);
  const { passwordHash, ...safeUser } = result.user;
  return res.status(201).json({ success: true, token, user: safeUser });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, error: 'Email and password required.' });

  const user = findUser(email, password);
  if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

  const token = signToken(user.id);
  const { passwordHash, ...safeUser } = user;
  return res.json({ success: true, token, user: safeUser });
});

router.get('/me', requireAuth, (req, res) => {
  const { passwordHash, ...safeUser } = req.user;
  return res.json({ success: true, user: safeUser });
});

export default router;
