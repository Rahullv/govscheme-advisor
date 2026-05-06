// backend/db/store.js
// In-memory stores for users, saved schemes, and analytics.
// Replace with MongoDB/Redis for production.

import crypto from 'crypto';

// ─── Users ────────────────────────────────────────────────────────────────────
const users = new Map(); // email → user object

const hashPw = (pw) =>
  crypto.createHmac('sha256', 'govscheme-salt-2024').update(pw).digest('hex');

export const createUser = ({ name, email, password }) => {
  if (!name || !email || !password) return { ok: false, error: 'All fields required.' };
  if (password.length < 6) return { ok: false, error: 'Password must be ≥ 6 chars.' };
  const key = email.toLowerCase();
  if (users.has(key)) return { ok: false, error: 'Email already registered.' };

  const user = {
    id:           `u_${Date.now()}`,
    name:         name.trim(),
    email:        key,
    passwordHash: hashPw(password),
    savedSchemes: [],
    createdAt:    new Date().toISOString(),
  };
  users.set(key, user);
  return { ok: true, user };
};

export const findUser = (email, password) => {
  const user = users.get(email.toLowerCase());
  if (!user || user.passwordHash !== hashPw(password)) return null;
  return user;
};

export const getUserById = (id) => {
  for (const u of users.values()) if (u.id === id) return u;
  return null;
};

// ─── Saved schemes ────────────────────────────────────────────────────────────
export const saveScheme = (userId, scheme) => {
  const user = getUserById(userId);
  if (!user) return { ok: false, error: 'User not found.' };
  if (user.savedSchemes.find((s) => s.scheme === scheme.scheme))
    return { ok: false, error: 'Already saved.' };
  user.savedSchemes.push({ ...scheme, savedAt: new Date().toISOString() });
  return { ok: true, savedSchemes: user.savedSchemes };
};

export const removeSaved = (userId, schemeName) => {
  const user = getUserById(userId);
  if (!user) return { ok: false, error: 'User not found.' };
  user.savedSchemes = user.savedSchemes.filter((s) => s.scheme !== schemeName);
  return { ok: true, savedSchemes: user.savedSchemes };
};

export const getSaved = (userId) => {
  const user = getUserById(userId);
  if (!user) return { ok: false, error: 'User not found.' };
  return { ok: true, savedSchemes: user.savedSchemes };
};

// ─── Analytics ────────────────────────────────────────────────────────────────
const analytics = {
  queries:      [],          // { question, language, resultCount, ts }
  schemeCounts: {},          // schemeName → view count
  applyCounts:  {},          // schemeName → click count
  searchCounts: {},          // query → count
};

export const recordQuery = ({ question, language = 'en', resultCount = 0 }) => {
  analytics.queries.push({ question, language, resultCount, ts: new Date().toISOString() });
  if (analytics.queries.length > 1000) analytics.queries.shift();
  const k = question.toLowerCase().trim();
  analytics.searchCounts[k] = (analytics.searchCounts[k] || 0) + 1;
};

export const recordSchemeView = (name) => {
  analytics.schemeCounts[name] = (analytics.schemeCounts[name] || 0) + 1;
};

export const recordApplyClick = (name) => {
  analytics.applyCounts[name] = (analytics.applyCounts[name] || 0) + 1;
};

export const getStats = () => {
  const now = Date.now();
  const last24h = analytics.queries.filter(
    (q) => now - new Date(q.ts).getTime() < 86_400_000
  ).length;

  const langBreakdown = analytics.queries.reduce((acc, q) => {
    acc[q.language] = (acc[q.language] || 0) + 1;
    return acc;
  }, {});

  const top = (obj, n = 10) =>
    Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([name, count]) => ({ name, count }));

  return {
    totalQueries: analytics.queries.length,
    last24h,
    langBreakdown,
    topSearches:   top(analytics.searchCounts),
    topSchemes:    top(analytics.schemeCounts),
    topApplyClicks: top(analytics.applyCounts),
    recentQueries: analytics.queries.slice(-20).reverse(),
  };
};
