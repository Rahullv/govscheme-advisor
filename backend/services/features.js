// backend/services/features.js
// Extended AI features: eligibility, compare, recommend, explain, guide, suggest.

import { generateEmbedding, llmRaw, cleanJson } from '../utils/gemini.js';
import { getPineconeIndex } from '../utils/pinecone.js';
import { buildContext } from './rag.js';

const fetchTopK = async (queryText, k = 15, filter = undefined) => {
  const vector = await generateEmbedding(queryText);
  const index  = await getPineconeIndex();
  const qr     = await index.query({ vector, topK: k, includeMetadata: true, filter });
  return qr.matches || [];
};

// ─── Eligibility ──────────────────────────────────────────────────────────────

export const checkEligibility = async (profile) => {
  const { age, income, state, occupation, gender } = profile;
  const qt = `government scheme for ${occupation || 'citizen'} ${gender || ''} age ${age || ''} income ${income || ''} ${state || 'India'}`;
  const matches = await fetchTopK(qt, 15);
  const context = buildContext(matches);

  const profileStr = Object.entries(profile)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');

  const prompt = `You are an Indian government scheme eligibility expert.
Respond ONLY with valid JSON — no markdown, no extra text.

USER PROFILE: ${profileStr}

AVAILABLE SCHEMES:
---
${context}
---

Analyse each scheme for this profile. Return:
{
  "eligible": [
    { "scheme": "", "category": "", "level": "", "description": "", "eligibility": "", "benefits": "", "apply_link": "", "reason": "why qualified" }
  ],
  "notEligible": [
    { "scheme": "", "level": "", "apply_link": "", "reason": "why NOT qualified" }
  ]
}`;

  const raw = await llmRaw(prompt);
  return cleanJson(raw);
};

// ─── Compare ─────────────────────────────────────────────────────────────────

export const compareSchemes = async (schemeNames) => {
  const allMatches = [];
  for (const name of schemeNames) {
    const m = await fetchTopK(name, 2);
    allMatches.push(...m);
  }
  const context = buildContext(allMatches);

  const prompt = `You are a government scheme comparison expert.
Respond ONLY with valid JSON — no markdown.

Compare: ${schemeNames.join(' vs ')}

SCHEME DATA:
---
${context}
---

Return:
{
  "comparison": {
    "schemes": ${JSON.stringify(schemeNames)},
    "table": [
      { "aspect": "Category",          "values": {} },
      { "aspect": "Level",             "values": {} },
      { "aspect": "Target Beneficiary","values": {} },
      { "aspect": "Key Benefits",      "values": {} },
      { "aspect": "Eligibility",       "values": {} },
      { "aspect": "Apply Link",        "values": {} }
    ],
    "summary": "2-sentence summary of key differences",
    "recommendation": "Which scheme is better for whom"
  }
}`;

  const raw = await llmRaw(prompt);
  return cleanJson(raw);
};

// ─── Recommend ────────────────────────────────────────────────────────────────

export const recommendSchemes = async (profile) => {
  const result = await checkEligibility(profile);
  const results = (result.eligible || []).map((s) => ({
    scheme:      s.scheme      || '',
    category:    s.category    || '',
    level:       s.level       || '',
    description: s.description || '',
    eligibility: s.eligibility || '',
    benefits:    s.benefits    || '',
    apply_link:  s.apply_link  || '#',
    matchReason: s.reason      || '',
  }));
  return { success: true, results, profile };
};

// ─── Explain Simply ───────────────────────────────────────────────────────────

export const explainSimply = async (scheme) => {
  const prompt = `Explain this Indian government scheme in very simple language a rural citizen with basic literacy can understand.
Use short sentences. Avoid jargon. Respond ONLY with JSON — no markdown.

SCHEME: ${scheme.scheme}
DESCRIPTION: ${scheme.description}
ELIGIBILITY: ${scheme.eligibility}
BENEFITS: ${scheme.benefits}

Return:
{
  "scheme": "${scheme.scheme}",
  "simpleExplanation": "3-4 very simple sentences",
  "whoIsItFor": "One sentence",
  "whatYouGet": "One sentence",
  "howToApply": "One sentence",
  "apply_link": "${scheme.apply_link || '#'}"
}`;

  const raw = await llmRaw(prompt);
  return cleanJson(raw);
};

// ─── Application Guide ────────────────────────────────────────────────────────

export const getGuide = async (scheme) => {
  const prompt = `Generate a practical step-by-step application guide for this Indian government scheme.
Respond ONLY with JSON — no markdown.

SCHEME: ${scheme.scheme}
ELIGIBILITY: ${scheme.eligibility}
APPLY LINK: ${scheme.apply_link || '#'}

Return:
{
  "scheme": "${scheme.scheme}",
  "apply_link": "${scheme.apply_link || '#'}",
  "documentsRequired": ["document 1", "document 2"],
  "steps": [
    { "step": 1, "title": "Step title", "description": "Detailed instruction" }
  ],
  "tips": ["tip 1", "tip 2"],
  "estimatedTime": "e.g. 30 minutes online"
}`;

  const raw = await llmRaw(prompt);
  return cleanJson(raw);
};

// ─── Suggest ─────────────────────────────────────────────────────────────────

export const getSuggestions = async (partial) => {
  if (!partial || partial.trim().length < 2) return { success: true, suggestions: [] };

  const matches = await fetchTopK(partial.trim(), 15);
  const names   = matches.map((m) => m.metadata.scheme).slice(0, 25).join(', ');

  const prompt = `Given partial search query: "${partial}"
Available Indian government schemes: ${names}

Return 5 relevant natural-language search query suggestions as JSON — no markdown:
{ "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4", "suggestion 5"] }`;

  const raw  = await llmRaw(prompt);
  const data = cleanJson(raw);
  return { success: true, suggestions: data.suggestions || [] };
};
