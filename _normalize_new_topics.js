#!/usr/bin/env node
/**
 * Normalize new topic summaries from agents and merge into existing files.
 * Also populates cross-references (relatedCards, relatedNumbers, citations)
 * programmatically via keyword matching.
 *
 * Usage: node _normalize_new_topics.js [inputDir]
 * Input: <inputDir>/ts_new_{A-F}.json (inputDir defaults to /tmp/ts_output)
 * Output: Updated _ts_D*_all.json files
 */

const fs = require('fs');
const path = require('path');
const DIR = __dirname;

// ─── Load existing data ──────────────────────────────────
function loadJSON(f) {
  const fp = path.join(DIR, f);
  if (!fs.existsSync(fp)) return null;
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function loadGlob(pattern) {
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return fs.readdirSync(DIR).filter(f => regex.test(f)).sort().map(f => ({ file: f, data: loadJSON(f) }));
}

const cards = [
  ...loadGlob('_cards_upgraded_*.json').flatMap(x => x.data || []),
  ...loadGlob('_cards_new_*.json').flatMap(x => x.data || [])
];
const keyNumbers = loadJSON('_key_numbers.json') || [];
const citations = loadJSON('_citations.json') || [];

// Build indexes
const cardsByDomain = {};
cards.forEach(c => {
  if (!cardsByDomain[c.domain]) cardsByDomain[c.domain] = [];
  cardsByDomain[c.domain].push(c);
});

const knByDomain = {};
keyNumbers.forEach(k => {
  if (!knByDomain[k.domain]) knByDomain[k.domain] = [];
  knByDomain[k.domain].push(k);
});

// ─── Load new topics from agents ─────────────────────────
const inputDir = process.argv[2] || '/tmp/ts_output';
const agentFiles = ['ts_new_A.json', 'ts_new_B.json', 'ts_new_C.json',
                    'ts_new_D.json', 'ts_new_E.json', 'ts_new_F.json'];

let allNew = [];
let loadErrors = [];

agentFiles.forEach(f => {
  const fp = path.join(inputDir, f);
  if (!fs.existsSync(fp)) {
    console.log(`SKIP: ${f} not found`);
    return;
  }
  try {
    let data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (!Array.isArray(data)) {
      if (data.topics) data = data.topics;
      else if (data.topic_summaries) data = data.topic_summaries;
      else {
        loadErrors.push(`${f}: not an array and no known wrapper key`);
        return;
      }
    }
    console.log(`Loaded ${f}: ${data.length} topics`);
    allNew = allNew.concat(data);
  } catch (e) {
    loadErrors.push(`${f}: ${e.message}`);
  }
});

if (loadErrors.length > 0) {
  console.error('\nLOAD ERRORS:');
  loadErrors.forEach(e => console.error('  ' + e));
}

console.log(`\nTotal new topics loaded: ${allNew.length}`);

// ─── Normalize each topic ────────────────────────────────
let issues = 0;

allNew.forEach(t => {
  // Ensure domain is integer
  if (typeof t.domain === 'string') {
    t.domain = parseInt(t.domain);
    issues++;
  }

  // Ensure readTime is integer
  if (typeof t.readTime === 'string') {
    t.readTime = parseInt(t.readTime);
    issues++;
  }

  // Ensure sections use 'title' not 'heading'
  if (t.sections) {
    t.sections.forEach(s => {
      if (s.heading && !s.title) {
        s.title = s.heading;
        delete s.heading;
        issues++;
      }
    });
  }

  // Ensure knowCold is array of strings
  if (!t.knowCold) t.knowCold = [];
  if (!Array.isArray(t.knowCold)) {
    t.knowCold = [];
    issues++;
  }

  // Ensure boardTraps is array of {trap, truth} objects
  if (!t.boardTraps) t.boardTraps = [];
  if (!Array.isArray(t.boardTraps)) {
    t.boardTraps = [];
    issues++;
  }
  t.boardTraps = t.boardTraps.map(bt => {
    if (typeof bt === 'string') {
      issues++;
      // Same convention as _repair_all.js: an optional "Trap: " prefix, then "trap -- truth".
      const s = bt.replace(/^Trap:\s*/, '');
      const sep = s.indexOf(' -- ');
      return sep > 0 ? { trap: s.slice(0, sep).trim(), truth: s.slice(sep + 4).trim() } : { trap: s.trim(), truth: '' };
    }
    return { trap: bt.trap || '', truth: bt.truth || '' };
  });

  // Initialize cross-reference arrays
  t.relatedCards = [];
  t.relatedNumbers = [];
  t.citations = [];

  // ─── Populate cross-references via keyword matching ────
  const domain = t.domain;
  const fullText = (t.sections || []).map(s => s.content || '').join(' ').toLowerCase() +
                   ' ' + (t.knowCold || []).join(' ').toLowerCase();

  // Match cards from same domain
  const domainCards = cardsByDomain[domain] || [];
  domainCards.forEach(c => {
    const cardText = (c.front?.question || '').toLowerCase() + ' ' + (c.back?.answer || '').toLowerCase();
    // Simple keyword overlap scoring
    const titleWords = t.title.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    const matches = titleWords.filter(w => cardText.includes(w));
    if (matches.length >= 2) {
      t.relatedCards.push(c.id);
    }
  });
  // Limit to top 5
  t.relatedCards = [...new Set(t.relatedCards)].slice(0, 5);

  // Match key numbers from same domain
  const domainKNs = knByDomain[domain] || [];
  domainKNs.forEach(kn => {
    const knText = (kn.parameter || kn.description || '').toLowerCase();
    const titleWords = t.title.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    const matches = titleWords.filter(w => knText.includes(w));
    if (matches.length >= 1) {
      t.relatedNumbers.push(kn.id);
    }
  });
  t.relatedNumbers = [...new Set(t.relatedNumbers)].slice(0, 8);

  // Match citations by looking for ASRM-PCD/EC IDs in text
  const citRegex = /ASRM-(?:PCD|EC|PC)-\d{3}/g;
  const foundCits = fullText.match(citRegex) || [];
  const citSet = new Set(citations.map(c => c.id));
  t.citations = [...new Set(foundCits)].filter(id => citSet.has(id));
});

console.log(`Normalization fixes applied: ${issues}`);

// ─── Merge into existing topic files ─────────────────────
// Map domains to their target files
const domainFileMap = {
  1: '_ts_D01_all.json',
  2: '_ts_D02_D12_all.json',
  3: '_ts_D03_all.json',
  4: '_ts_D04_D05_all.json',
  5: '_ts_D04_D05_all.json',
  6: '_ts_D06_D07_all.json',
  7: '_ts_D06_D07_all.json',
  8: '_ts_D08_D09_all.json',
  9: '_ts_D08_D09_all.json',
  10: '_ts_D10_D11_all.json',
  11: '_ts_D10_D11_all.json',
  12: '_ts_D02_D12_all.json',
  13: '_ts_D13_all.json',
  14: '_ts_D14_D15_all.json',
  15: '_ts_D14_D15_all.json'
};

// Group new topics by target file
const byFile = {};
allNew.forEach(t => {
  const file = domainFileMap[t.domain];
  if (!file) {
    console.error(`No target file for domain ${t.domain} (topic ${t.id})`);
    return;
  }
  if (!byFile[file]) byFile[file] = [];
  byFile[file].push(t);
});

// Merge
Object.entries(byFile).forEach(([file, newTopics]) => {
  const fp = path.join(DIR, file);
  let existing = [];
  if (fs.existsSync(fp)) {
    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    existing = Array.isArray(data) ? data : (data.topic_summaries || data.topics || []);
  }

  // Deduplicate by ID
  const existingIds = new Set(existing.map(t => t.id));
  const toAdd = newTopics.filter(t => !existingIds.has(t.id));
  const duplicates = newTopics.length - toAdd.length;

  const merged = [...existing, ...toAdd].sort((a, b) => {
    if (a.domain !== b.domain) return a.domain - b.domain;
    return a.id.localeCompare(b.id);
  });

  fs.writeFileSync(fp, JSON.stringify(merged, null, 2));
  console.log(`${file}: ${existing.length} existing + ${toAdd.length} new = ${merged.length} total` +
              (duplicates > 0 ? ` (${duplicates} duplicates skipped)` : ''));
});

// ─── Summary ─────────────────────────────────────────────
console.log('\n=== SUMMARY ===');
console.log(`New topics processed: ${allNew.length}`);
console.log(`Normalization fixes: ${issues}`);
console.log(`Load errors: ${loadErrors.length}`);

// Count total topics across all files
const allFiles = fs.readdirSync(DIR).filter(f => /^_ts_D.*_all\.json$/.test(f)).sort();
let total = 0;
allFiles.forEach(f => {
  const data = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const arr = Array.isArray(data) ? data : [];
  total += arr.length;
});
console.log(`Total topics across all files: ${total}`);
