#!/usr/bin/env node
/**
 * _apply_content_edits.js — apply reviewed text corrections ("edit packets") to the data files.
 *
 * Usage:
 *   node _apply_content_edits.js <packet.json> [more.json ...]           dry run: report only
 *   node _apply_content_edits.js <packet.json> [more.json ...] --write   apply
 *   node _apply_content_edits.js <packet.json> --root <dir>              read/write data files in <dir>
 *
 * A packet is a JSON array (or {edits:[...]}) of edits:
 *   { "asset": "D07-005",          id of a card, topic, tutorial, key number, definition or citation
 *     "old":   "exact text",       must occur exactly once in the string fields of that asset
 *     "new":   "replacement",      "" deletes; a list item left empty is removed from its list
 *     "all":   true,               optional: replace every occurrence in the asset
 *     "apply": false }             optional: keep the record but do not apply it
 *     "supersededBy": "D12.json"    optional: a later packet rewrote the same passage; on a re-run this record is then
 *                                  counted as done when neither its old nor its new text is found
 *   { "asset": "TT-D12-01", "op": "set", "path": "steps[3].branches[1].optimal", "from": true, "to": false }
 *                                  for a value that is not text (a number or a true/false flag)
 * Other keys (finding, why, source, review) are carried for the record and ignored here.
 *
 * Rules: an edit whose old text is gone and whose new text is present counts as already applied, so a
 * packet can be run twice. Any edit that cannot be placed stops the run before anything is written.
 * Files are rewritten in the layout they already have; a file whose layout cannot be reproduced is refused.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const rootIdx = args.indexOf('--root');
const ROOT = rootIdx >= 0 ? path.resolve(args[rootIdx + 1]) : __dirname;
const packets = args.filter((a, i) => !a.startsWith('--') && !(rootIdx >= 0 && i === rootIdx + 1));
if (!packets.length) { console.error('Usage: node _apply_content_edits.js <packet.json> [...] [--write] [--root dir]'); process.exit(2); }

const FILES = [
  ...['A', 'B', 'C', 'D', 'E'].map(x => `_cards_upgraded_${x}.json`),
  ...['A', 'B', 'C', 'D', 'E'].map(x => `_cards_new_${x}.json`),
  '_ts_D01_all.json', '_ts_D02_D12_all.json', '_ts_D03_all.json', '_ts_D04_D05_all.json', '_ts_D06_D07_all.json',
  '_ts_D08_D09_all.json', '_ts_D10_D11_all.json', '_ts_D13_all.json', '_ts_D14_D15_all.json',
  '_tut_D01-D05.json', '_tut_D06-D09.json', '_tut_D10-D15.json',
  '_key_numbers.json', '_definitions.json', '_citations.json', '_seminal_citations.json',
];

// The three layouts in use. Each file must round-trip through exactly one of them.
const LAYOUTS = [
  a => JSON.stringify(a, null, 2) + '\n',
  a => JSON.stringify(a, null, 2),
  a => '[\n' + a.map(d => '  ' + JSON.stringify(d)).join(',\n') + '\n]\n',
];

const data = {};
const byId = new Map();
for (const f of FILES) {
  const p = path.join(ROOT, f);
  const raw = fs.readFileSync(p, 'utf8');
  const arr = JSON.parse(raw);
  const layout = LAYOUTS.find(fn => fn(arr) === raw);
  if (!layout) { console.error(`REFUSED: cannot reproduce the layout of ${f}; nothing written.`); process.exit(1); }
  data[f] = { p, raw, arr, layout };
  for (const it of arr) if (it && it.id && !byId.has(it.id)) byId.set(it.id, { f, it });
}

/** Collect every string slot of an object as {parent, key, path}. */
function slots(o, p, out) {
  if (Array.isArray(o)) {
    o.forEach((v, i) => { if (typeof v === 'string') out.push({ parent: o, key: i, path: `${p}[${i}]` }); else if (v && typeof v === 'object') slots(v, `${p}[${i}]`, out); });
  } else {
    for (const k of Object.keys(o)) {
      const v = o[k], q = p ? `${p}.${k}` : k;
      if (typeof v === 'string') out.push({ parent: o, key: k, path: q }); else if (v && typeof v === 'object') slots(v, q, out);
    }
  }
  return out;
}
const count = (hay, needle) => needle ? hay.split(needle).length - 1 : 0;

let applied = 0, already = 0, skipped = 0, errors = 0;
const touched = new Set();
const log = [];

