#!/usr/bin/env node
/**
 * _repair_p21_pmos.js
 *
 * Renames polycystic ovary syndrome (PCOS) to polyendocrine metabolic ovarian syndrome (PMOS)
 * in the text this app wrote itself.
 *
 * Basis: Teede HJ, et al. Polyendocrine metabolic ovarian syndrome, the new name for polycystic
 * ovary syndrome: a multistep global consensus process. Lancet 2026;407:2329-39. The consensus sets
 * a three-year transition in which "PMOS (formerly PCOS)" is the transitional wording; the
 * diagnostic criteria are unchanged; "polycystic ovarian morphology" keeps its name. ASRM's 2026
 * documents use the new name.
 *
 * What changes
 *   PCOS                                  -> PMOS
 *   polycystic ovary / ovarian syndrome   -> polyendocrine metabolic ovarian syndrome
 *   the first mention in each item        -> "PMOS (formerly PCOS)"
 *
 * What does not change
 *   - titles of published guidelines and papers, citation labels, addresses and IDs;
 *   - names that contain the old abbreviation: the PPCOS and OWL PCOS trials, the AE-PCOS Society,
 *     the PCOSQ questionnaire and its full name, capitalised document labels ("International PCOS
 *     Guideline", "Amsterdam PCOS Consensus") and the Amsterdam and Rotterdam consensus documents;
 *   - words inside quotation marks (a patient's words, a quoted claim);
 *   - "polycystic ovarian morphology" (PCOM) and "polycystic ovaries".
 *
 * Where the note goes
 *   One note per item, at the first mention in reading order that can take it cleanly: the name
 *   standing on its own ("women with PCOS,", "PCOS is ..."), not the name used as a modifier
 *   ("PCOS patients"), not before an opening parenthesis, never inside a compound, a quotation or a
 *   table row. If an item has no such mention, the first modifier use takes the note; if it has
 *   none of those either, the item is renamed without a note.
 *   Quiz options, tags, titles, headings, labels, key-number names and table cells are renamed but
 *   never carry the note, so their length and form stay as they were.
 *
 * Usage: node _repair_p21_pmos.js [--write] [--list] [--root dir]
 * Dry run by default. Safe to run twice: text that is already renamed is left alone.
 */
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const LIST = args.includes('--list');
const rootIdx = args.indexOf('--root');
const ROOT = rootIdx >= 0 ? path.resolve(args[rootIdx + 1]) : __dirname;

const FILES = [
  ...['A', 'B', 'C', 'D', 'E'].map(x => `_cards_upgraded_${x}.json`),
  ...['A', 'B', 'C', 'D', 'E'].map(x => `_cards_new_${x}.json`),
  '_ts_D01_all.json', '_ts_D02_D12_all.json', '_ts_D03_all.json', '_ts_D04_D05_all.json', '_ts_D06_D07_all.json',
  '_ts_D08_D09_all.json', '_ts_D10_D11_all.json', '_ts_D13_all.json', '_ts_D14_D15_all.json',
  '_tut_D01-D05.json', '_tut_D06-D09.json', '_tut_D10-D15.json',
  '_key_numbers.json', '_definitions.json', '_citations.json', '_seminal_citations.json',
];
const LAYOUTS = [
  a => JSON.stringify(a, null, 2) + '\n',
  a => JSON.stringify(a, null, 2),
  a => '[\n' + a.map(d => '  ' + JSON.stringify(d)).join(',\n') + '\n]\n',
];

// Values under these keys are never touched (IDs, addresses, bibliographic fields, link lists).
const SKIP = new Set(['id', 'url', 'doi', 'pmid', 'journal', 'source', 'year', 'citations', 'citation', 'short',
  'supersededBy', 'relatedCards', 'relatedNumbers', 'relatedSummaries', 'testCards']);
// In the two reference tables the title is the published title of a document or paper.
const PUBLISHED_TITLE_FILES = new Set(['_citations.json', '_seminal_citations.json']);
// Renamed, but never given the "(formerly PCOS)" note.
const NO_NOTE = new Set(['correctChoice', 'distractors', 'tags', 'subdomain', 'label', 'heading', 'columns', 'rows', 'title', 'parameter']);
// Reading order of a flashcard; other items are read in the order their fields are stored.
const CARD_ORDER = ['stem', 'question', 'answer', 'explanation', 'mechanism', 'keyNumbers', 'pearls', 'boardTrap', 'edgeCases'];

