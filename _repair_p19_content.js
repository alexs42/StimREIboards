#!/usr/bin/env node
/**
 * Phase 19.4 repair: content defects that can be fixed without writing new clinical material.
 *
 *   1. Board traps in topics. 355 entries had been split in mid-sentence into a "trap" and a "truth".
 *      In 273 of them the "trap" half is a TRUE statement ("Salpingectomy does NOT impair ovarian
 *      reserve"), which the app printed in red as a false belief. Those are rejoined into one statement
 *      (shown by the app as a BOARD POINT). The other 82 do describe an error ("Choosing inositol over
 *      metformin") and stay as trap/truth pairs, with the truth capitalised.
 *   2. Boilerplate. Six generic board-trap paragraphs were shared by 104 cards, and one generic pearl by
 *      105 cards; none says anything about the card it sits on. They are removed. Those cards now have no
 *      board trap, which the verifier lists as a to-do.
 *   3. Editorial "[VERIFY: ...]" tags that the app displayed to learners (17). Each is replaced by a plain
 *      statement of the source of the figure. The endometriosis odds ratio now cites the Cochrane review
 *      itself (Hughes 2007: OR 0.79, 95% CI 0.54-1.14), checked against the PubMed abstract.
 *   4. Two passages that attributed the Time to Conceive cohort (Steiner, JAMA 2017) to the EAGeR trial,
 *      or the EAGeR AMH analysis (Zarek, J Clin Endocrinol Metab 2015) to Steiner.
 *   5. One glossary definition that still read as a note about its source document.
 *   6. Seven statements that contradicted the ASRM extract they cite (confirmed in the 2026-12-19 audit):
 *      who bears the obstetric risk of advanced-age pregnancy, aspirin/heparin timing in APS, risk
 *      reduction from salpingectomy alone, HIV and donor eligibility, the ABA unclaimed-embryo standard,
 *      prenatal testing after PGT, and the year ovarian tissue cryopreservation ceased to be experimental.
 *
 * Dry run by default; pass --write to apply; safe to run twice.
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const WRITE = process.argv.includes('--write');

function read(file) {
  const text = fs.readFileSync(path.join(DIR, file), 'utf8'); const data = JSON.parse(text);
  const two = JSON.stringify(data, null, 2);
  const fmt = text === two + '\n' ? 'nl' : text === two ? 'plain' : 'lines';
  const ser = d => fmt === 'lines' ? '[\n' + d.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n' : JSON.stringify(d, null, 2) + (fmt === 'nl' ? '\n' : '');
  if (ser(data) !== text) throw new Error(`${file}: formatting is not reproducible`);
  return { file, data, text, ser };
}
const log = { merged: 0, capitalised: 0, trapRemoved: 0, pearlRemoved: 0, verify: 0, text: [], missing: [] };

// ── 1. board traps ────────────────────────────────────────────────────────────────────────
// A "trap" that opens with one of these words describes a mistake; anything else is a statement of fact.
const ERROR_LEAD = /^(Believing|Failing|Forgetting|Confusing|Choosing|Reducing|Ignoring|Expecting|Using|Assuming|Overlooking|Treating|Recommending|Ordering|Applying|Selecting|Thinking|Offering|Starting|Performing|Prescribing|Diagnosing|Relying|Stating|Citing|Answering|Counseling|Telling|Equating|Missing|Giving|Delaying|Waiting|Stopping|Continuing|Considering|Attributing|Interpreting|Calling|Labeling|Dismissing|Withholding|Requiring|Adding|Omitting|Skipping|Saying|Proceeding|Defaulting|Conflating|Mistaking|Extrapolating|Presuming|Neglecting|Underestimating|Overestimating|Misattributing|Misinterpreting|Misclassifying|Misapplying|Concluding|Advising|Quoting|Describing|Declaring|Transferring|Operating|Screening|Testing|Measuring|Checking|Dosing|Triggering|Referring|Reassuring|Repeating|Denying|Refusing|Accepting|Viewing|Regarding|Insisting|Planning|Scheduling|Removing|Resecting|Excising|Draining|Aspirating|Initiating|Rushing|Jumping|Going|Moving|Switching|Combining|Substituting|Limiting|Restricting|Extending|Not |Routinely |Automatically |A question asks|The examiner|The exam|Boards may|An examiner|Examiners)/;
function fixBoardTraps(topic) {
  (topic.boardTraps || []).forEach(b => {
    if (!b || typeof b.truth !== 'string' || typeof b.trap !== 'string') return;
    const truth = b.truth.trim(), trap = b.trap.trim();
    if (!truth || !/^[a-z(]/.test(truth)) return;                 // only pairs split in mid-sentence
    if (ERROR_LEAD.test(trap)) { b.truth = truth.charAt(0).toUpperCase() + truth.slice(1); log.capitalised++; }
    else { b.trap = trap.replace(/[\s:;,\u2014\u2013-]+$/, '') + ' -- ' + truth; b.truth = ''; log.merged++; }
  });
}

// ── 2. boilerplate ────────────────────────────────────────────────────────────────────────
const TRAP_BOILERPLATE = [
  'Clinical vignettes on boards test whether you can integrate multiple clinical findings into the correct management decision.',
  'Management questions require matching the correct intervention to the correct patient population and clinical scenario.',
  'Numbers questions test precision: the trap is confusing similar thresholds from different clinical contexts.',
  'The board trap is selecting this intervention because it seems intuitively beneficial or because it was historically standard practice.',
  'Recall questions often test paradigm shifts: the trap is relying on outdated knowledge from older textbooks or residency training.',
  'Differential diagnosis questions require pattern recognition from the given clinical data.',
];
const PEARL_BOILERPLATE = 'On ABOG boards, demonstrate mechanistic understanding and cite specific evidence quality';
function fixCard(card) {
  const b = card.back; if (!b) return;
  if (typeof b.boardTrap === 'string' && TRAP_BOILERPLATE.some(t => b.boardTrap.trim().startsWith(t))) { delete b.boardTrap; log.trapRemoved++; }
  if (Array.isArray(b.pearls)) { const n = b.pearls.length; b.pearls = b.pearls.filter(p => !String(p).trim().startsWith(PEARL_BOILERPLATE)); log.pearlRemoved += n - b.pearls.length; }
}

// ── 3. editorial tags, replaced wherever they occur ───────────────────────────────────────
const COCHRANE_LONG = '(the 95% CI printed in the ASRM opinion, 0.95-1.22, cannot be right for this estimate; the 2007 Cochrane review reports OR 0.79, 95% CI 0.54-1.14)';
const COCHRANE_SHORT = '(Cochrane 2007: OR 0.79, 95% CI 0.54-1.14)';
const TAGS = [
  ['(95% CI as printed in ASRM source: 0.95-1.22 [VERIFY: CI lower bound exceeds point estimate; likely erroneous in original publication])', COCHRANE_LONG],
  ['(95% CI as printed: 0.95-1.22 [VERIFY: CI lower bound exceeds point estimate; likely erroneous in original publication])', COCHRANE_LONG],
  ['[VERIFY: CI as printed in ASRM source (0.95-1.22) has lower bound exceeding point estimate, likely erroneous in original publication]', COCHRANE_LONG],
  ['[VERIFY: CI in ASRM source (0.95-1.22) is internally inconsistent]', COCHRANE_SHORT],
  ['[VERIFY: CI in ASRM source is internally inconsistent]', COCHRANE_SHORT],
  ['[VERIFY: CI in ASRM source internally inconsistent]', COCHRANE_SHORT],
  ['[VERIFY: exact NSFG percentages \u2014 these are commonly cited figures but not in the ASRM source documents themselves]', '(These figures come from the US National Survey of Family Growth, not from an ASRM document.)'],
  ['[VERIFY: WHO 2010 5th percentile values as tabulated \u2014 these are from standard references, not directly stated in the PCD-045 extract]', '(WHO laboratory manual, 5th edition, 2010: lower reference limits.)'],
  ['[VERIFY: exact PPCOS II numbers \u2014 these are from widely cited sources but not directly in PCD-051 extract]', '(Figures from Legro et al., N Engl J Med 2014.)'],
];
// ── 4-5. exact passages (asset, text to find, replacement) ────────────────────────────────
const PASSAGES = [
  ['D01-043', 'The EAGER trial (n=750, women 30-44 attempting spontaneous conception) demonstrated that low AMH was not associated with reduced fecundability. The Time to Conceive study confirmed that women with AMH <0.7 ng/mL had similar 6- and 12-cycle pregnancy rates to those with normal AMH.',
    'The Time to Conceive study (n=750, women 30-44 attempting spontaneous conception) found that women with AMH <0.7 ng/mL had similar 6- and 12-cycle pregnancy rates to those with normal AMH. A secondary analysis of the EAGeR trial likewise found that low AMH (<1 ng/mL) was not associated with reduced fecundability.'],
  ['TS-D01-04', 'EAGER Trial (Steiner et al.):', 'EAGeR Trial, AMH analysis (Zarek et al., J Clin Endocrinol Metab 2015):'],
  ['DEF-001', 'Traditionally >=35 at delivery; this document focuses on >=45, >=50', 'Traditionally defined as age 35 or older at delivery. The ASRM ethics opinion on advancing parental age concentrates on women aged 45 and older, and 50 and older.'],
  // ── 6. statements that contradicted the ASRM extract they cite (each checked against the note in knowledgebase/) ──
  // ASRM-EC-004: the obstetric risks are those of the woman carrying the pregnancy, not of the donor.
  ['TS-D05-10', 'Advanced maternal age donors have increased preeclampsia', 'Advanced maternal age recipients (the women carrying the pregnancy) have increased preeclampsia'],
  // ASRM RPL opinion and ESHRE RPL guideline: aspirin before conception or at the positive test; heparin from the positive test.
  ['D01-020', 'Treatment must begin pre-conception: starting aspirin and heparin after a positive pregnancy test may be too late, as trophoblast invasion and placental vascular remodeling begin in the peri-implantation period.',
    'Timing differs by agent: low-dose aspirin is started before conception or at the positive pregnancy test, and prophylactic heparin is started at the positive pregnancy test.'],
  // ASRM-PCD-052: "No data on actual risk reduction" - absence of data is not a measured zero.
  ['D09-021', 'Current data show 0% proven risk reduction from salpingectomy alone.', 'There are no data on the actual risk reduction from salpingectomy alone, and its equivalence to RRSO has not been established.'],
  ['D09-021', 'Salpingectomy alone: 0% proven risk reduction', 'Salpingectomy alone: no data on actual risk reduction'],
  // ASRM gamete-donation guidance: a person who tests positive is not eligible for nondirected donation.
  ['D11-011', 'HIV-seropositive donors with undetectable viral loads may be eligible under U=U protocols with NAAT verification.',
    'A person who tests positive for HIV is not eligible for nondirected donation. An undetectable viral load (U=U) concerns sexual transmission and does not change donor eligibility.'],
  // ASRM-EC-027: the ABA model standard has three conditions, not two.
  ['D14-011', 'ABA Model Act standard: 5 years since creation plus diligent contact efforts.', 'ABA Model Act standard: 5 years since creation, diligent contact efforts, and prior written acknowledgment by the participants that embryos may become unclaimed.'],
  ['D14-011', 'The ABA Model Act establishes 5 years since creation as the threshold, combined with documented contact attempts.', 'The ABA Model Act establishes 5 years since creation as the threshold, combined with documented contact attempts and the participants\' prior written acknowledgment that embryos may be deemed unclaimed.'],
  ['TS-D14-10', 'if at least 5 years have passed since creation and diligent contact efforts have been made.', 'if at least 5 years have passed since creation, diligent contact efforts have been made, and the participants acknowledged in writing the possibility of unclaimed status.'],
  ['TS-D14-10', 'ABA Model Act standard: 5 years since creation + diligent contact efforts before deeming unclaimed', 'ABA Model Act standard: 5 years since creation + diligent contact efforts + prior written acknowledgment, before deeming unclaimed'],
  ['TT-D14-02', 'is 5 years since creation plus diligent contact efforts.', 'is 5 years since creation, diligent contact efforts, and prior written acknowledgment by the participants.'],
  ['KN-272', 'Model Act: 5 years since creation + diligent contact efforts', 'Model Act: 5 years since creation + diligent contact efforts + participants\' prior written acknowledgment'],
  // ASRM-PCD-019: prenatal testing "should be offered"; CVS samples placental cells, amniocentesis fetal cells.
  ['D14-021', '(5) Recommendation for confirmatory prenatal testing,', '(5) That prenatal testing will be offered,'],
  ['D14-021', '(5) recommendation for confirmatory prenatal testing (CVS or amniocentesis) after any PGT result, because biopsy is not diagnostic;',
    '(5) the offer of prenatal testing after PGT, because biopsy is not diagnostic (after a mosaic result amniocentesis analyses fetal cells directly, whereas CVS samples placental cells and shares the limitation of trophectoderm biopsy);'],
  ['D14-021', 'Recommend confirmatory prenatal testing after any PGT result', 'Offer prenatal testing after PGT; after a mosaic result amniocentesis, not CVS, tests fetal cells directly'],
  ['D14-021', 'both occur, making confirmatory prenatal testing essential.', 'both occur, which is why prenatal testing is offered.'],
  // ASRM-EC-038 and ASRM-PCD-001: the "experimental" label came off ovarian tissue cryopreservation in 2019, not 2026.
  ['D09-031', "OTC was reclassified as 'no longer experimental' and deemed an 'acceptable technique' in the ASRM 2026 fertility preservation guideline update, based on cumulative evidence of ",
    "ASRM removed the 'experimental' label from OTC in 2019. The 2026 fertility preservation opinion, which replaces the 2019 document, continues to call it an acceptable technique and cites later experience: "],
  ['D09-031', 'OTC: declassified experimental by 2026', "OTC: 'experimental' label removed by ASRM in 2019"],
  ['D09-031', 'Stating OTC is still experimental. Per ASRM 2026, it is an acceptable technique.', 'Stating OTC is still experimental. ASRM removed that label in 2019, and the 2026 opinion calls it an acceptable technique.'],
  ['TS-D09-03', 'Ovarian tissue cryopreservation is no longer experimental. The 2026 ASRM Committee Opinion (ASRM-PCD-001) designates it as an acceptable technique, marking a major shift from its prior investigational status.',
    'Ovarian tissue cryopreservation is no longer experimental: ASRM removed that label in 2019, and the 2026 ASRM Committee Opinion (ASRM-PCD-001), which replaces the 2019 document, describes it as an acceptable technique.'],
  ['TS-D09-03', 'OTC is NO LONGER experimental; it is an acceptable technique (ASRM 2026).', 'OTC is NO LONGER experimental (ASRM removed the label in 2019); the 2026 opinion calls it an acceptable technique.'],
];

function replaceIn(asset) {
  let s = JSON.stringify(asset), changed = false;
  TAGS.forEach(([from, to]) => { const f = JSON.stringify(from).slice(1, -1), t = JSON.stringify(to).slice(1, -1); const n = s.split(f).length - 1; if (n) { s = s.split(f).join(t); log.verify += n; changed = true; } });
  PASSAGES.filter(p => p[0] === asset.id).forEach(([, from, to]) => {
    const f = JSON.stringify(from).slice(1, -1), t = JSON.stringify(to).slice(1, -1);
    if (s.includes(t)) return;                              // already corrected (the old text can be part of the new one)
    if (s.includes(f)) { s = s.split(f).join(t); log.text.push(asset.id); changed = true; }
    else log.missing.push(`${asset.id}: "${from.slice(0, 50)}"`);
  });
  return changed ? JSON.parse(s) : asset;
}

const files = fs.readdirSync(DIR).filter(f => /^_(cards_(upgraded|new)_[A-E]|ts_D.*_all|tut_D.*|key_numbers|definitions)\.json$/.test(f)).sort();
const out = files.map(f => {
  const r = read(f);
  r.data = r.data.map(a => {
    let x = replaceIn(a);
    if (/^_ts_/.test(f)) fixBoardTraps(x);
    if (/^_cards_/.test(f)) fixCard(x);
    return x;
  });
  return r;
});
const left = out.reduce((n, r) => n + (r.ser(r.data).match(/\[VERIFY/g) || []).length, 0);
console.log(`\n=== Phase 19.4 content repair (${WRITE ? 'WRITE' : 'dry run'}) ===`);
console.log(`board-trap statements rejoined: ${log.merged}; trap/truth pairs kept and capitalised: ${log.capitalised}`);
console.log(`boilerplate board traps removed from cards: ${log.trapRemoved}; boilerplate pearls removed: ${log.pearlRemoved}`);
console.log(`editorial tags replaced: ${log.verify}; [VERIFY tags remaining in shipped data: ${left}`);
console.log(`passages corrected: ${log.text.join(', ') || 'none'}`);
if (log.missing.length) console.log('PASSAGE NOT FOUND: ' + log.missing.join(' | '));
const changed = out.filter(r => r.ser(r.data) !== r.text);
console.log(`files that change: ${changed.map(r => r.file).join(', ') || 'none'}`);
if (WRITE) { changed.forEach(r => fs.writeFileSync(path.join(DIR, r.file), r.ser(r.data))); console.log('Files written.'); }
else console.log('Dry run: nothing written. Pass --write to apply.');
