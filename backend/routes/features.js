// backend/routes/features.js
// POST /eligibility
// POST /compare
// POST /recommend
// POST /explain
// POST /guide
// GET  /suggest

import express from 'express';
import {
  checkEligibility,
  compareSchemes,
  recommendSchemes,
  explainSimply,
  getGuide,
  getSuggestions,
} from '../services/features.js';

const router = express.Router();

// ── /eligibility ──────────────────────────────────────────────────────────────
router.post('/eligibility', async (req, res) => {
  const { profile } = req.body;
  if (!profile || typeof profile !== 'object')
    return res.status(400).json({ success: false, error: 'profile object required.' });

  for (const f of ['age', 'income', 'occupation']) {
    if (profile[f] === undefined || profile[f] === '')
      return res.status(400).json({ success: false, error: `profile.${f} is required.` });
  }

  try {
    const result = await checkEligibility(profile);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('/eligibility error:', err.message);
    return res.status(500).json({ success: false, error: 'Eligibility check failed.' });
  }
});

// ── /compare ──────────────────────────────────────────────────────────────────
router.post('/compare', async (req, res) => {
  const { schemes } = req.body;
  if (!Array.isArray(schemes) || schemes.length < 2)
    return res.status(400).json({ success: false, error: 'Provide at least 2 scheme names.' });
  if (schemes.length > 4)
    return res.status(400).json({ success: false, error: 'Maximum 4 schemes at once.' });

  try {
    const result = await compareSchemes(schemes);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('/compare error:', err.message);
    return res.status(500).json({ success: false, error: 'Comparison failed.' });
  }
});

// ── /recommend ────────────────────────────────────────────────────────────────
router.post('/recommend', async (req, res) => {
  const { profile } = req.body;
  if (!profile || typeof profile !== 'object')
    return res.status(400).json({ success: false, error: 'profile object required.' });

  try {
    const result = await recommendSchemes(profile);
    return res.json(result);
  } catch (err) {
    console.error('/recommend error:', err.message);
    return res.status(500).json({ success: false, error: 'Recommendation failed.' });
  }
});

// ── /explain ──────────────────────────────────────────────────────────────────
router.post('/explain', async (req, res) => {
  const { scheme } = req.body;
  if (!scheme?.scheme)
    return res.status(400).json({ success: false, error: 'scheme object required.' });

  try {
    const result = await explainSimply(scheme);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('/explain error:', err.message);
    return res.status(500).json({ success: false, error: 'Explanation failed.' });
  }
});

// ── /guide ────────────────────────────────────────────────────────────────────
router.post('/guide', async (req, res) => {
  const { scheme } = req.body;
  if (!scheme?.scheme)
    return res.status(400).json({ success: false, error: 'scheme object required.' });

  try {
    const result = await getGuide(scheme);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('/guide error:', err.message);
    return res.status(500).json({ success: false, error: 'Guide generation failed.' });
  }
});

// ── /suggest ──────────────────────────────────────────────────────────────────
router.get('/suggest', async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2)
    return res.json({ success: true, suggestions: [] });

  try {
    const result = await getSuggestions(q.trim());
    return res.json(result);
  } catch {
    return res.json({ success: true, suggestions: [] }); // fail silently for typeahead
  }
});

export default router;
