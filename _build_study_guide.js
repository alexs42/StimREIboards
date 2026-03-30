#!/usr/bin/env node
/**
 * Build script: The Stim Room for the REI Boards
 * Copies _template.html → StimREIboards_v{X_YZ}.html and injects all content data.
 *
 * Usage: node _build_study_guide.js
 *
 * Reads:  _template.html,
 *         _cards_upgraded_{A-E}.json, _cards_new_{A-E}.json,
 *         _key_numbers.json, _definitions.json, _citations.json,
 *         _ts_D*_all.json (topic summaries), _tut_D*.json (tutorials)
 * Writes: StimREIboards_v{X_YZ}.html (versioned output)
 */

const fs = require('fs');
const path = require('path');

const DIR = __dirname;

function loadJSON(filename) {
  const fp = path.join(DIR, filename);
  if (!fs.existsSync(fp)) {
    console.warn(`  WARNING: ${filename} not found, skipping`);
    return null;
  }
  try {
    const raw = fs.readFileSync(fp, 'utf8');
    const data = JSON.parse(raw);
    const size = (fs.statSync(fp).size / 1024).toFixed(1);
    // Handle both array and object-wrapped formats
    if (Array.isArray(data)) {
      console.log(`  ${filename}: ${data.length} items (${size}KB)`);
      return data;
    } else if (data.topic_summaries) {
      console.log(`  ${filename}: ${data.topic_summaries.length} items [wrapped] (${size}KB)`);
      return data.topic_summaries;
    } else if (data.topics) {
      console.log(`  ${filename}: ${data.topics.length} items [wrapped] (${size}KB)`);
      return data.topics;
    } else {
      console.log(`  ${filename}: object (${size}KB)`);
      return data;
    }
  } catch (e) {
    console.error(`  ERROR parsing ${filename}: ${e.message}`);
    return null;
  }
}

function loadGlob(pattern) {
  const dir = DIR;
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return fs.readdirSync(dir)
    .filter(f => regex.test(f))
    .sort()
    .map(f => loadJSON(f))
    .filter(Boolean);
}

const APP_VERSION = 'v0.81-beta';

// Derive output filename from version: "v0.81-beta" → "StimREIboards_v0_81.html"
const versionSlug = APP_VERSION.replace(/^v/, '').replace(/-.*$/, '').replace(/\./g, '_');
const OUTPUT_NAME = `StimREIboards_v${versionSlug}.html`;

console.log(`\n=== The Stim Room for the REI Boards — Build (${APP_VERSION}) ===`);
console.log(`Output: ${OUTPUT_NAME}\n`);

// Load upgraded cards (Phase 1)
console.log('Loading upgraded cards...');
const upgradedBatches = loadGlob('_cards_upgraded_*.json');
const upgradedCards = upgradedBatches.flat();

// Load new cards (Phase 2)
console.log('\nLoading new cards...');
const newBatches = loadGlob('_cards_new_*.json');
const newCards = newBatches.flat();

// Merge all cards, deduplicate by ID
const allCards = [...upgradedCards, ...newCards];
const seen = new Set();
const uniqueCards = [];
allCards.forEach(c => {
  if (!seen.has(c.id)) { seen.add(c.id); uniqueCards.push(c); }
  else console.warn(`  Duplicate card ID: ${c.id}`);
});

// Load reference data
console.log('\nLoading reference data...');
const keyNumbers = loadJSON('_key_numbers.json') || [];
const definitions = loadJSON('_definitions.json') || [];
const citations = loadJSON('_citations.json') || [];
const seminalCitations = loadJSON('_seminal_citations.json') || [];

// Load topic summaries (Phase 3)
console.log('\nLoading topic summaries...');
const tsBatches = loadGlob('_ts_D*_all.json');
const topicSummaries = tsBatches.flat();

// Load tutorials (Phase 4)
console.log('\nLoading tutorials...');
const tutBatches = loadGlob('_tut_D*.json');
const tutorials = tutBatches.flat();

// Stats
console.log(`\n=== Totals ===`);
console.log(`  Cards: ${uniqueCards.length} (${upgradedCards.length} upgraded + ${newCards.length} new, ${allCards.length - uniqueCards.length} duplicates removed)`);
console.log(`  Key Numbers: ${keyNumbers.length}`);
console.log(`  Definitions: ${definitions.length}`);
console.log(`  Citations: ${citations.length}`);
console.log(`  Seminal Citations: ${seminalCitations.length}`);
console.log(`  Topic Summaries: ${topicSummaries.length}`);
console.log(`  Tutorials: ${tutorials.length}`);

