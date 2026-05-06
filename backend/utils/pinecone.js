// backend/utils/pinecone.js
// Singleton Pinecone client and index accessor.

import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

let _client = null;

export const getPineconeClient = async () => {
  if (_client) return _client;
  if (!process.env.PINECONE_API_KEY) throw new Error('PINECONE_API_KEY not set');
  _client = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  return _client;
};

export const getPineconeIndex = async () => {
  const client = await getPineconeClient();
  const indexName = process.env.PINECONE_INDEX_NAME || 'schemes-index';
  return client.index(indexName);
};
