#!/usr/bin/env node
/**
 * FULL verification script for The Stim Room for the REI Boards
 * Checks ALL cross-references, schema integrity, and data consistency
 */

const fs = require('fs');
const path = require('path');
const DIR = __dirname;

function loadJSON(f) {
  const fp = path.join(DIR, f);
  if (!fs.existsSync(fp)) return null;
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  if (Array.isArray(data)) return data;
  if (data.topic_summaries) return data.topic_summaries;
  if (data.topics) return data.topics;
  return data;
}

function loadGlob(pattern) {
  const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
  return fs.readdirSync(DIR).filter(f => regex.test(f)).sort().map(f => loadJSON(f)).filter(Boolean).flat();
}

// ─── Load all data ────────────────────────────────────────
const upgradedCards = loadGlob('_cards_upgraded_*.json');
const newCards = loadGlob('_cards_new_*.json');
const allCardsList = [...upgradedCards, ...newCards];
const seen = new Set();
const cards = [];
allCardsList.forEach(c => { if (!seen.has(c.id)) { seen.add(c.id); cards.push(c); } });

const keyNumbers = loadJSON('_key_numbers.json') || [];
const definitions = loadJSON('_definitions.json') || [];
const citations = loadJSON('_citations.json') || [];
const topics = loadGlob('_ts_D*_all.json');
const tutorials = loadGlob('_tut_D*.json');

// ─── Build lookup sets ────────────────────────────────────
const cardIds = new Set(cards.map(c => c.id));
const knIds = new Set(keyNumbers.map(k => k.id));
const citIds = new Set(citations.map(c => c.id));
const topicIds = new Set(topics.map(t => t.id));
const defIds = new Set(definitions.map(d => d.id));
const seminals = loadJSON('_seminal_citations.json') || [];
const semMap = new Map(seminals.map(s => [s.id, s]));

// ─── Issue collection ─────────────────────────────────────
const issues = [];
function issue(severity, category, itemId, msg) {
  issues.push({ severity, category, itemId, msg });
}

// ─── 1. CARD VERIFICATION ─────────────────────────────────
console.log(`\nVerifying ${cards.length} cards...`);

const validGrades = new Set(['A', 'B', 'C', 'Expert', 'Ethics']);
const validTypes = new Set([
  'recall', 'clinical_vignette', 'numbers', 'management', 'not_recommended',
  'differential', 'algorithm', 'yes_no_decision', 'edge_case',
  'pathophysiology', 'complication_management', 'guideline_evolution', 'multi_step'
]);

