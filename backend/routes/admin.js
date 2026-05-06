// backend/routes/admin.js
// GET  /admin/stats  – dashboard analytics  (requires x-admin-key header)
// POST /admin/click  – record apply-link click (public)

import express from 'express';
import { getStats, recordApplyClick } from '../db/store.js';

const router = express.Router();

const requireAdmin = (req, res, next) => {
  const key = req.headers['x-admin-key'];
  if (!key || key !== (process.env.ADMIN_KEY || 'admin-bharat-2024'))
    return res.status(403).json({ success: false, error: 'Forbidden.' });
  next();
};

router.get('/stats', requireAdmin, (_req, res) => {
  return res.json({ success: true, stats: getStats() });
});

router.post('/click', (req, res) => {
  const { schemeName } = req.body;
  if (schemeName) recordApplyClick(schemeName);
  return res.json({ success: true });
});

export default router;
