// backend/routes/saved.js
// GET    /save   – list saved schemes
// POST   /save   – save a scheme
// DELETE /save   – remove a saved scheme

import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { saveScheme, removeSaved, getSaved } from '../db/store.js';

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const result = getSaved(req.user.id);
  return res.json({ success: result.ok, ...result });
});

router.post('/', requireAuth, (req, res) => {
  const { scheme } = req.body;
  if (!scheme?.scheme)
    return res.status(400).json({ success: false, error: 'scheme object with "scheme" name required.' });

  const result = saveScheme(req.user.id, scheme);
  if (!result.ok) return res.status(409).json({ success: false, error: result.error });
  return res.json({ success: true, ...result });
});

router.delete('/', requireAuth, (req, res) => {
  const { schemeName } = req.body;
  if (!schemeName)
    return res.status(400).json({ success: false, error: 'schemeName required.' });

  const result = removeSaved(req.user.id, schemeName);
  return res.json({ success: result.ok, ...result });
});

export default router;