cards.forEach(c => {
  const id = c.id;

  // Schema checks
  if (!c.domain || typeof c.domain !== 'number' || c.domain < 1 || c.domain > 15)
    issue('MAJOR', 'card-schema', id, `Invalid domain: ${c.domain} (type: ${typeof c.domain})`);
  if (!c.type) issue('MAJOR', 'card-schema', id, 'Missing type');
  else if (!validTypes.has(c.type)) issue('MINOR', 'card-schema', id, `Unknown type: ${c.type}`);
  if (!c.difficulty || c.difficulty < 1 || c.difficulty > 4)
    issue('MINOR', 'card-schema', id, `Invalid difficulty: ${c.difficulty}`);
  if (!c.front?.question) issue('MAJOR', 'card-schema', id, 'Missing front.question');
  if (!c.back?.answer) issue('MAJOR', 'card-schema', id, 'Missing back.answer');
  if (!c.back?.explanation) issue('MAJOR', 'card-schema', id, 'Missing back.explanation');

  // Evidence grade
  const grade = c.back?.grade;
  if (!grade) issue('MINOR', 'card-grade', id, 'Missing evidence grade');
  else if (!validGrades.has(grade)) issue('MAJOR', 'card-grade', id, `Invalid grade: "${grade}"`);

  // Citations → must exist in _citations.json
  const cits = c.back?.citations || [];
  if (cits.length === 0) issue('MINOR', 'card-citation', id, 'No citations');
  cits.forEach((cit, i) => {
    if (typeof cit === 'string') {
      issue('MINOR', 'card-citation', id, `Citation[${i}] is bare string "${cit}" (should be object)`);
      if (!citIds.has(cit)) issue('MAJOR', 'card-citation-broken', id, `Citation "${cit}" not in _citations.json`);
    } else if (cit.id) {
      // Seminal citations (SEM-###) are external papers — not expected in _citations.json
      if (cit.seminal || cit.id.startsWith('SEM-')) {
        if (!cit.pmid) issue('MINOR', 'card-citation', id, `Seminal citation "${cit.id}" missing PMID`);
        const canon = semMap.get(cit.id);
        if (!canon) {
          issue('MAJOR', 'card-sem-orphan', id, `Seminal "${cit.id}" not in _seminal_citations.json`);
        } else if (cit.pmid && canon.pmid && canon.pmid !== 'N/A' && cit.pmid !== canon.pmid) {
          issue('MAJOR', 'card-sem-pmid', id, `Seminal "${cit.id}" PMID mismatch: card=${cit.pmid} canonical=${canon.pmid}`);
        }
      } else if (!citIds.has(cit.id)) {
        issue('MAJOR', 'card-citation-broken', id, `Citation "${cit.id}" not in _citations.json`);
      }
    } else if (cit.seminal && cit.pmid) {
      // Inline seminal citation without canonical SEM-ID — valid pattern for papers not in _seminal_citations.json
      issue('INFO', 'card-citation', id, `Citation[${i}] is inline seminal (PMID ${cit.pmid}, no SEM-ID)`);
    } else {
      issue('MAJOR', 'card-citation', id, `Citation[${i}] has no id field`);
    }
  });

  // relatedCards → must exist as card IDs
  (c.back?.relatedCards || []).forEach(ref => {
    if (!cardIds.has(ref)) issue('MAJOR', 'card-xref-card', id, `relatedCards ref "${ref}" does not exist`);
  });

  // relatedNumbers → must be KN-### format and exist in _key_numbers.json
  (c.back?.relatedNumbers || []).forEach(ref => {
    if (!ref.match(/^KN-\d+$/)) issue('MAJOR', 'card-xref-kn', id, `relatedNumbers "${ref}" not in KN-### format`);
    else if (!knIds.has(ref)) issue('MAJOR', 'card-xref-kn', id, `relatedNumbers "${ref}" not in _key_numbers.json`);
  });

  // Distractors (should have 3 for quiz mode, all plain strings, NBME-compliant)
  const distractors = c.front?.distractors || [];
  if (distractors.length < 3) issue('MAJOR', 'card-distractor', id, `Only ${distractors.length} distractors (need 3)`);
  distractors.forEach((d, i) => {
    if (typeof d !== 'string') issue('MAJOR', 'card-distractor-type', id, `Distractor[${i}] is ${typeof d}, not string`);
    else {
      if (/^[A-Da-d][:.)]\s/.test(d)) issue('MAJOR', 'card-distractor-prefix', id, `Distractor[${i}] has letter prefix`);
      if (/\(wrong\b/i.test(d)) issue('MAJOR', 'card-distractor-explain', id, `Distractor[${i}] contains "(wrong..." explanation`);
      if (d.length > 200) issue('MINOR', 'card-distractor-long', id, `Distractor[${i}] is ${d.length} chars (>200)`);
      if (d.length < 15) issue('MINOR', 'card-distractor-short', id, `Distractor[${i}] is only ${d.length} chars (<15)`);
    }
  });
  // correctChoice field (concise MCQ answer)
  if (!c.front?.correctChoice) issue('MINOR', 'card-correctChoice', id, 'Missing front.correctChoice');
  else if (c.front.correctChoice.length > 200) issue('MINOR', 'card-correctChoice', id, `correctChoice is ${c.front.correctChoice.length} chars (>200)`);

  // New expert fields
  if (!c.back?.mechanism) issue('MINOR', 'card-expert', id, 'Missing mechanism');
  if (!c.back?.boardTrap) issue('MINOR', 'card-expert', id, 'Missing boardTrap');
  if (!c.back?.edgeCases) issue('MINOR', 'card-expert', id, 'Missing edgeCases');
});

