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
const seminalList = loadJSON('_seminal_citations.json') || [];
const seminalById = new Map(seminalList.map(s => [s.id, s]));
const seminals = seminalList, semMap = seminalById;
// 'N/A' marks a non-journal source (book, statute, report) that has no PubMed record.
const hasPmid = v => v != null && String(v).trim() !== '' && String(v).trim().toUpperCase() !== 'N/A';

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
        const semEntry = seminalById.get(cit.id);
        if (!hasPmid(cit.pmid) && !(semEntry && (hasPmid(semEntry.pmid) || semEntry.sourceType)))
          issue('MINOR', 'card-citation', id, `Seminal citation "${cit.id}" has no PubMed ID and no non-journal source type`);
        if (!semEntry) {
          issue('MAJOR', 'card-sem-orphan', id, `Seminal "${cit.id}" not in _seminal_citations.json`);
        } else if (hasPmid(cit.pmid) && hasPmid(semEntry.pmid) && String(cit.pmid) !== String(semEntry.pmid)) {
          issue('MAJOR', 'card-sem-pmid', id, `Seminal "${cit.id}" PMID mismatch: card=${cit.pmid} canonical=${semEntry.pmid}`);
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

// ─── 4b. DEFINITIONS ──────────────────────────────────────
console.log(`Verifying ${definitions.length} definitions...`);

// Source fields may abbreviate several documents, e.g. "ASRM-PCD-012/046" for PCD-012 and PCD-046.
function expandSourceIds(src) {
  if (Array.isArray(src)) return src.map(x => String(x || '').trim()).filter(Boolean);
  const s = String(src || '').trim();
  if (!s) return [];
  const parts = s.split('/').map(x => x.trim()).filter(Boolean);
  if (parts.length < 2) return [s];
  const m = parts[0].match(/^(.*-)(\d+[a-z]?)$/i);
  if (!m) return [s];
  return [parts[0], ...parts.slice(1).map(p => (/^\d+[a-z]?$/i.test(p) ? m[1] + p : p))];
}

definitions.forEach(d => {
  const id = d.id || '???';
  if (!/^DEF-\d+$/.test(d.id || '')) issue('MAJOR', 'def-schema', id, `Invalid ID format: "${d.id}"`);
  if (!d.term) issue('MAJOR', 'def-schema', id, 'Missing term');
  if (!d.definition) issue('MAJOR', 'def-schema', id, 'Missing definition');
  if (!d.source) { issue('MINOR', 'def-citation', id, 'No source'); return; }
  const ids = expandSourceIds(d.source);
  if (ids.length > 1 && !Array.isArray(d.source)) issue('MINOR', 'def-citation-compound', id, `Compound source "${d.source}" (the app links ${ids.join(' and ')}); list the IDs as an array`);
  ids.forEach(cid => { if (!citIds.has(cid)) issue('MAJOR', 'def-citation-broken', id, `Source "${cid}" not in _citations.json`); });
});

// ─── 4c. CITATION CATALOG ─────────────────────────────────
console.log(`Verifying ${citations.length} citations...`);

const normTitle = s => String(s || '').toLowerCase().replace(/\(\d{4}\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const byTitle = new Map();
const byUrl = new Map();
citations.forEach(c => {
  if (!c.domains || !c.domains.length) issue('MINOR', 'citation-schema', c.id, 'Empty domains list (the entry is hidden from every domain filter in the Citations view)');
  if (c.url && !/^https:\/\//.test(c.url)) issue('MAJOR', 'citation-url', c.id, `URL is not https: ${c.url}`);
  const t = normTitle(c.title);
  if (t) byTitle.set(t + '|' + (c.year || ''), [...(byTitle.get(t + '|' + (c.year || '')) || []), c.id]);
  if (c.url) byUrl.set(c.url, [...(byUrl.get(c.url) || []), c.id]);
});
byTitle.forEach(ids => {
  if (ids.length > 1) issue('MINOR', 'citation-duplicate', ids.join('+'), `Same title and year under ${ids.length} IDs; confirm they are distinct documents, otherwise merge them`);
});
byUrl.forEach((ids, url) => {
  if (ids.length > 1) issue('MINOR', 'citation-duplicate-url', ids.join('+'), `Same URL under ${ids.length} IDs: ${url}`);
});

// A card's citation label that shares no word stem with the catalog title of the cited ID usually means
// the card points at the wrong document. This is a heuristic; review each reported card.
const LABEL_STOPWORDS = new Set(['asrm', 'committee', 'opinion', 'guideline', 'guidelines', 'practice', 'ethics',
  'document', 'statement', 'position', 'update', 'updated']);
const citTitle = new Map(citations.map(c => [c.id, String(c.title || '').toLowerCase()]));
const sharesStem = (words, title) => words.some(w => title.includes(w.slice(0, 6)));
const labelWords = s => String(s || '').toLowerCase().replace(/\b(19|20)\d\d\b/g, '')
  .split(/[^a-z]+/).filter(w => w.length > 3 && !LABEL_STOPWORDS.has(w));
cards.forEach(c => (c.back?.citations || []).forEach(ci => {
  if (!ci || !ci.id || !/^ASRM-/.test(ci.id) || !ci.short || !citTitle.has(ci.id)) return;
  const words = labelWords(ci.short);
  if (words.length >= 2 && !sharesStem(words, citTitle.get(ci.id))) {
    issue('MINOR', 'card-citation-label', c.id, `Label "${ci.short}" does not match ${ci.id} ("${citations.find(x => x.id === ci.id).title}")`);
  }
}));

// ─── 4d. TUTORIAL STEP CONTENT (fields the app displays) ──
tutorials.forEach(tut => (tut.steps || []).forEach(s => {
  const where = `step ${s.id || '?'}`;
  if ((s.type === 'teach' || s.type === 'summary') && !(s.heading || s.title)) issue('MINOR', 'tut-step', tut.id, `${where}: no heading`);
  if ((s.type === 'teach' || s.type === 'summary') && !s.content) issue('MAJOR', 'tut-step', tut.id, `${where}: no content`);
  if ((s.type === 'checkpoint' || s.type === 'scenario') && !s.prompt) issue('MAJOR', 'tut-step', tut.id, `${where}: no prompt`);
  if (s.type === 'reveal') {
    if (!s.table || !Array.isArray(s.table.columns) || !Array.isArray(s.table.rows)) {
      issue('MAJOR', 'tut-step', tut.id, `${where}: reveal step without a table`);
    } else {
      s.table.rows.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== s.table.columns.length)
          issue('MINOR', 'tut-table', tut.id, `${where}: row ${i + 1} has ${Array.isArray(r) ? r.length : 'no'} cells for ${s.table.columns.length} columns`);
      });
    }
  }
  (s.branches || []).forEach((b, i) => { if (!(b.label || b.text)) issue('MAJOR', 'tut-step', tut.id, `${where}: branch ${i + 1} has no label`); });
}));

// ─── 4e. TOPIC TABLES ─────────────────────────────────────
topics.forEach(ts => (ts.sections || []).forEach(sec => {
  if (typeof sec.content !== 'string') return;
  let columns = null;
  sec.content.split('\n').forEach(line => {
    const t = line.trim();
    if (!t.startsWith('|')) { columns = null; return; }
    const cells = t.replace(/^\|/, '').replace(/\|$/, '').split('|').map(x => x.trim());
    if (cells.every(x => /^:?-+:?$/.test(x))) return;   // header separator row
    if (columns === null) { columns = cells.length; return; }
    if (cells.length !== columns) issue('MINOR', 'topic-table', ts.id, `Table row has ${cells.length} cells for ${columns} columns: "${t.slice(0, 60)}"`);
  });
}));

// ─── 4f. SEMINAL CITATIONS ────────────────────────────────
const seminal = seminalList;
const semIds = new Set();
seminal.forEach(s => {
  if (semIds.has(s.id)) issue('MAJOR', 'seminal-duplicate', s.id, 'Duplicate seminal ID in _seminal_citations.json');
  semIds.add(s.id);
});
cards.forEach(c => (c.back?.citations || []).forEach(ci => {
  if (ci && ci.id && ci.id.startsWith('SEM-') && !semIds.has(ci.id))
    issue('MINOR', 'card-seminal-unindexed', c.id, `${ci.id} is not in _seminal_citations.json (the app shows it as not yet indexed)`);
}));

// ─── 4g. KNOWLEDGE BASE FILE IDS ──────────────────────────
// The knowledgebase/ notes are not used by the app, but an ID prefix should name the same document as
// _citations.json. A file name sharing no word stem with the catalog title for its ID is flagged
// (heuristic); IDs absent from the catalog are listed for information.
const kbDir = path.join(DIR, 'knowledgebase');
if (fs.existsSync(kbDir)) {
  fs.readdirSync(kbDir).filter(f => f.endsWith('.md')).sort().forEach(f => {
    // A letter after the number (ASRM-PCD-008b_...) marks a second note on the same document; a
    // 'prevYYYY_' slug prefix marks a note on an earlier version that the catalog entry superseded.
    const m = f.match(/^(ASRM-[A-Z]+-\d+)[a-z]?_(?:prev\d{4}_)?(.+)\.md$/);
    if (!m) return;
    const [, kid, slug] = m;
    if (!citTitle.has(kid)) { issue('INFO', 'kb-unindexed', kid, `knowledgebase/${f} uses an ID that is not in _citations.json`); return; }
    const words = slug.toLowerCase().split('_').filter(w => w.length > 4 && !/\d/.test(w));
    if (words.length && !sharesStem(words, citTitle.get(kid)))
      issue('MINOR', 'kb-id-mismatch', kid, `knowledgebase/${f} appears to describe a different document than ${kid} ("${citations.find(x => x.id === kid).title}")`);
  });
}

// ─── 4h. CITATION IDENTITY (added in v0.98) ───────────────
// These checks exist because v0.96 passed every earlier check while 82 seminal PubMed IDs pointed at
// unrelated papers and several card citations opened a different document from the one they named.
{
  const pmidOk = v => /^\d{1,9}$/.test(String(v == null ? '' : v).trim());
  // Seminal entries: a real PubMed ID with a check date, or no ID and a source type.
  const pmidSeen = new Map();
  seminalList.forEach(s => {
    const p = String(s.pmid == null ? '' : s.pmid).trim();
    if (p === '') { if (!s.sourceType) issue('MAJOR', 'seminal-identity', s.id, 'No PubMed ID and no sourceType (book, statute, report ...)'); }
    else if (!pmidOk(p)) issue('MAJOR', 'seminal-identity', s.id, `PubMed ID "${p}" is not a number`);
    else {
      if (!s.pmidChecked) issue('MINOR', 'seminal-identity', s.id, `PubMed ID ${p} has no pmidChecked date (it was never confirmed against PubMed)`);
      if (pmidSeen.has(p)) issue('MAJOR', 'seminal-identity', s.id, `PubMed ID ${p} is also used by ${pmidSeen.get(p)}`); else pmidSeen.set(p, s.id);
    }
    if (/\[EXCLUDED\]|\[VERIFY/i.test(String(s.short || '') + String(s.title || ''))) issue('MINOR', 'seminal-identity', s.id, 'Editorial tag left in the citation text');
    if (!s.title || /et al\.?,/.test(s.title)) issue('MINOR', 'seminal-identity', s.id, 'Title field does not hold the article title');
  });
  // Card citations: an ID on every citation, and the stored label must agree with the entry the ID opens.
  const STOPW = new Set('a an the of and in for to on with by from asrm eshre committee opinion guideline guidelines practice ethics document statement position update updated evidence based recommendations'.split(' '));
  const ABBR = { cos: 'ovarian stimulation', mac: 'mullerian anomalies classification', poi: 'premature ovarian insufficiency', ohss: 'ovarian hyperstimulation syndrome', rpl: 'recurrent pregnancy loss',
    vte: 'venous thromboembolism', icsi: 'intracytoplasmic sperm injection', pgt: 'preimplantation genetic testing', rei: 'reproductive endocrinology infertility', ivm: 'in vitro maturation', lpd: 'luteal phase deficiency' };
  const words = t => new Set(String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).map(w => ABBR[w] || w).join(' ').split(/\s+/)
    .filter(w => w.length > 2 && !STOPW.has(w) && !/^(19|20)\d\d$/.test(w)).map(w => w.replace(/(ies|s)$/, '')));
  const citById = new Map(citations.map(c => [c.id, c]));
  cards.forEach(c => (c.back?.citations || []).forEach(ci => {
    if (!ci.id) { issue('MAJOR', 'card-citation-identity', c.id, `Citation "${ci.short || ''}" has no ID, so the app cannot open it`); return; }
    if (/^SEM-/.test(ci.id)) {
      const s = seminalById.get(ci.id); if (!s) return;   // reported above as an orphan
      if (ci.short !== s.short) issue('MAJOR', 'card-citation-identity', c.id, `${ci.id} is labelled "${ci.short}" on the card but is "${s.short}" in _seminal_citations.json`);
      return;
    }
    const g = citById.get(ci.id); if (!g) return;        // reported above as a broken citation
    const label = String(ci.short || '');
    const A = words(label), B = words(g.title + ' ' + String(g.summary || '').slice(0, 200));
    let hit = 0; A.forEach(w => { if ([...B].some(x => x === w || (w.length > 4 && x.startsWith(w.slice(0, 5))))) hit++; });
    if (A.size && hit / A.size < 0.34) issue('MAJOR', 'card-citation-identity', c.id, `${ci.id} is labelled "${label}" but opens "${g.title}"`);
    const y = label.match(/\b(19|20)\d{2}\b/);
    if (y && g.year && +y[0] !== g.year) issue('MAJOR', 'card-citation-identity', c.id, `${ci.id} is labelled with the year ${y[0]} but the entry is dated ${g.year}`);
  }));
  // Guideline table: one entry per DOI, a journal reference that agrees with the year, no local file paths.
  const doiSeen = new Map();
  citations.forEach(c => {
    if (c.doi) { if (doiSeen.has(c.doi)) issue('MAJOR', 'citation-identity', c.id, `DOI ${c.doi} is also used by ${doiSeen.get(c.doi)}`); else doiSeen.set(c.doi, c.id); }
    const jy = String(c.journal || '').match(/\b(19|20)\d{2}\b/);
    if (jy && c.year && Math.abs(+jy[0] - c.year) > 1) issue('MAJOR', 'citation-identity', c.id, `Year ${c.year} disagrees with the journal reference "${c.journal}"`);
    if (c.pmid != null && !pmidOk(c.pmid)) issue('MAJOR', 'citation-identity', c.id, `PubMed ID "${c.pmid}" is not a number`);
    if ('extractFile' in c) issue('MINOR', 'citation-identity', c.id, 'extractFile is a local path and must not be shipped');
    if (c.supersededBy && !(c.supersededBy.title && c.supersededBy.url)) issue('MINOR', 'citation-identity', c.id, 'supersededBy needs a title and a url');
  });
}

// ─── 4i. QUIZ OPTIONS AND DISPLAYED TEXT (added in v0.99) ─
{
  const endsStop = x => /[.]$/.test(String(x || '').trim());
  let keyLongest = 0, counted = 0;
  cards.forEach(c => {
    const key = String(c.front?.correctChoice || '').trim(), d = (c.front?.distractors || []).map(x => String(typeof x === 'object' ? x.text : x).trim());
    if (!key || d.length < 3) return;
    counted++;
    if (/^(yes|no)[.!]?$/i.test(key)) issue('MAJOR', 'quiz-key', c.id, `Keyed option is the bare word "${key}"`);
    if (/(\.\.\.|\u2026)$/.test(key)) issue('MAJOR', 'quiz-key', c.id, 'Keyed option is cut off (ends in an ellipsis)');
    if (d.some(x => x.toLowerCase() === key.toLowerCase())) issue('MAJOR', 'quiz-key', c.id, 'Keyed option is identical to a distractor');
    if (endsStop(key) && d.every(x => !endsStop(x))) issue('MINOR', 'quiz-key', c.id, 'Keyed option is the only option that ends in a full stop');
    const mean = d.reduce((n, x) => n + x.length, 0) / d.length;
    if (key.length < mean * 0.35) issue('MINOR', 'quiz-key', c.id, `Keyed option (${key.length} characters) is much shorter than its distractors (mean ${Math.round(mean)})`);
    if (d.every(x => x.length < key.length)) keyLongest++;
  });
  // By chance the keyed option would be the longest of four in about a quarter of cards.
  const share = counted ? keyLongest / counted : 0;
  if (share > 0.4) issue('MINOR', 'quiz-key', 'ALL', `The keyed option is the longest of the four in ${Math.round(share * 100)}% of cards (25% expected by chance)`);

  // Text that should not reach a learner: editorial tags, and one paragraph pasted onto many cards.
  const shipped = [['card', cards], ['topic', topics], ['tutorial', tutorials], ['number', keyNumbers], ['definition', definitions]];
  shipped.forEach(([kind, arr]) => arr.forEach(a => { const n = (JSON.stringify(a).match(/\[VERIFY/g) || []).length; if (n) issue('MINOR', 'editorial-tag', a.id, `${n} "[VERIFY" tag(s) are shown to the learner`); }));
  ['boardTrap', 'edgeCases'].forEach(field => {
    const groups = new Map();
    cards.forEach(c => { const v = String(c.back?.[field] || '').trim(); if (v) groups.set(v, [...(groups.get(v) || []), c.id]); });
    groups.forEach((ids, text) => { if (ids.length >= 5) issue('MINOR', 'boilerplate', ids[0], `The same ${field} text is on ${ids.length} cards: "${text.slice(0, 70)}..."`); });
  });
  // A board trap whose "truth" starts in lower case is one sentence that was split in two.
  topics.forEach(ts => (ts.boardTraps || []).forEach((b, i) => {
    if (b && typeof b.truth === 'string' && /^[a-z(]/.test(b.truth.trim())) issue('MINOR', 'topic-trap-split', ts.id, `Board trap ${i + 1}: the truth text starts in mid-sentence ("${b.truth.trim().slice(0, 40)}...")`);
  }));
}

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
  if (!catSummary[key]) catSummary[key] = { MAJOR: 0, MINOR: 0, INFO: 0 };
  catSummary[key][i.severity]++;
});
console.log(`${'Category'.padEnd(30)} MAJOR  MINOR   INFO`);
Object.entries(catSummary).sort().forEach(([cat, counts]) => {
  console.log(`${cat.padEnd(30)} ${String(counts.MAJOR).padStart(5)}  ${String(counts.MINOR).padStart(5)}  ${String(counts.INFO).padStart(5)}`);
});

console.log(`\n${'TOTAL'.padEnd(30)} ${String(major.length).padStart(5)}  ${String(minor.length).padStart(5)}  ${String(info.length).padStart(5)}`);

// Write full report to file
const report = issues.map(i => `${i.severity}\t${i.category}\t${i.itemId}\t${i.msg}`).join('\n');
fs.writeFileSync(path.join(DIR, 'VERIFICATION/_verify_full_report.tsv'),
  `severity\tcategory\titemId\tmessage\n${report}`);
console.log('\nFull report written to VERIFICATION/_verify_full_report.tsv');

// A non-zero exit code lets scripts and CI stop on MAJOR issues.
process.exitCode = major.length ? 1 : 0;
