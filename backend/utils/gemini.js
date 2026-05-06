// backend/utils/gemini.js
// Initialises Gemini client and exports:
//   generateEmbedding  – 768-dim vector for a text string
//   generateAnswer     – English structured JSON answer
//   generateAnswerHindi – same but in Hindi (Devanagari)

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set in .env');
}

const genAI       = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const embedModel  = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
const llmModel    = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// ── Shared helpers ──────────────────────────────────────────────────────────

/** Strip markdown code-fences and parse JSON */
export const cleanJson = (raw) =>
  JSON.parse(raw.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim());

/** Generate a 768-dim embedding vector */
export const generateEmbedding = async (text) => {
  const result = await embedModel.embedContent(text);
  return result.embedding.values;
};

// ── Core prompt builder ─────────────────────────────────────────────────────

const buildSchemePrompt = (context, question, language) => {
  const langInstruction =
    language === 'hi'
      ? `LANGUAGE RULE: Write ALL text fields (description, eligibility, benefits) in simple Hindi (Devanagari script). DO NOT translate scheme names, category names, level names, or URLs.`
      : `LANGUAGE RULE: Respond in English.`;

  return `You are an expert Indian Government Scheme Advisor AI.
Respond with ONLY a valid JSON object — NO markdown, NO extra text, NO explanations.

${langInstruction}

STRICT RULES:
1. Use ONLY the provided context below — never invent schemes.
2. Return a JSON object: { "results": [ ... ] }
3. Every result MUST include ALL seven fields: scheme, category, level, description, eligibility, benefits, apply_link.
4. apply_link must always be the exact URL from context.
5. Return 1–10 of the most relevant schemes.

CONTEXT:
---
${context}
---

USER QUESTION: ${question}

RESPOND ONLY WITH:
{
  "results": [
    {
      "scheme": "",
      "category": "",
      "level": "",
      "description": "",
      "eligibility": "",
      "benefits": "",
      "apply_link": ""
    }
  ]
}`;
};

/** Generate English answer from retrieved context */
export const generateAnswer = async (context, question) => {
  const result = await llmModel.generateContent(buildSchemePrompt(context, question, 'en'));
  return result.response.text();
};

/** Generate Hindi answer from retrieved context */
export const generateAnswerHindi = async (context, question) => {
  const result = await llmModel.generateContent(buildSchemePrompt(context, question, 'hi'));
  return result.response.text();
};

// ── Extended LLM functions ─────────────────────────────────────────────────

export const llmRaw = async (prompt) => {
  const result = await llmModel.generateContent(prompt);
  return result.response.text();
};