// Names and phrases that keep the old abbreviation, and wording that already carries the note.
const KEEP = [
  '(?:formerly|previously)(?: known as| named| called)? (?:polycystic ovar(?:y|ian) syndrome(?:,| \\[| \\()? ?)?PCOS\\]?',
  '(?:formerly|previously)(?: known as| named| called)? polycystic ovar(?:y|ian) syndrome',
  'AE-PCOS', 'PPCOS(?:[ -]?I{1,2})?', 'OWL PCOS', 'PCOSQ', 'PCOS Quality of Life Questionnaire', 'Polycystic Ovary Syndrome Questionnaire',
  'PCOS Guidelines?', 'PCOS Consensus', '(?:Amsterdam|Rotterdam)(?: ESHRE/ASRM)? PCOS consensus', 'PCOS Network', 'PCOS Society', 'PCOS Challenge', 'PCOS Workshop',
  // a paper's title given in short inside an inline citation
  'letrozole vs\\. CC for infertility in PCOS',
].join('|');
// A quotation: the opening mark follows a space or bracket, the closing mark precedes a space or punctuation.
const QUOTED = /(^|[\s(\[])(['‘"“])([^'‘’"“”\n]{0,200}?(?:PCOS|olycystic ovar(?:y|ian) syndrome)(?:[^'‘’"“”\n]|['’](?=[A-Za-z])){0,200}?)(['’"”])(?=$|[\s.,;:!?)\]])/g;
// Words after the name that show it stands on its own rather than modifying the next noun.
const AFTER_OK = /^(?:$|[.,;:!?)\]]|\*\*|\s+(?:--|—|–|\+|=|is|are|was|were|has|have|had|with|without|in|and|or|to|who|whose|which|that|should|may|might|can|could|does|do|did|requires?|remains?|by|from|as|on|at|but|because|when|if|not|per|under|after|before|during|than|for|affects?|increases?|carries|confers|itself|alone|vs\.?|versus|undergoing|plus|often|also|whether|will|would|must|typically|usually|commonly|regardless|despite|since|while|where|unless|until|through|among|between|into|of)\b)/;
const RX = new RegExp(`(${KEEP})|([Pp])olycystic ([Oo])var(?:y|ian) ([Ss])yndrome( \\(PCOS\\))?|(?<![A-Za-z])PCOS(?![A-Za-z])`, 'g');
const NOTED = /(?:formerly|previously)(?: known as| named| called)? (?:polycystic ovar(?:y|ian) syndrome|PCOS)/;

const spelled = (p, o, s) => `${p}olyendocrine ${o === 'O' ? 'Metabolic Ovarian' : 'metabolic ovarian'} ${s}yndrome`;

/** Every text value of an item, in reading order, with whether it may carry the note. */
function fields(item, file) {
  const out = [];
  (function walk(o, key, noNote, parent, k) {
    if (typeof o === 'string') { out.push({ parent, k, key, noNote }); return; }
    if (Array.isArray(o)) { o.forEach((v, i) => walk(v, key, noNote, o, i)); return; }
    if (o && typeof o === 'object') {
      for (const kk of Object.keys(o)) {
        if (SKIP.has(kk)) continue;
        if (kk === 'title' && PUBLISHED_TITLE_FILES.has(file) && o === item) continue;
        // a section's own title is a heading
        const nn = noNote || NO_NOTE.has(kk);
        walk(o[kk], kk, nn, o, kk);
      }
    }
  })(item, '', false, null, null);
  if (item.front && item.back) {                       // a flashcard: front before back, in the order it is read
    const pos = x => { const i = CARD_ORDER.indexOf(x.key); return i < 0 ? CARD_ORDER.length : i; };
    out.sort((a, b) => pos(a) - pos(b));              // stable: fields outside the list keep their order, after it
  }
  return out;
}

/** Spans of a text value that are quotations: left exactly as they are. */
function quotedSpans(text) {
  const spans = []; QUOTED.lastIndex = 0; let m;
  while ((m = QUOTED.exec(text))) { const a = m.index + m[1].length; spans.push([a, a + m[2].length + m[3].length + m[4].length]); }
  return spans;
}
const inSpan = (spans, i) => spans.some(([a, b]) => i >= a && i < b);

/** Where, in a text value, the note could go. rank 0: stands on its own; 1: modifies the next noun; 2: before "(" (never used). */
function candidates(text) {
  const found = [], quotes = quotedSpans(text);
  RX.lastIndex = 0;
  let m;
  while ((m = RX.exec(text))) {
    if (m[1] || inSpan(quotes, m.index)) continue;
    const before = text[m.index - 1] || ' ';
    const rest = text.slice(m.index + m[0].length);
    const lineStart = text.lastIndexOf('\n', m.index) + 1;
    if (text.slice(lineStart).trimStart().startsWith('|')) continue;            // a table row inside prose
    if (/[-/'‘"“]/.test(before) || /^[-/'’"”]/.test(rest)) continue;              // compound or quoted
    const head = text.slice(0, m.index);
    const depth = (head.match(/\(/g) || []).length - (head.match(/\)/g) || []).length;
    const rank = /^\s*\(/.test(rest) ? 2 : AFTER_OK.test(rest) ? 0 : 1;
    found.push({ index: m.index, rank, inParens: depth > 0 });
  }
  return found;
}

function rename(text, noteAt) {
  RX.lastIndex = 0;
  const quotes = quotedSpans(text);
  return text.replace(RX, (all, keep, p, o, s, abbr, index) => {
    if (keep || inSpan(quotes, index)) return all;
    const note = noteAt && noteAt.index === index;
    if (p) {
      const name = spelled(p, o, s);
      if (abbr) return note ? `${name} (PMOS; formerly polycystic ovary syndrome, PCOS)` : `${name} (PMOS)`;
      return note ? `${name} (formerly polycystic ovary syndrome)` : name;
    }
    if (!note) return 'PMOS';
    return noteAt.inParens ? 'PMOS [formerly PCOS]' : 'PMOS (formerly PCOS)';
  });
}

const stats = { items: 0, strings: 0, noted: 0, unnoted: [], fallback: [], byKey: {}, noteKey: {} };
const listing = [];
const touched = [];

for (const f of FILES) {
  const p = path.join(ROOT, f);
  const raw = fs.readFileSync(p, 'utf8');
  const arr = JSON.parse(raw);
  const layout = LAYOUTS.find(fn => fn(arr) === raw);
  if (!layout) { console.error(`REFUSED: cannot reproduce the layout of ${f}; nothing written.`); process.exit(1); }
  let fileChanged = false;

  for (const item of arr) {
    if (!item || typeof item !== 'object') continue;
    const fs_ = fields(item, f);
    const texts = fs_.map(x => x.parent[x.k]);
    // Does any field need renaming?
    const need = texts.map(t => { const q = quotedSpans(t); RX.lastIndex = 0; let m; while ((m = RX.exec(t))) if (!m[1] && !inSpan(q, m.index)) return true; return false; });
    if (!need.some(Boolean)) continue;

    // Choose where the note goes, unless the item already carries one.
    let noteField = -1, noteAt = null;
    if (!texts.some(t => NOTED.test(t))) {
      for (const want of [0, 1]) {
        for (let i = 0; i < fs_.length && noteField < 0; i++) {
          if (fs_[i].noNote || !need[i]) continue;
          const c = candidates(texts[i]).find(x => x.rank === want);
          if (c) { noteField = i; noteAt = c; }
        }
        if (noteField >= 0) break;
      }
    }

    let changed = 0;
    fs_.forEach((x, i) => {
      if (!need[i]) return;
      const next = rename(texts[i], i === noteField ? noteAt : null);
      if (next === texts[i]) return;
      x.parent[x.k] = next; changed++; stats.strings++;
      stats.byKey[x.key] = (stats.byKey[x.key] || 0) + 1;
      if (LIST) listing.push(`${item.id}\t${x.key}\t${texts[i]}\t${next}`);
    });
    if (!changed) continue;
    stats.items++; fileChanged = true;
    if (noteField >= 0) { stats.noted++; stats.noteKey[fs_[noteField].key] = (stats.noteKey[fs_[noteField].key] || 0) + 1; if (noteAt.rank) stats.fallback.push(item.id); }
    else if (!texts.some(t => NOTED.test(t))) stats.unnoted.push(item.id);
  }
  if (fileChanged) touched.push({ p, arr, layout, f });
}

if (LIST) console.log(listing.join('\n'));
const order = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
console.error(`${stats.strings} text values renamed in ${stats.items} items (${touched.length} files).`);
console.error(`Note "(formerly PCOS)" placed in ${stats.noted} items: ${order(stats.noteKey) || 'none'}.`);
console.error(`Note placed on a less clean mention because the item has no other: ${stats.fallback.length}${stats.fallback.length ? ' - ' + stats.fallback.join(' ') : ''}`);
console.error(`Renamed without a note (the name occurs only in options, tags, titles, labels, tables, quotations or compounds): ${stats.unnoted.length}${stats.unnoted.length ? ' - ' + stats.unnoted.join(' ') : ''}`);
console.error(`By field: ${order(stats.byKey) || 'none'}.`);
if (WRITE) { for (const t of touched) fs.writeFileSync(t.p, t.layout(t.arr)); console.error(`Written: ${touched.map(t => t.f).join(', ') || 'nothing'}`); }
else console.error('Dry run. Nothing written. Use --write to apply.');