for (const pf of packets) {
  const j = JSON.parse(fs.readFileSync(pf, 'utf8'));
  const edits = Array.isArray(j) ? j : j.edits;
  if (!Array.isArray(edits)) { console.error(`${pf}: not an edit list`); process.exit(2); }
  edits.forEach((e, i) => {
    const tag = `${path.basename(pf)}#${e.n != null ? e.n : i + 1} ${e.asset}`;
    if (e.apply === false) { skipped++; return; }
    if (e.op === 'set') {
      // A non-text value (for example a tutorial branch's "optimal" flag): path + from + to.
      const ent = byId.get(e.asset);
      if (!ent) { errors++; log.push(`ERROR   ${tag}: no asset with this id`); return; }
      const toks = String(e.path || '').match(/[^.[\]]+/g) || [];
      let o = ent.it;
      for (const t of toks.slice(0, -1)) o = o == null ? o : o[/^\d+$/.test(t) ? +t : t];
      const last = toks[toks.length - 1], k = /^\d+$/.test(last) ? +last : last;
      if (o == null || !(k in Object(o)) || typeof o[k] === 'string' || typeof o[k] === 'object') { errors++; log.push(`ERROR   ${tag}: "${e.path}" is not a number or true/false value of this asset`); return; }
      if (o[k] === e.to) { already++; log.push(`already ${tag}  [${e.path}]`); return; }
      if (o[k] !== e.from) { errors++; log.push(`ERROR   ${tag}: "${e.path}" is ${JSON.stringify(o[k])}, expected ${JSON.stringify(e.from)}`); return; }
      o[k] = e.to; applied++; touched.add(ent.f); log.push(`apply   ${tag}  [${e.path}] ${JSON.stringify(e.from)} -> ${JSON.stringify(e.to)}`);
      return;
    }
    if (!e.asset || typeof e.old !== 'string' || typeof e.new !== 'string' || !e.old) { errors++; log.push(`ERROR   ${tag}: needs asset, old (non-empty) and new`); return; }
    if (e.old === e.new) { errors++; log.push(`ERROR   ${tag}: old and new are identical`); return; }
    const ent = byId.get(e.asset);
    if (!ent) { errors++; log.push(`ERROR   ${tag}: no asset with this id`); return; }
    const ss = slots(ent.it, '', []).filter(s => s.key !== 'id');
    // An occurrence of the old text that sits inside an occurrence of the new text is the edit already in place
    // (a replacement that keeps the old words, such as "X" -> "X for Y"), so it is masked out before counting.
    const MASK = '\u0000'.repeat(e.new.length);
    const live = v => (e.new && e.new.includes(e.old)) ? v.split(e.new).join(MASK) : v;
    const hits = ss.filter(s => live(s.parent[s.key]).includes(e.old));
    const total = hits.reduce((n, s) => n + count(live(s.parent[s.key]), e.old), 0);
    if (total === 0) {
      const done = e.new && ss.some(s => s.parent[s.key].includes(e.new));
      if (done || (!e.new && e.gone !== false)) { already++; log.push(`already ${tag}`); }
      else if (e.supersededBy) { already++; log.push(`already ${tag}  (superseded by ${e.supersededBy})`); }
      else { errors++; log.push(`ERROR   ${tag}: old text not found: "${e.old.slice(0, 70)}…"`); }
      return;
    }
    if (total > 1 && !e.all) { errors++; log.push(`ERROR   ${tag}: old text occurs ${total} times (${hits.map(h => h.path).join(', ')}); lengthen it or set "all"`); return; }
    for (const s of hits) {
      const next = live(s.parent[s.key]).split(e.old).join(e.new).split(MASK).join(e.new);
      if (next.trim() === '' && Array.isArray(s.parent)) s.parent[s.key] = null; // marked for removal below
      else s.parent[s.key] = next;
    }
    // drop list items emptied by a deletion
    (function prune(o) {
      if (Array.isArray(o)) { for (let k = o.length - 1; k >= 0; k--) { if (o[k] === null) o.splice(k, 1); else if (o[k] && typeof o[k] === 'object') prune(o[k]); } }
      else if (o && typeof o === 'object') for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') prune(o[k]);
    })(ent.it);
    applied++; touched.add(ent.f);
    log.push(`apply   ${tag}  [${hits.map(h => h.path).join(', ')}]${total > 1 ? ` x${total}` : ''}`);
  });
}

log.forEach(l => console.log(l));
console.log(`\n${applied} to apply, ${already} already applied, ${skipped} marked not to apply, ${errors} errors; files touched: ${[...touched].join(', ') || 'none'}`);
if (errors) { console.error('Stopped: fix the errors above. Nothing was written.'); process.exit(1); }
if (!WRITE) { console.log('Dry run. Add --write to apply.'); process.exit(0); }
for (const f of touched) fs.writeFileSync(data[f].p, data[f].layout(data[f].arr));
console.log('Written.');