// Domain distribution
const domDist = {};
uniqueCards.forEach(c => { domDist[c.domain] = (domDist[c.domain] || 0) + 1; });
console.log(`\nCard domain distribution:`);
Object.entries(domDist).sort((a, b) => a[0] - b[0]).forEach(([d, n]) => console.log(`  D${d}: ${n}`));

// Type distribution
const typeDist = {};
uniqueCards.forEach(c => { typeDist[c.type] = (typeDist[c.type] || 0) + 1; });
console.log(`\nCard type distribution:`);
Object.entries(typeDist).sort((a, b) => b[1] - a[1]).forEach(([t, n]) => console.log(`  ${t}: ${n}`));

// Topic domain distribution
const tsDist = {};
topicSummaries.forEach(t => { tsDist[t.domain] = (tsDist[t.domain] || 0) + 1; });
console.log(`\nTopic summary domain distribution:`);
Object.entries(tsDist).sort((a, b) => a[0] - b[0]).forEach(([d, n]) => console.log(`  D${d}: ${n}`));

// Tutorial domain distribution
const tutDist = {};
tutorials.forEach(t => { tutDist[t.domain] = (tutDist[t.domain] || 0) + 1; });
console.log(`\nTutorial domain distribution:`);
Object.entries(tutDist).sort((a, b) => a[0] - b[0]).forEach(([d, n]) => console.log(`  D${d}: ${n}`));

// Copy template → versioned output, then inject data
const templatePath = path.join(DIR, '_template.html');
const htmlPath = path.join(DIR, OUTPUT_NAME);
fs.copyFileSync(templatePath, htmlPath);
let html = fs.readFileSync(htmlPath, 'utf8');

// Inject data by replacing placeholder markers
const replacements = [
  ['const CARDS = /*CARDS_DATA*/[];', `const CARDS = /*CARDS_DATA*/${JSON.stringify(uniqueCards)};`],
  ['const KEY_NUMBERS = /*KEY_NUMBERS_DATA*/[];', `const KEY_NUMBERS = /*KEY_NUMBERS_DATA*/${JSON.stringify(keyNumbers)};`],
  ['const DEFINITIONS = /*DEFINITIONS_DATA*/[];', `const DEFINITIONS = /*DEFINITIONS_DATA*/${JSON.stringify(definitions)};`],
  ['const CITATIONS = /*CITATIONS_DATA*/[];', `const CITATIONS = /*CITATIONS_DATA*/${JSON.stringify(citations)};`],
  ['const TOPICS = /*TOPICS_DATA*/[];', `const TOPICS = /*TOPICS_DATA*/${JSON.stringify(topicSummaries)};`],
  ['const TUTORIALS = /*TUTORIALS_DATA*/[];', `const TUTORIALS = /*TUTORIALS_DATA*/${JSON.stringify(tutorials)};`],
  ['const SEMINAL_CITATIONS = /*SEMINAL_DATA*/[];', `const SEMINAL_CITATIONS = /*SEMINAL_DATA*/${JSON.stringify(seminalCitations)};`],
];

let replaced = 0;
replacements.forEach(([marker, value]) => {
  if (html.includes(marker)) {
    html = html.replace(marker, value);
    replaced++;
  } else {
    // Try matching already-populated markers (rebuild scenario)
    const prefix = marker.split('[]')[0];
    const regex = new RegExp(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.*?;');
    if (regex.test(html)) {
      html = html.replace(regex, value);
      replaced++;
      console.log(`  Replaced populated marker: ${prefix}...`);
    } else {
      console.warn(`  WARNING: Marker not found: ${marker.substring(0, 40)}...`);
    }
  }
});

console.log(`\n${replaced}/${replacements.length} data markers replaced`);

// Write final HTML
fs.writeFileSync(htmlPath, html);
const finalSize = fs.statSync(htmlPath).size;
console.log(`\nFinal HTML: ${(finalSize / 1024).toFixed(1)}KB (${(finalSize / 1024 / 1024).toFixed(2)}MB)`);
console.log(`Build complete: ${OUTPUT_NAME}\n`);
