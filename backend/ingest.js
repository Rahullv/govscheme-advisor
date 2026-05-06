// backend/ingest.js
// ONE-TIME script: parse schemes.txt → Gemini embeddings → Pinecone upsert
// Usage: node ingest.js

import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { parseSchemes } from './utils/schemeParser.js';
import { generateEmbedding } from './utils/gemini.js';
import { getPineconeIndex } from './utils/pinecone.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const ingest = async () => {
  console.log('🚀 Starting ingestion…\n');

  // 1. Parse schemes
  const schemesPath = path.join(__dirname, '../data/schemes.txt');
  const schemes = parseSchemes(schemesPath);
  console.log(`📄 Parsed ${schemes.length} schemes\n`);

  // 2. Get Pinecone index
  const index = await getPineconeIndex();
  console.log(`🗂️  Connected to Pinecone index: "${process.env.PINECONE_INDEX_NAME}"\n`);

  // 3. Process in batches of 5
  const BATCH = 5;
  let done = 0;

  for (let i = 0; i < schemes.length; i += BATCH) {
    const batch = schemes.slice(i, i + BATCH);
    const vectors = [];

    for (const s of batch) {
      try {
        process.stdout.write(`  → Embedding: "${s.scheme}"\n`);
        const values = await generateEmbedding(s.text);
        vectors.push({
          id: s.id,
          values,
          metadata: {
            scheme:      s.scheme,
            category:    s.category.toLowerCase(),
            level:       s.level.toLowerCase(),
            description: s.description,
            eligibility: s.eligibility,
            benefits:    s.benefits,
            apply_link:  s.apply_link,
            text:        s.text,
          },
        });
        done++;
        await delay(150);
      } catch (err) {
        console.error(`  ❌ Failed "${s.scheme}":`, err.message);
      }
    }

    if (vectors.length > 0) {
      await index.upsert(vectors);
      console.log(`  ✅ Upserted ${vectors.length} vectors\n`);
    }

    if (i + BATCH < schemes.length) await delay(800);
  }

  console.log(`\n✅ Ingestion complete! ${done}/${schemes.length} schemes indexed.`);
  console.log('🎉 Start the server with: npm start\n');
};

ingest().catch((err) => {
  console.error('💥 Fatal:', err);
  process.exit(1);
});
