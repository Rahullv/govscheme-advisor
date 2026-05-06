// frontend/src/services/api.js
// Centralised Axios client for all backend API calls.

import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const client = axios.create({
  baseURL: BASE,
  timeout: 45_000,
  headers: { 'Content-Type': 'application/json' },
});

// Unwrap data; throw readable error
client.interceptors.response.use(
  (r) => r.data,
  (err) =>
    Promise.reject(new Error(err.response?.data?.error || err.message || 'Request failed'))
);

const auth = (token) => (token ? { headers: { Authorization: `Bearer ${token}` } } : {});

// ── Core ─────────────────────────────────────────────────────────────────────
export const askQuestion   = (question, language = 'en') => client.post('/ask', { question, language });
export const filterSchemes = (category, level)           => client.post('/filter', { category, level });
export const checkHealth   = ()                           => client.get('/health');

// ── Auth ─────────────────────────────────────────────────────────────────────
export const registerUser  = (name, email, password) => client.post('/auth/register', { name, email, password });
export const loginUser     = (email, password)        => client.post('/auth/login', { email, password });
export const getMe         = (token)                  => client.get('/auth/me', auth(token));

// ── Saved ────────────────────────────────────────────────────────────────────
export const getSaved      = (token)             => client.get('/save', auth(token));
export const saveScheme    = (scheme, token)      => client.post('/save', { scheme }, auth(token));
export const unsaveScheme  = (schemeName, token)  =>
  client.delete('/save', { ...auth(token), data: { schemeName } });

// ── Admin ────────────────────────────────────────────────────────────────────
export const getAdminStats  = (key) => client.get('/admin/stats', { headers: { 'x-admin-key': key } });
export const postApplyClick = (schemeName) => client.post('/admin/click', { schemeName });

// ── Features ─────────────────────────────────────────────────────────────────
export const checkEligibility  = (profile)  => client.post('/eligibility', { profile });
export const compareSchemes    = (schemes)  => client.post('/compare', { schemes });
export const getRecommendations= (profile)  => client.post('/recommend', { profile });
export const explainScheme     = (scheme)   => client.post('/explain', { scheme });
export const getGuide          = (scheme)   => client.post('/guide', { scheme });
export const getSuggestions    = (q)        => client.get(`/suggest?q=${encodeURIComponent(q)}`);
