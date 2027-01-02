#!/usr/bin/env node
/**
 * _replay_content_edits.js — check that the data files are exactly the v0.99 data plus the reviewed correction packets.
 *
 * Takes the data files as they were at tag v0.99-beta, applies the packets in VERIFICATION/p20_edits/ in the order
 * listed in VERIFICATION/p20_edits/ORDER.txt, and compares the result with the files in this folder.
 * A line "run <script.js>" in ORDER.txt runs that repair script on the copy at that point (with --root and --write).
 * Exits 0 if every file is identical, 1 otherwise. Changes nothing in the repository.
 */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const BASE = 'v0.99-beta';
const DATA = /^_(cards_(upgraded|new)_[A-E]|ts_D.*_all|tut_D.*|key_numbers|definitions|citations|seminal_citations)\.json$/;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stim-replay-'));
const files = execFileSync('git', ['ls-tree', '--name-only', BASE], { cwd: __dirname }).toString().split('\n').filter(f => DATA.test(f));
for (const f of files) fs.writeFileSync(path.join(tmp, f), execFileSync('git', ['show', `${BASE}:${f}`], { cwd: __dirname, maxBuffer: 1 << 28 }));
const order = fs.readFileSync(path.join(__dirname, 'VERIFICATION/p20_edits/ORDER.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
let applied = 0, steps = 0;
for (const p of order) {
  let out;
  if (p.startsWith('run ')) {
    const script = p.slice(4).trim();
    if (!/^_repair_[A-Za-z0-9_]+\.js$/.test(script)) { console.error(`${p}: not a repair script name`); process.exit(1); }
    try { execFileSync('node', [path.join(__dirname, script), '--root', tmp, '--write'], { stdio: ['ignore', 'ignore', 'pipe'] }); }
    catch (e) { console.error(`${p}: failed\n${(e.stderr || '').toString()}`); process.exit(1); }
    steps++; console.log(`${p}: done`);
    continue;
  }
  try { out = execFileSync('node', [path.join(__dirname, '_apply_content_edits.js'), path.join(__dirname, 'VERIFICATION/p20_edits', p + '.json'), '--root', tmp, '--write']).toString(); }
  catch (e) { console.error(`${p}: could not be applied\n${(e.stdout || '').toString().split('\n').filter(l => /ERROR/.test(l)).join('\n')}`); process.exit(1); }
  const m = /(\d+) to apply, (\d+) already applied/.exec(out); applied += m ? +m[1] : 0;
  console.log(`${p}: ${m ? m[1] : '?'} applied`);
}
const diff = files.filter(f => !fs.readFileSync(path.join(tmp, f)).equals(fs.readFileSync(path.join(__dirname, f))));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${applied} corrections applied to the ${BASE} data in ${order.length - steps} packets${steps ? ` and ${steps} repair step${steps > 1 ? 's' : ''}` : ''}.`);
if (diff.length) { console.error(`DIFFERENT from the files in this folder: ${diff.join(', ')}`); process.exit(1); }
console.log(`Result is identical to the ${files.length} data files in this folder.`);
