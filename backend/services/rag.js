// backend/services/rag.js
// Core RAG pipeline: embed → Pinecone query → LLM → structured JSON.

import { generateEmbedding, generateAnswer, generateAnswerHindi, cleanJson } from '../utils/gemini.js';
import { getPineconeIndex } from '../utils/pinecone.js';

const TOP_K = 8;

/** Build a readable context string from Pinecone matches */
export const buildContext = (matches) =>
  matches
    .map(
      (m, i) => `[Document ${i + 1}]
Scheme: ${m.metadata.scheme}
Category: ${m.metadata.category}
Level: ${m.metadata.level}
Description: ${m.metadata.description}
Eligibility: ${m.metadata.eligibility}
Benefits: ${m.metadata.benefits}
Apply Link: ${m.metadata.apply_link}`
    )
    .join('\n\n---\n\n');

/** Normalise a single result object */
const norm = (r) => ({
  scheme:      r.scheme      || '',
  category:    r.category    || '',
  level:       r.level       || '',
  description: r.description || '',
  eligibility: r.eligibility || '',
  benefits:    r.benefits    || '',
  apply_link:  r.apply_link  || '#',
});

/**
 * Main RAG query.
 * @param {string} question
 * @param {'en'|'hi'} language
 */
export const querySchemes = async (question, language = 'en') => {
  // 1. Embed question
  const vector = await generateEmbedding(question);

  // 2. Query Pinecone
  const index = await getPineconeIndex();
  const qr = await index.query({ vector, topK: TOP_K, includeMetadata: true });

  if (!qr.matches?.length)
    return { success: true, results: [], message: 'No relevant schemes found.' };

  // 3. Build context
  const context = buildContext(qr.matches);

  // 4. Generate structured answer
  const raw = language === 'hi'
    ? await generateAnswerHindi(context, question)
    : await generateAnswer(context, question);

  const parsed = cleanJson(raw);
  if (!Array.isArray(parsed.results)) throw new Error('Unexpected LLM response format');

  return { success: true, results: parsed.results.map(norm) };
};

/**
 * Filter schemes by metadata from Pinecone.
 */
export const filterByMeta = async (category, level) => {
  const queryText = `${category || 'government'} ${level || ''} scheme India`.trim();
  const vector = await generateEmbedding(queryText);
  const index  = await getPineconeIndex();

  const filter = {};
  if (category && category !== 'all') filter.category = { $eq: category.toLowerCase() };
  if (level    && level    !== 'all') filter.level    = { $eq: level.toLowerCase()    };

  const qr = await index.query({
    vector,
    topK: 20,
    includeMetadata: true,
    filter: Object.keys(filter).length ? filter : undefined,
  });

  return {
    success: true,
    results: (qr.matches || []).map((m) => norm(m.metadata)),
  };
};
