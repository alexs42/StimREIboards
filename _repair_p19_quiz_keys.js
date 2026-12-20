#!/usr/bin/env node
/**
 * Phase 19.3 repair: keyed quiz options (front.correctChoice) for the PCOS and DOR/aging cards.
 *
 * Why: in v0.96 the keyed option of all 76 cards in domains 3 and 5 was the opening sentence of the answer,
 * cut by a script. It was the only option ending in a full stop, was often one word ("NO.") or cut in
 * mid-phrase ("...excluding iatro..."), and did not share the wording pattern of its three distractors,
 * so every one of these questions could be answered without knowing the medicine.
 *
 * One further key (D15-025) contradicted the ethics opinion that the card cites and is corrected.
 *
 * Each replacement below restates what the card's own answer says, in the same grammatical form as that
 * card's distractors, no longer than its longest distractor in most cases, and with no closing full stop. No clinical content is
 * added or changed. Dry run by default; pass --write to apply; safe to run twice.
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const WRITE = process.argv.includes('--write');

const KEY = {
  'D03-001': 'NIH requires hyperandrogenism plus anovulation, Rotterdam 2 of 3 features, and AE-PCOS hyperandrogenism plus one other',
  'D03-002': 'FNPO >=20 follicles in one ovary replaces the 12-follicle cutoff, and ovarian volume >=10 mL is unchanged',
  'D03-003': 'She can be diagnosed only on hyperandrogenism plus ovulatory dysfunction; morphology and AMH are not used in adolescents',
  'D03-004': '1 to <3 years post-menarche: <21 or >45 days; from 3 years: <21 or >35 days or <8 cycles a year; any cycle >90 days',
  'D03-005': 'Stop combined OCPs for at least 3 months, then measure total testosterone and a calculated free androgen index',
  'D03-006': 'Use a 75 g OGTT at diagnosis and every 1-3 years in all women with PCOS, regardless of BMI',
  'D03-007': 'Start letrozole first, use clomiphene or metformin second, low-dose step-up gonadotropins third, and IVF after that',
  'D03-008': 'Use letrozole or clomiphene in preference, because metformin alone is significantly less effective for live birth',
  'D03-009': 'Avoid cyproterone 25 mg, because doses of 10 mg/day or more carry meningioma risk, and prefer spironolactone',
  'D03-010': 'Patient A carries the higher metabolic risk, and non-HDL cholesterol plus waist circumference are the best indicators',
  'D03-011': 'Endometrial cancer risk is about 2.7-fold, so prevention by cycle regulation is advised but routine screening is not',
  'D03-012': 'Gestational diabetes risk is very high (40-50%), and miscarriage is not higher than in other subfertile populations',
  'D03-013': 'Recommend 150-300 minutes of moderate exercise a week plus resistance training, with no single diet proven superior',
  'D03-014': 'Exclude androgen-secreting tumors, CAH, Cushing syndrome, thyroid disease and hyperprolactinemia, with imaging above 200 ng/dL',
  'D03-015': 'NIH criteria identify about 6-10% of women, whereas Rotterdam criteria identify up to about 15%',
  'D03-016': 'Screen all adults and adolescents for depression and anxiety at diagnosis, and ask about symptoms of sleep apnea',
  'D03-017': 'Cancel the cycle or convert it to IVF, because three follicles of 10 mm or more meet the cancellation threshold',
  'D03-018': 'Start metformin at 500 mg daily, titrate every 1-2 weeks to 2.5 g/day at most, and prefer it over inositol',
  'D03-019': 'Use waist circumference rather than BMI alone in South Asian women, and perform OGTT regardless of BMI or ethnicity',
  'D03-020': 'Do not diagnose PCOS after menopause, because cycles, testosterone and ovarian morphology all normalize with age',
  'D03-021': 'Use 20-30 mcg ethinyl estradiol, the lowest effective dose, with no added VTE risk absent other risk factors',
  'D03-022': 'Use neither AMH nor ultrasound, because adolescent diagnosis does not rest on ovarian morphology',
  'D03-023': 'Interpret repeated positive OPKs as false positives from tonically elevated LH, and confirm ovulation with a serum progesterone',
  'D03-024': 'Avoid GLP-1 analogues and thiazolidinediones in reproductive-age PCOS, and use lifestyle first and metformin second',
  'D03-025': 'Classify A as WHO I needing FSH plus LH activity, B as WHO II suited to low-dose FSH, and C as WHO III, unresponsive',
  'D03-026': 'Count 254 total recommendations across five domains: 77 evidence-based, 54 consensus and 123 practice points',
  'D03-027': 'Advise that AMH and AFC fall by about 30% on hormonal contraception, so OCPs should be stopped 2-3 months before testing',
  'D03-028': 'Estimate oligomenorrhea or amenorrhea in up to 95% of PCOS, and view greater irregularity as a marker of a more severe phenotype',
  'D03-029': 'Diagnose PCOS despite the normal BMI, because 2 of 3 Rotterdam criteria are met, and order a 75 g OGTT as for every woman with PCOS',
  'D03-030': 'Use a GnRH agonist trigger instead of hCG with freeze-all, removing the luteotropic effect of hCG that drives OHSS',
  'D03-031': 'Treat insulin resistance in PCOS as selective: impaired glucose transport in muscle, intact ovarian steroidogenic signalling',
  'D03-032': 'Use letrozole first-line, because metformin alone is significantly less effective than letrozole or clomiphene',
  'D03-033': 'Start with NIH 1990 requiring hyperandrogenism and anovulation, expand to 2 of 3 with Rotterdam 2003, and reaffirm it in 2023',
  'D03-034': 'Cite PPCOS II, with letrozole giving higher ovulation (61.7% vs 48.3%) and live birth (27.5% vs 19.1%) than clomiphene',
  'D03-035': 'Screen all PCOS patients for sleep apnea symptoms by questionnaire, and reserve polysomnography for confirmation',
  'D03-036': 'Manage PCOS endometrial risk by prevention, not routine screening, with progestogen withdrawal every 1-3 months',
  'D03-037': 'Use neither AMH nor ultrasound in adolescents, because diagnosis does not require ovarian morphology',
  'D03-038': 'Assume pregnancy remains possible, because spontaneous ovulation occurs in up to 32% of PCOS cycles',
  'D05-001': 'Ovarian reserve reflects oocyte quantity, not quality, and AMH and AFC are its most reliable markers',
  'D05-002': 'Reserve testing should not be used to screen untested fertility, to deny IVF, or to promote planned oocyte freezing',
  'D05-003': 'About 54% of cycles are cancelled, with live birth of 9.5% per cycle start and 20.5% per transfer',
  'D05-004': 'CCCT is obsolete, because it adds no accuracy beyond basal testing for poor response',
  'D05-005': 'STRAW anchors Stage 0 at the final menstrual period, with the earliest decline at Stage -3b',
  'D05-006': 'This is Stage -3b, the earliest detectable decline: regular cycles and normal FSH with low AMH and low AFC',
  'D05-007': 'Stage -2 is a persistent 7-day difference between consecutive cycles; Stage -1 is amenorrhea of 60 days or more',
  'D05-008': 'No; STRAW menstrual criteria do not apply in PCOS, where baseline irregularity hides the defining changes',
  'D05-009': 'No; a single FSH above 25 IU/L with 4 months of amenorrhea is sufficient for diagnosis',
  'D05-010': 'Order karyotype and FMR1 premutation testing in all non-iatrogenic POI, and screen for 21-hydroxylase antibodies',
  'D05-011': 'Use at least 2 mg oral or 100 mcg transdermal estradiol, and continue until the usual age of menopause',
  'D05-012': 'Offer HRT to Patient A after BSO, avoid it in Patient B with breast cancer, and offer it to Patient C',
  'D05-013': 'Counsel that oocyte donation is the established option and that spontaneous pregnancy can still occur',
  'D05-014': 'Discuss higher risks of coronary disease, stroke, cognitive impairment, dementia and low bone density',
  'D05-015': 'Start low-dose estradiol, increase it gradually over 2-3 years, then add cyclical progestogen; avoid combined pills',
  'D05-016': 'Smoking advances menopause by 1-4 years, with AMH about 44% lower in current smokers',
  'D05-017': 'Bologna requires 2 of 3: age >=40, a prior poor response, an abnormal reserve test; two poor responses also suffice',
  'D05-018': 'Low AMH did not predict pregnancy after stimulation with IUI in AMIGOS, so IUI should not be bypassed on AMH alone',
  'D05-019': 'Interpret this as possible diminished reserve, because the raised estradiol suppresses FSH into the normal range',
  'D05-020': 'About 80% of couples conceive within 6 months, and relative fertility at 40 is about half that of the late 20s',
  'D05-021': 'Repeat DXA within 5 years has low value if bone density is normal on HRT; reassess every 1-3 years if it is low',
  'D05-022': 'Recommend ovarian stimulation for oocyte or embryo cryopreservation, using a random-start antagonist protocol',
  'D05-023': 'Diagnose STRAW Stage -3b, in which AMH and AFC decline while FSH and cycles remain normal',
  'D05-024': 'Order 21-hydroxylase antibodies only, because TPO and anti-ovarian antibodies are not recommended',
  'D05-025': 'Accept a single FSH above 25 IU/L at any cycle time, and do not use AMH as the primary diagnostic test',
  'D05-026': 'Depletion is irreversible loss of primordial follicles through recruitment and through direct atresia',
  'D05-027': 'No; reserve markers should not screen untested fertility, and low AMH did not lower natural conception',
  'D05-028': 'Offer HRT to Patient A, offer HRT to Patient B, and avoid HRT in Patient C because ovarian clear cell carcinoma is hormone dependent',
  'D05-029': 'No; reserve markers should not be used to deny IVF, and live birth is still 9.5% per cycle start',
  'D05-030': 'Counsel her that relatives are at increased risk, and offer FMR1 testing if the patient carries a premutation',
  'D05-031': 'Avoid compounded bioidentical hormones, which lack efficacy and safety data, and use FDA-approved estradiol with a progestogen',
  'D05-032': 'Avoid STRAW staging, because its menstrual criteria do not apply in PCOS, where cycles regularize with age',
  'D05-033': 'Untreated POI increases coronary disease, heart failure, stroke and mortality, and raises dementia risk',
  'D05-034': 'Interpret the AMH with caution, because hormonal contraceptives can lower AMH by about 20-30%',
  'D05-035': 'Repeat FSH is not required: a single value above 25 IU/L with 4 months of amenorrhea is sufficient',
  'D05-036': 'Order 21-hydroxylase autoantibodies, not anti-ovarian antibodies, which lack standardization and clinical utility',
  'D05-037': 'Start HT and continue until the usual age of menopause even without symptoms, as primary prevention',
  'D05-038': 'Do not diagnose POI: FSH of 18 IU/L is below the 25 IU/L threshold, and AMH is not the primary test',
  // D15-025: the stored key said "poor prognosis alone does not justify refusal". The ethics opinion it cites says the
  // opposite (clinicians may decline treatment they regard as futile or of very poor prognosis); what it rules out is
  // refusing in order to protect the clinic's published success rates, which is also what the card's answer says.
  // D09-031: the question asks for the year; ASRM removed the label in 2019 (see _repair_p19_content.js).
  'D09-031': 'OTC was reclassified by ASRM in 2019, and the 2026 opinion keeps it as an acceptable technique on the strength of later live-birth data',
  'D15-025': 'Mandate clinic-identified reporting under FCSRCA; SART submits member data to CDC, and protecting success rates is not an ethical basis for refusal',
};

const files = fs.readdirSync(DIR).filter(f => /^_cards_(upgraded|new)_[A-E]\.json$/.test(f)).sort();
const seen = new Set(); let changed = 0; const problems = []; const out = [];
files.forEach(file => {
  const text = fs.readFileSync(path.join(DIR, file), 'utf8'); const data = JSON.parse(text);
  if (text !== JSON.stringify(data, null, 2) + '\n') throw new Error(`${file}: unexpected formatting`);
  data.forEach(c => {
    const k = KEY[c.id]; if (!k) return; seen.add(c.id);
    const d = c.front.distractors || [];
    if (/[.]$/.test(k)) problems.push(`${c.id}: key ends in a full stop`);
    if (k.length > 170) problems.push(`${c.id}: key is ${k.length} characters`);
    if (d.some(x => x.trim().toLowerCase() === k.trim().toLowerCase())) problems.push(`${c.id}: key equals a distractor`);
    const lens = d.map(x => x.length), mean = lens.reduce((a, b) => a + b, 0) / (lens.length || 1);
    if (k.length < mean * 0.6 || k.length > mean * 1.6) problems.push(`${c.id}: key length ${k.length} vs distractor mean ${Math.round(mean)}`);
    if (c.front.correctChoice !== k) { c.front.correctChoice = k; changed++; }
  });
  out.push({ file, data, text });
});
const missing = Object.keys(KEY).filter(id => !seen.has(id));
console.log(`\n=== Phase 19.3 quiz key repair (${WRITE ? 'WRITE' : 'dry run'}) ===`);
console.log(`keys defined: ${Object.keys(KEY).length}; cards found: ${seen.size}; keys that change: ${changed}`);
if (missing.length) console.log('NOT FOUND: ' + missing.join(', '));
console.log(problems.length ? 'checks:\n  ' + problems.join('\n  ') : 'checks: all keys are within 0.6-1.6x the mean distractor length, end without a full stop, and differ from every distractor');
if (WRITE) { out.forEach(o => { const t = JSON.stringify(o.data, null, 2) + '\n'; if (t !== o.text) fs.writeFileSync(path.join(DIR, o.file), t); }); console.log('Files written.'); }
else console.log('Dry run: nothing written. Pass --write to apply.');