// ─── 2. KEY NUMBERS VERIFICATION ──────────────────────────
console.log(`Verifying ${keyNumbers.length} key numbers...`);

keyNumbers.forEach(kn => {
  if (!kn.id?.match(/^KN-\d+$/)) issue('MAJOR', 'kn-schema', kn.id || '???', `Invalid ID format: "${kn.id}"`);
  if (!kn.parameter) issue('MAJOR', 'kn-schema', kn.id, 'Missing parameter');
  if (!kn.value) issue('MAJOR', 'kn-schema', kn.id, 'Missing value');
  if (!kn.domain || kn.domain < 1 || kn.domain > 15) issue('MINOR', 'kn-schema', kn.id, `Invalid domain: ${kn.domain}`);
  if (kn.source && !citIds.has(kn.source)) issue('MAJOR', 'kn-citation', kn.id, `Source "${kn.source}" not in _citations.json`);
});

// ─── 3. TOPIC SUMMARY VERIFICATION ────────────────────────
console.log(`Verifying ${topics.length} topic summaries...`);

topics.forEach(ts => {
  const id = ts.id;

  // Schema
  if (!id?.match(/^TS-D\d+-\d+$/)) issue('MAJOR', 'topic-schema', id || '???', `Invalid ID format: "${id}"`);
  if (!ts.domain || typeof ts.domain !== 'number' || ts.domain < 1 || ts.domain > 15)
    issue('MAJOR', 'topic-schema', id, `Invalid domain: ${ts.domain} (type: ${typeof ts.domain})`);
  if (!ts.title) issue('MAJOR', 'topic-schema', id, 'Missing title');
  if (!ts.sections || ts.sections.length === 0) issue('MAJOR', 'topic-schema', id, 'No sections');

  // relatedCards → must exist as card IDs
  (ts.relatedCards || []).forEach(ref => {
    if (!cardIds.has(ref)) issue('MAJOR', 'topic-xref-card', id, `relatedCards ref "${ref}" does not exist`);
  });

  // relatedNumbers → must be KN-### format and exist
  (ts.relatedNumbers || []).forEach(ref => {
    if (!ref.match(/^KN-\d+$/)) issue('MAJOR', 'topic-xref-kn', id, `relatedNumbers "${ref}" not KN-### format: "${ref}"`);
    else if (!knIds.has(ref)) issue('MAJOR', 'topic-xref-kn', id, `relatedNumbers "${ref}" not in _key_numbers.json`);
  });

  // Citations — only flag ASRM-prefixed IDs as broken; external refs are informational
  (ts.citations || []).forEach((cit, i) => {
    const citStr = typeof cit === 'string' ? cit : (cit?.id || '');
    if (citStr.match(/^(ASRM|ESHRE)-/)) {
      if (!citIds.has(citStr)) issue('MAJOR', 'topic-citation-broken', id, `Citation "${citStr}" not in _citations.json`);
    } else if (citStr) {
      issue('INFO', 'topic-citation-external', id, `External citation: "${citStr.slice(0,60)}"`);
    } else {
      issue('MINOR', 'topic-citation', id, `Citation[${i}] unrecognized format: ${JSON.stringify(cit).slice(0,80)}`);
    }
  });

  // Know Cold and Board Trap content — check both sections and top-level arrays
  let hasKnowCold = (ts.knowCold && ts.knowCold.length > 0);
  let hasBoardTrap = (ts.boardTraps && ts.boardTraps.length > 0);
  (ts.sections || []).forEach(s => {
    if (s.boardCold || s.title?.toLowerCase().includes('know cold') || s.heading?.toLowerCase().includes('know cold')) hasKnowCold = true;
    if (s.title?.toLowerCase().includes('board trap') || s.heading?.toLowerCase().includes('board trap')) hasBoardTrap = true;
  });
  if (!hasKnowCold) issue('MINOR', 'topic-content', id, 'No Know Cold content (sections or top-level)');
  if (!hasBoardTrap) issue('MINOR', 'topic-content', id, 'No Board Trap content (sections or top-level)');
});

