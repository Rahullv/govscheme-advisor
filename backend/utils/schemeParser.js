// backend/utils/schemeParser.js
// Parses schemes.txt into structured JS objects.
// Each block starts with "Scheme:" and ends at the next block.

import fs from 'fs';

/**
 * Read and parse schemes.txt into an array of scheme objects.
 * @param {string} filePath  Absolute path to schemes.txt
 * @returns {Array<Object>}  Parsed scheme objects with a .text field for embedding
 */
export const parseSchemes = (filePath) => {
  const raw = fs.readFileSync(filePath, 'utf-8');

  // Split on each "Scheme:" line to get individual blocks
  const blocks = raw.split(/\n(?=Scheme:)/).filter((b) => b.trim().length > 0);

  const FIELD_HEADERS = [
    'scheme:', 'category:', 'level:', 'description:',
    'eligibility:', 'benefits:', 'apply link:',
  ];

  const extractField = (lines, label) => {
    const lower = label.toLowerCase();
    const startIdx = lines.findIndex((l) => l.toLowerCase().startsWith(lower));
    if (startIdx === -1) return '';

    // Value on the same line after the colon
    let value = lines[startIdx].substring(label.length).replace(/^:\s*/, '').trim();

    // Collect continuation lines (until next field header or blank line)
    for (let i = startIdx + 1; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      const isHeader = FIELD_HEADERS.some((h) => trimmed.toLowerCase().startsWith(h));
      if (isHeader || trimmed === '') break;
      value += ' ' + trimmed;
    }
    return value.trim();
  };

  const schemes = blocks
    .map((block, idx) => {
      const lines = block.split('\n');
      const scheme = {
        id: `scheme-${idx + 1}`,
        scheme:      extractField(lines, 'Scheme:'),
        category:    extractField(lines, 'Category:'),
        level:       extractField(lines, 'Level:'),
        description: extractField(lines, 'Description:'),
        eligibility: extractField(lines, 'Eligibility:'),
        benefits:    extractField(lines, 'Benefits:'),
        apply_link:  extractField(lines, 'Apply Link:'),
      };

      // Full concatenated text used for vector embedding
      scheme.text = [
        `Scheme: ${scheme.scheme}`,
        `Category: ${scheme.category}`,
        `Level: ${scheme.level}`,
        `Description: ${scheme.description}`,
        `Eligibility: ${scheme.eligibility}`,
        `Benefits: ${scheme.benefits}`,
        `Apply Link: ${scheme.apply_link}`,
      ].join('\n');

      return scheme;
    })
    .filter((s) => s.scheme && s.description);

  return schemes;
};
