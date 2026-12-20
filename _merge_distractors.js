#!/usr/bin/env node
/**
 * Phase 18.3 merge: Apply Codex agent distractor rewrites to card files.
 * Reads /tmp/distractor_fix/D{NN}.json for each domain, patches cards in the 10 card files.
 */
const fs = require('fs');
const path = require('path');

const CARD_FILES = [
  '_cards_upgraded_A.json', '_cards_upgraded_B.json', '_cards_upgraded_C.json',
  '_cards_upgraded_D.json', '_cards_upgraded_E.json',
  '_cards_new_A.json', '_cards_new_B.json', '_cards_new_C.json',
  '_cards_new_D.json', '_cards_new_E.json'
];

const FIX_DIR = '/tmp/distractor_fix';

// Load all domain fixes into a map by card ID
const fixMap = new Map();
let fixCount = 0;
for (let d = 1; d <= 15; d++) {
  const dd = d.toString().padStart(2, '0');
  const fp = path.join(FIX_DIR, `D${dd}.json`);
  if (!fs.existsSync(fp)) {
    console.log(`WARNING: ${fp} not found — domain ${dd} not patched`);
    continue;
  }
  try {
    const fixes = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (!Array.isArray(fixes)) {
      console.log(`WARNING: ${fp} is not an array — skipping`);
      continue;
    }
    for (const fix of fixes) {
      if (!fix.id || !fix.distractors) {
        console.log(`WARNING: ${fp} entry missing required fields: ${JSON.stringify(fix).slice(0, 100)}`);
        continue;
      }
      // Validate distractors
      if (!Array.isArray(fix.distractors) || fix.distractors.length < 3) {
        console.log(`WARNING: ${fix.id} has ${fix.distractors?.length || 0} distractors (need 3)`);
        continue;
      }
      // Ensure all distractors are strings
      fix.distractors = fix.distractors.slice(0, 3).map(d =>
        typeof d === 'object' ? (d.text || String(d)) : String(d)
      );
      fixMap.set(fix.id, fix);
      fixCount++;
    }
    console.log(`Loaded ${fixes.length} fixes from D${dd}`);
  } catch (e) {
    console.log(`ERROR parsing ${fp}: ${e.message}`);
  }
}

console.log(`\nTotal fixes loaded: ${fixCount}`);
if (fixCount === 0) { console.log('No fixes to apply. Exiting.'); process.exit(1); }

// Fail-fast: count total cards across all files and require 100% coverage unless --partial flag
const expectedCards = new Set();
for (const file of CARD_FILES) {
  const fp = path.join(__dirname, file);
  if (!fs.existsSync(fp)) continue;
  JSON.parse(fs.readFileSync(fp, 'utf8')).forEach(c => expectedCards.add(c.id));
}
const missing = [...expectedCards].filter(id => !fixMap.has(id));
if (missing.length > 0 && !process.argv.includes('--partial')) {
  console.error(`FATAL: ${missing.length} cards have no fix (e.g. ${missing.slice(0,5).join(', ')}). Pass --partial to allow incomplete merge.`);
  process.exit(1);
}

// Apply fixes to card files
let patched = 0, notFound = 0, filesModified = 0;
for (const file of CARD_FILES) {
  const fp = path.join(__dirname, file);
  if (!fs.existsSync(fp)) continue;
  const cards = JSON.parse(fs.readFileSync(fp, 'utf8'));
  let filePatches = 0;

  for (const card of cards) {
    const fix = fixMap.get(card.id);
    if (!fix) continue;

    // Apply correctChoice: use agent-provided, or auto-generate from back.answer
    if (fix.correctChoice) {
      card.front.correctChoice = fix.correctChoice;
    } else {
      // Extract first sentence from back.answer, cap at 150 chars
      const answer = card.back?.answer || '';
      let cc = answer.split(/(?<=[.!])\s/)[0] || answer.slice(0, 150);
      if (cc.length > 150) cc = cc.slice(0, 147) + '...';
      card.front.correctChoice = cc;
    }

    // Apply distractors (plain strings only)
    card.front.distractors = fix.distractors;

    filePatches++;
    patched++;
  }

  if (filePatches > 0) {
    fs.writeFileSync(fp, JSON.stringify(cards, null, 2) + '\n');
    filesModified++;
    console.log(`${file}: ${filePatches} cards patched`);
  } else {
    console.log(`${file}: 0 patches (no matching IDs)`);
  }
}

// Report unmatched fixes
const cardIds = new Set();
for (const file of CARD_FILES) {
  const fp = path.join(__dirname, file);
  if (!fs.existsSync(fp)) continue;
  JSON.parse(fs.readFileSync(fp, 'utf8')).forEach(c => cardIds.add(c.id));
}
const unmatched = [...fixMap.keys()].filter(id => !cardIds.has(id));
if (unmatched.length > 0) {
  console.log(`\nWARNING: ${unmatched.length} fix IDs not found in card files:`, unmatched.join(', '));
}

console.log(`\n=== MERGE COMPLETE ===`);
console.log(`Cards patched: ${patched} / ${fixCount} fixes loaded`);
console.log(`Files modified: ${filesModified}`);
console.log(`Unmatched: ${unmatched.length}`);

if (patched < fixCount * 0.9) {
  console.log(`\nWARNING: Less than 90% of fixes applied. Check for ID mismatches.`);
}