// ─── 4. TUTORIAL VERIFICATION ──────────────────────────────
console.log(`Verifying ${tutorials.length} tutorials...`);

tutorials.forEach(tut => {
  const id = tut.id;

  // Schema
  if (!id?.match(/^TT-D\d+-\d+$/)) issue('MAJOR', 'tut-schema', id || '???', `Invalid ID format: "${id}"`);
  if (!tut.domain || typeof tut.domain !== 'number' || tut.domain < 1 || tut.domain > 15)
    issue('MAJOR', 'tut-schema', id, `Invalid domain: ${tut.domain} (type: ${typeof tut.domain})`);
  if (!tut.title) issue('MAJOR', 'tut-schema', id, 'Missing title');
  if (!tut.steps || tut.steps.length === 0) issue('MAJOR', 'tut-schema', id, 'No steps');

  // Step types
  const validStepTypes = new Set(['teach', 'checkpoint', 'scenario', 'reveal', 'summary']);
  (tut.steps || []).forEach(s => {
    if (!validStepTypes.has(s.type)) issue('MINOR', 'tut-step', id, `Step ${s.id} unknown type: "${s.type}"`);
    if (s.type === 'checkpoint' && !s.reveal) issue('MAJOR', 'tut-step', id, `Checkpoint ${s.id} missing reveal`);
    if (s.type === 'scenario' && (!s.branches || s.branches.length === 0))
      issue('MAJOR', 'tut-step', id, `Scenario ${s.id} has no branches`);
    if (s.type === 'scenario') {
      const hasOptimal = s.branches?.some(b => b.optimal === true);
      if (!hasOptimal) issue('MAJOR', 'tut-step', id, `Scenario ${s.id} has no optimal branch`);
    }
    // testCards in summary steps
    if (s.testCards) {
      s.testCards.forEach(ref => {
        if (!cardIds.has(ref)) issue('MAJOR', 'tut-xref-card', id, `testCards ref "${ref}" does not exist`);
      });
    }
  });

  // relatedSummaries → should be TS-D##-## IDs, not citation IDs
  (tut.relatedSummaries || []).forEach(ref => {
    if (ref.match(/^ASRM-/)) {
      issue('MAJOR', 'tut-xref-summary', id, `relatedSummaries "${ref}" is a citation ID, not a topic summary ID`);
    } else if (!topicIds.has(ref)) {
      issue('MAJOR', 'tut-xref-summary', id, `relatedSummaries "${ref}" not in topic summaries`);
    }
  });

  // Citations — only flag ASRM-prefixed IDs as broken; external refs are informational
  (tut.citations || []).forEach((cit, i) => {
    const citStr = typeof cit === 'string' ? cit : (cit?.id || '');
    if (citStr.match(/^(ASRM|ESHRE)-/)) {
      if (!citIds.has(citStr)) issue('MAJOR', 'tut-citation-broken', id, `Citation "${citStr}" not in _citations.json`);
    } else if (citStr) {
      issue('INFO', 'tut-citation-external', id, `External citation: "${citStr.slice(0,60)}"`);
    }
  });
});

// ─── 5. CROSS-DATA CONSISTENCY ─────────────────────────────
console.log('Checking cross-data consistency...');

// Every domain should have cards, topics, tutorials
for (let d = 1; d <= 15; d++) {
  const cCount = cards.filter(c => c.domain === d).length;
  const tCount = topics.filter(t => t.domain === d).length;
  const tutCount = tutorials.filter(t => t.domain === d).length;
  if (cCount === 0) issue('MAJOR', 'coverage', `D${d.toString().padStart(2,'0')}`, 'No cards');
  if (tCount === 0) issue('MAJOR', 'coverage', `D${d.toString().padStart(2,'0')}`, 'No topic summaries');
  if (tutCount === 0) issue('MAJOR', 'coverage', `D${d.toString().padStart(2,'0')}`, 'No tutorials');
}

