#!/usr/bin/env node
/**
 * Phase 18.2: Normalize distractor formats across all card files.
 * - Object {text, why} → extract .text as plain string
 * - Strip "A:", "B:", "C:", "D:" prefixes
 * - Strip "(wrong because..." trailing explanations
 * - Cap at 200 chars
 * - Report per-file changes
 */
const fs = require('fs');
const path = require('path');

const FILES = [
  '_cards_upgraded_A.json', '_cards_upgraded_B.json', '_cards_upgraded_C.json',
  '_cards_upgraded_D.json', '_cards_upgraded_E.json',
  '_cards_new_A.json', '_cards_new_B.json', '_cards_new_C.json',
  '_cards_new_D.json', '_cards_new_E.json'
];

let totalCards = 0, totalFixed = 0;

for (const file of FILES) {
  const fp = path.join(__dirname, file);
  if (!fs.existsSync(fp)) { console.log(`SKIP ${file} (not found)`); continue; }
  const cards = JSON.parse(fs.readFileSync(fp, 'utf8'));
  let objToStr = 0, prefixStrip = 0, wrongStrip = 0, truncated = 0;

  for (const card of cards) {
    if (!card.front || !card.front.distractors) continue;
    totalCards++;
    card.front.distractors = card.front.distractors.map(d => {
      // Step 1: Object → string (only supported shape: {text, why})
      if (typeof d === 'object' && d !== null) {
        if (typeof d.text === 'string') {
          d = d.text;
        } else {
          console.error(`FATAL: ${card.id} has malformed distractor object: ${JSON.stringify(d).slice(0,80)}`);
          process.exit(1);
        }
        objToStr++;
      }
      // Step 2: Strip letter prefixes like "A: ", "B) ", "C. "
      const prefixMatch = d.match(/^[A-Da-d][:.)]\s*/);
      if (prefixMatch) {
        d = d.slice(prefixMatch[0].length);
        prefixStrip++;
      }
      // Step 3: Strip "(wrong because..." and "(wrong --" and similar trailing explanations
      const wrongMatch = d.match(/\s*\(wrong\b.*$/i);
      if (wrongMatch) {
        d = d.slice(0, wrongMatch.index).trim();
        wrongStrip++;
      }
      // Step 4: Cap length
      if (d.length > 200) {
        d = d.slice(0, 197) + '...';
        truncated++;
      }
      return d;
    });
  }

  const changes = objToStr + prefixStrip + wrongStrip + truncated;
  if (changes > 0) {
    fs.writeFileSync(fp, JSON.stringify(cards, null, 2) + '\n');
    totalFixed++;
  }
  console.log(`${file.padEnd(30)} cards:${cards.length.toString().padStart(4)}  obj→str:${objToStr.toString().padStart(4)}  prefix:${prefixStrip.toString().padStart(4)}  wrongBecause:${wrongStrip.toString().padStart(4)}  truncated:${truncated.toString().padStart(3)}  ${changes > 0 ? 'WRITTEN' : 'clean'}`);
}

console.log(`\nTotal: ${totalCards} cards across ${FILES.length} files, ${totalFixed} files modified`);
