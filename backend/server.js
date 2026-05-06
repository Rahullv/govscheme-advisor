// backend/server.js
// Main Express server — mounts all routes, CORS, JSON middleware.

import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';

import schemeRoutes  from './routes/schemes.js';
import authRoutes    from './routes/auth.js';
import savedRoutes   from './routes/saved.js';
import adminRoutes   from './routes/admin.js';
import featureRoutes from './routes/features.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin:           process.env.FRONTEND_URL || '*',
  methods:          ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders:   ['Content-Type', 'Authorization', 'x-admin-key'],
}));
app.use(express.json({ limit: '2mb' }));
 
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/',       schemeRoutes);   // GET /health, POST /ask, POST /filter
app.use('/auth',   authRoutes);     // POST /auth/register, /auth/login, GET /auth/me
app.use('/save',   savedRoutes);    // GET/POST/DELETE /save
app.use('/admin',  adminRoutes);    // GET /admin/stats, POST /admin/click
app.use('/',       featureRoutes);  // POST /eligibility, /compare, /recommend, /explain, /guide, GET /suggest

// Root info
app.get('/', (_req, res) =>
  res.json({
    name: '🇮🇳 GovScheme Advisor API v2',
    endpoints: {
      'POST /ask':          'RAG question answering (language: en|hi)',
      'POST /filter':       'Filter by category/level',
      'GET  /health':       'Health check',
      'POST /eligibility':  'Eligibility check by profile',
      'POST /compare':      'Compare 2-4 schemes',
      'POST /recommend':    'Auto-recommend by profile',
      'POST /explain':      'Explain scheme in simple language',
      'POST /guide':        'Step-by-step application guide',
      'GET  /suggest':      'Search suggestions (?q=)',
      'POST /auth/register':'Register',
      'POST /auth/login':   'Login',
      'GET  /auth/me':      'Current user (JWT)',
      'GET  /admin/stats':  'Dashboard stats (x-admin-key)',
      'POST /admin/click':  'Record apply click',
      'GET  /save':         'List saved schemes (JWT)',
      'POST /save':         'Save scheme (JWT)',
      'DELETE /save':       'Remove saved scheme (JWT)',
    },
  })
);

// ─── Error handlers ───────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

app.use((req, res) =>
  res.status(404).json({ success: false, error: `${req.method} ${req.path} not found.` })
);

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server is running on PORT  ->  http://localhost:${PORT}`);
});

export default app;