// ID uniqueness across data types
const allIds = [
  ...cards.map(c => c.id),
  ...keyNumbers.map(k => k.id),
  ...topics.map(t => t.id),
  ...tutorials.map(t => t.id),
];
const idCounts = {};
allIds.forEach(id => { idCounts[id] = (idCounts[id] || 0) + 1; });
Object.entries(idCounts).filter(([, n]) => n > 1).forEach(([id, n]) => {
  issue('MAJOR', 'id-duplicate', id, `ID appears ${n} times across data files`);
});

// ─── REPORT ────────────────────────────────────────────────
console.log('\n' + '='.repeat(70));
console.log('VERIFICATION REPORT — The Stim Room for the REI Boards');
console.log('='.repeat(70));
console.log(`\nData loaded:`);
console.log(`  Cards: ${cards.length}`);
console.log(`  Key Numbers: ${keyNumbers.length}`);
console.log(`  Definitions: ${definitions.length}`);
console.log(`  Citations: ${citations.length}`);
console.log(`  Topic Summaries: ${topics.length}`);
console.log(`  Tutorials: ${tutorials.length}`);

const major = issues.filter(i => i.severity === 'MAJOR');
const minor = issues.filter(i => i.severity === 'MINOR');
const info = issues.filter(i => i.severity === 'INFO');

console.log(`\nIssues found: ${issues.length} total (${major.length} MAJOR, ${minor.length} MINOR, ${info.length} INFO)`);

// Group by category
const cats = {};
issues.forEach(i => {
  const key = `${i.severity}|${i.category}`;
  if (!cats[key]) cats[key] = [];
  cats[key].push(i);
});

console.log('\n--- MAJOR ISSUES ---');
Object.entries(cats).filter(([k]) => k.startsWith('MAJOR')).sort().forEach(([key, items]) => {
  const cat = key.split('|')[1];
  console.log(`\n[${cat}] (${items.length} issues)`);
  items.forEach(i => console.log(`  ${i.itemId}: ${i.msg}`));
});

console.log('\n--- MINOR ISSUES ---');
Object.entries(cats).filter(([k]) => k.startsWith('MINOR')).sort().forEach(([key, items]) => {
  const cat = key.split('|')[1];
  console.log(`\n[${cat}] (${items.length} issues)`);
  // Show first 10, summarize rest
  items.slice(0, 10).forEach(i => console.log(`  ${i.itemId}: ${i.msg}`));
  if (items.length > 10) console.log(`  ... and ${items.length - 10} more`);
});

// Summary by issue type
console.log('\n--- SUMMARY BY CATEGORY ---');
const catSummary = {};
issues.forEach(i => {
  const key = i.category;
  if (!catSummary[key]) catSummary[key] = { MAJOR: 0, MINOR: 0 };
  catSummary[key][i.severity]++;
});
console.log(`${'Category'.padEnd(30)} MAJOR  MINOR`);
Object.entries(catSummary).sort().forEach(([cat, counts]) => {
  console.log(`${cat.padEnd(30)} ${String(counts.MAJOR).padStart(5)}  ${String(counts.MINOR).padStart(5)}`);
});

console.log(`\n${'TOTAL'.padEnd(30)} ${String(major.length).padStart(5)}  ${String(minor.length).padStart(5)}`);

// Write full report to file
const report = issues.map(i => `${i.severity}\t${i.category}\t${i.itemId}\t${i.msg}`).join('\n');
fs.writeFileSync(path.join(DIR, 'VERIFICATION/_verify_full_report.tsv'),
  `severity\tcategory\titemId\tmessage\n${report}`);
console.log('\nFull report written to VERIFICATION/_verify_full_report.tsv');
