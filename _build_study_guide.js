#!/usr/bin/env node
/**
 * Build script: The Stim Room for the REI Boards
 * Reads _template.html, injects all content data, and writes StimREIboards_v{X_YY}.html.
 *
 * Usage: node _build_study_guide.js
 *
 * Reads:  _template.html (also the single source of APP_VERSION),
 *         _cards_upgraded_{A-E}.json, _cards_new_{A-E}.json,
 *         _key_numbers.json, _definitions.json, _citations.json, _seminal_citations.json,
 *         _ts_D*_all.json (topic summaries), _tut_D*.json (tutorials)
 * Writes: StimREIboards_v{X_YY}.html (versioned output)
 *
 * The build stops with a non-zero exit code, and writes nothing, if a data file is missing or is not
 * valid JSON, or if the template lacks a data marker. An incomplete study guide is never produced.
 * It also refuses to change a build that is already committed in git (a released version).
 */

const fs = require('fs');
const path = require('path');

const DIR = __dirname;

function fail(message) {
  console.error(`\nBUILD FAILED: ${message}\n`);
  process.exit(1);
}

// Data files are arrays; two older topic formats wrap the array in an object.
function unwrap(data, filename) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.topic_summaries)) return data.topic_summaries;
  if (data && Array.isArray(data.topics)) return data.topics;
  fail(`${filename} does not contain an array (or a topic_summaries/topics wrapper).`);
}

function loadJSON(filename) {
  const fp = path.join(DIR, filename);
  if (!fs.existsSync(fp)) fail(`required data file ${filename} was not found.`);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch (e) {
    fail(`${filename} is not valid JSON (${e.message}).`);
  }
  const items = unwrap(data, filename);
  console.log(`  ${filename}: ${items.length} items (${(fs.statSync(fp).size / 1024).toFixed(1)}KB)`);
  return items;
}

