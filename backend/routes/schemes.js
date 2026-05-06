// backend/routes/schemes.js
// POST /ask   – RAG question answering (multilingual)
// POST /filter – metadata-based filtering

import express from 'express';
import { querySchemes, filterByMeta } from '../services/rag.js';
import { recordQuery } from '../db/store.js';

const router = express.Router();

// POST /ask
router.post('/ask', async (req, res) => {
  const { question, language } = req.body;

  if (!question || typeof question !== 'string' || !question.trim())
    return res.status(400).json({ success: false, error: 'question is required.' });
  if (question.trim().length > 500)
    return res.status(400).json({ success: false, error: 'question must be under 500 chars.' });

  const lang = ['en', 'hi'].includes(language) ? language : 'en';

  try {
    const result = await querySchemes(question.trim(), lang);
    recordQuery({ question: question.trim(), language: lang, resultCount: result.results?.length ?? 0 });
    return res.json(result);
  } catch (err) {
    console.error('POST /ask error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to process question.' });
  }
});

// POST /filter
router.post('/filter', async (req, res) => {
  const { category, level } = req.body;
  const validCats   = ['farmer', 'women', 'student', 'health', 'employment', 'housing', 'all'];
  const validLevels = ['central', 'state', 'all'];

  if (category && !validCats.includes(category.toLowerCase()))
    return res.status(400).json({ success: false, error: `Invalid category. Use one of: ${validCats.join(', ')}` });
  if (level && !validLevels.includes(level.toLowerCase()))
    return res.status(400).json({ success: false, error: `Invalid level. Use one of: ${validLevels.join(', ')}` });

  try {
    const result = await filterByMeta(category, level);
    return res.json(result);
  } catch (err) {
    console.error('POST /filter error:', err.message);
    return res.status(500).json({ success: false, error: 'Filter failed.' });
  }
});

// GET /health
router.get('/health', (_req, res) => {
  res.json({ success: true, message: '🇮🇳 GovScheme Advisor API is running.' });
});

export default router;