// Loads every file matching a simple wildcard pattern, e.g. "_tut_D*.json"; at least one must exist.
function loadGlob(pattern) {
  const regex = new RegExp('^' + pattern.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
  const files = fs.readdirSync(DIR).filter(f => regex.test(f)).sort();
  if (!files.length) fail(`no data files match ${pattern}.`);
  return files.map(loadJSON);
}

// JSON is valid JavaScript, but inside an HTML <script> element the character sequences "</script"
// and "<!--" would end or alter the script block. Writing every "<" as < (and the two Unicode
// line separators as escapes) leaves every string value unchanged while making that impossible.
function scriptSafeJSON(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// ─── Template and version ─────────────────────────────────
const templatePath = path.join(DIR, '_template.html');
if (!fs.existsSync(templatePath)) fail('_template.html was not found.');
let html = fs.readFileSync(templatePath, 'utf8');
const versionMatch = html.match(/const APP_VERSION = '([^']+)';/);
if (!versionMatch) fail("_template.html has no \"const APP_VERSION = '...';\" declaration.");
const APP_VERSION = versionMatch[1];

// Derive output filename from version: "v0.81-beta" → "StimREIboards_v0_81.html"
const versionSlug = APP_VERSION.replace(/^v/, '').replace(/-.*$/, '').replace(/\./g, '_');
const OUTPUT_NAME = `StimREIboards_v${versionSlug}.html`;

console.log(`\n=== The Stim Room for the REI Boards — Build (${APP_VERSION}) ===`);
console.log(`Output: ${OUTPUT_NAME}\n`);

// ─── Data ─────────────────────────────────────────────────
console.log('Loading upgraded cards...');
const upgradedCards = loadGlob('_cards_upgraded_*.json').flat();

console.log('\nLoading new cards...');
const newCards = loadGlob('_cards_new_*.json').flat();

// Merge all cards, deduplicate by ID (the first occurrence wins)
const allCards = [...upgradedCards, ...newCards];
const seen = new Set();
const uniqueCards = [];
allCards.forEach(c => {
  if (!seen.has(c.id)) { seen.add(c.id); uniqueCards.push(c); }
  else console.warn(`  Duplicate card ID: ${c.id}`);
});

console.log('\nLoading reference data...');
const keyNumbers = loadJSON('_key_numbers.json');
const definitions = loadJSON('_definitions.json');
const citations = loadJSON('_citations.json');
const seminalCitations = loadJSON('_seminal_citations.json');

console.log('\nLoading topic summaries...');
const topicSummaries = loadGlob('_ts_D*_all.json').flat();

console.log('\nLoading tutorials...');
const tutorials = loadGlob('_tut_D*.json').flat();

// ─── Stats ────────────────────────────────────────────────
console.log(`\n=== Totals ===`);
console.log(`  Cards: ${uniqueCards.length} (${upgradedCards.length} upgraded + ${newCards.length} new, ${allCards.length - uniqueCards.length} duplicates removed)`);
console.log(`  Key Numbers: ${keyNumbers.length}`);
console.log(`  Definitions: ${definitions.length}`);
console.log(`  Citations: ${citations.length}`);
console.log(`  Seminal Citations: ${seminalCitations.length}`);
console.log(`  Topic Summaries: ${topicSummaries.length}`);
console.log(`  Tutorials: ${tutorials.length}`);

function printDistribution(title, items, key, byCount) {
  const dist = {};
  items.forEach(x => { dist[x[key]] = (dist[x[key]] || 0) + 1; });
  console.log(`\n${title}:`);
  Object.entries(dist)
    .sort(byCount ? (a, b) => b[1] - a[1] : (a, b) => a[0] - b[0])
    .forEach(([k, n]) => console.log(`  ${byCount ? k : 'D' + k}: ${n}`));
}
printDistribution('Card domain distribution', uniqueCards, 'domain', false);
printDistribution('Card type distribution', uniqueCards, 'type', true);
printDistribution('Topic summary domain distribution', topicSummaries, 'domain', false);
printDistribution('Tutorial domain distribution', tutorials, 'domain', false);

// ─── Inject data into the template ────────────────────────
const payloads = [
  ['CARDS', 'CARDS_DATA', uniqueCards],
  ['KEY_NUMBERS', 'KEY_NUMBERS_DATA', keyNumbers],
  ['DEFINITIONS', 'DEFINITIONS_DATA', definitions],
  ['CITATIONS', 'CITATIONS_DATA', citations],
  ['TOPICS', 'TOPICS_DATA', topicSummaries],
  ['TUTORIALS', 'TUTORIALS_DATA', tutorials],
  ['SEMINAL_CITATIONS', 'SEMINAL_DATA', seminalCitations],
];
payloads.forEach(([name, tag, data]) => {
  const marker = `const ${name} = /*${tag}*/[];`;
  const count = html.split(marker).length - 1;
  if (count !== 1) fail(`expected exactly one "${marker}" in _template.html, found ${count}.`);
  const value = `const ${name} = /*${tag}*/${scriptSafeJSON(data)};`;
  // A replacer function inserts the value literally ("$&" and similar sequences are not expanded).
  html = html.replace(marker, () => value);
});
console.log(`\n${payloads.length}/${payloads.length} data markers replaced`);

// ─── Write ────────────────────────────────────────────────
const htmlPath = path.join(DIR, OUTPUT_NAME);

// A build that has been committed is a released version and is kept byte for byte. If this run would
// change one, stop: raise APP_VERSION in _template.html so the new build gets its own file.
// (--overwrite-released skips the check; it is meant for repairing a damaged working copy only.)
function committedBuild(name) {
  try {
    return require('child_process').execFileSync('git', ['show', 'HEAD:' + name],
      { cwd: DIR, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  } catch (e) { return null; } // not committed, or git is unavailable
}
const released = committedBuild(OUTPUT_NAME);
if (released && !released.equals(Buffer.from(html, 'utf8')) && !process.argv.includes('--overwrite-released')) {
  fail(`${OUTPUT_NAME} is a released build (committed in git) and this build differs from it. ` +
    `Raise APP_VERSION in _template.html (currently ${APP_VERSION}) and build again.`);
}
fs.writeFileSync(htmlPath, html);
const finalSize = fs.statSync(htmlPath).size;
console.log(`\nFinal HTML: ${(finalSize / 1024).toFixed(1)}KB (${(finalSize / 1024 / 1024).toFixed(2)}MB)`);
console.log(`Build complete: ${OUTPUT_NAME}\n`);
