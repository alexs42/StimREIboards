#!/usr/bin/env node
/**
 * Phase 19.1 repair: seminal-paper citations (_seminal_citations.json) and the card citations that use them.
 *
 * Why: an audit on 2026-12-19 found that 82 of the 194 numeric PubMed IDs in _seminal_citations.json
 * resolved to unrelated papers, that about 50 "short" citation strings named a real journal, volume and
 * page that belong to a different article, and that some keyFinding texts described a different paper
 * from the one cited.
 *
 * What it does (dry run by default; pass --write to apply; safe to run twice):
 *   1. Sets every journal entry's pmid, short, title, year, journal and doi from its PubMed record.
 *      The ID assignments and the bibliographic records are in VERIFICATION/p19_seminal_pubmed.json
 *      (retrieved from NCBI on 2026-12-20; each ID was resolved from the citation itself with the NCBI
 *      citation matcher or a title/author search, then checked against the card that cites it).
 *   2. Replaces the keyFinding of entries whose text described a different paper. Replacements are
 *      written from the PubMed abstract of the corrected paper and state only what it reports.
 *   3. Gives the 12 sources that have no PubMed record a sourceType and an empty pmid ("N/A" before).
 *   4. Removes five entries that could not be matched to any real publication, and takes them off the
 *      two cards that cited them.
 *   5. Adds four entries for papers that cards cited without an ID, gives two more such citations the
 *      ID of an entry that already existed, and repoints one card citation that carried the wrong ID.
 *   6. Copies the canonical short citation and pmid into every card citation that uses a SEM ID, and
 *      takes eleven seminal citations off cards whose subject they do not address.
 *
 * Usage: node _repair_p19_seminal.js [--write]
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const WRITE = process.argv.includes('--write');
const CHECKED = '2026-12-20';

const snapshot = JSON.parse(fs.readFileSync(path.join(DIR, 'VERIFICATION', 'p19_seminal_pubmed.json'), 'utf8'));
const PMID = snapshot.pmidBySeminalId;
const REC = snapshot.records;

// Entries withdrawn: no publication matching the stored citation or its key finding could be found.
const REMOVE = {
  'SEM-083': 'stored as "Palermo GD et al. N Engl J Med 2009;361:27"; no such article exists',
  'SEM-124': 'stored as "Nakamura BN et al. Fertil Steril 2015;104:724"; that page is an unrelated article and the key finding matched no publication',
  'SEM-163': 'stored as "Mathur RS et al. BMJ 2000;321:615"; that page is an unrelated article',
  'SEM-169': 'stored as "Tian L et al. J Clin Endocrinol Metab 2007;92:1336-9"; no such article exists',
  'SEM-192': 'stored as "Practice Committee ASRM. Fertil Steril 2020;114:265-75"; that page is an unrelated article and no ASRM document matches the key finding',
};

// Sources with no PubMed record.
const NON_JOURNAL = {
  'SEM-075': 'manual', 'SEM-123': 'journal', 'SEM-126': 'book', 'SEM-128': 'magazine', 'SEM-135': 'caselaw', 'SEM-138': 'report',
  'SEM-139': 'report', 'SEM-146': 'regulation', 'SEM-147': 'regulation', 'SEM-148': 'statute', 'SEM-150': 'manual', 'SEM-151': 'manual',
};

// Labels kept after the citation, e.g. a trial name. Everything else in parentheses in the old strings is dropped.
const LABEL = {
  'SEM-001': 'Time to Conceive study', 'SEM-005': 'FASTT trial', 'SEM-010': 'first mosaic embryo transfers', 'SEM-015': 'first live birth after ovarian tissue transplantation',
  'SEM-016': 'first PGD', 'SEM-017': 'first IVM pregnancy', 'SEM-019': 'POEMS trial', 'SEM-033': 'PRISM trial', 'SEM-082': 'ASCO guideline', 'SEM-089': 'STAR trial',
  'SEM-090': 'ASCO guideline update', 'SEM-091': 'PROMISE-GIM6 trial', 'SEM-092': 'CCSS', 'SEM-107': 'CATS trial', 'SEM-116': 'LIFEstyle trial', 'SEM-193': 'TRUST trial',
};
// Author labels for records that PubMed lists without an author.
const NO_AUTHOR = { 'SEM-039': 'American Fertility Society', 'SEM-120': 'MRC Vitamin Study Research Group', 'SEM-121': 'ACOG Committee Opinion No. 762' };

// Key findings rewritten because the stored text described a different paper (or, for SEM-064, a wrong figure).
const KEY_FINDING = {
  'SEM-002': 'Single-centre randomized trial from Alexandria, Egypt, in infertile women with subclinical hypothyroidism undergoing IVF: levothyroxine 50-100 mcg daily, started one month before treatment and continued through pregnancy, versus placebo. The authors reported a lower miscarriage rate and higher clinical pregnancy and delivery rates with levothyroxine. Board pearl: this is the trial (cited as Abdel Rahman et al. 2011 in some sources) that drove earlier meta-analyses in favour of treatment; the 2024 ASRM guideline on subclinical hypothyroidism excluded it for data-integrity concerns.',
  'SEM-011': 'Study of the pregnancy outcome of mosaic blastocysts identified by high-resolution next-generation sequencing. Forty-one percent of mosaic embryos gave an ongoing implantation. After euploid compared with mosaic embryo transfer, implantation was higher (70% versus 53%), miscarriage lower (10% versus 25%) and ongoing implantation higher (63% versus 40%). Complex mosaics did worst (ongoing implantation 10%), and mosaics with 40-80% abnormal cells tended to do worse than those with less than 40% (22% versus 56%), although only 34 such embryos were replaced. Board pearl: mosaic embryos can produce ongoing pregnancies, at a lower rate than euploid embryos; complex mosaics have the poorest outlook.',
  'SEM-021': 'Cochrane review (17 RCTs, 1,847 women) of GnRH agonist versus hCG trigger in GnRH antagonist cycles. In fresh autologous cycles the agonist trigger lowered OHSS (OR 0.15, 95% CI 0.05-0.47) but also lowered live birth (OR 0.47, 95% CI 0.31-0.70) and ongoing pregnancy (OR 0.70, 95% CI 0.54-0.91). In donor-recipient cycles there was no evidence of a difference in live birth (OR 0.92, 95% CI 0.53-1.61) and OHSS was again lower (OR 0.05). Board pearl: the agonist trigger prevents OHSS at the cost of fresh-transfer outcomes, which is why it is paired with freeze-all or modified luteal support.',
  'SEM-022': 'Cohort of 122 women with PCOS studied with an oral glucose tolerance test at the University of Chicago: glucose tolerance was abnormal in 45% (35% impaired glucose tolerance, 10% type 2 diabetes). Fasting glucose predicted the 2-hour value poorly in women with impaired glucose tolerance, and 25 women retested after a mean of 2.4 years had higher 2-hour glucose values. Board pearl: this is part of the evidence for screening women with PCOS with an OGTT, not with fasting glucose alone.',
  'SEM-034': 'Mouse study showing that cyclophosphamide depletes the ovarian reserve by activating quiescent primordial follicles through the PI3K signalling pathway, so that follicles are lost through accelerated recruitment ("burnout") as well as through apoptosis of growing follicles. Co-administration of the immunomodulator AS101 reduced follicle activation, preserved the follicle reserve and rescued fertility. Board pearl: "burnout" is a preclinical mechanism; AS101 is not a clinical fertility-preservation option.',
  'SEM-036': 'Report from the US National Institutes of Health Turner syndrome cohort: five women had spontaneous pregnancies and five had pregnancies after assisted reproduction, with 13 pregnancies and 14 live births in total. All five women with spontaneous pregnancies had had spontaneous puberty. One mother developed preeclampsia in a twin pregnancy after assisted reproduction and has marked but stable aortic dilation. About 2% of the cohort conceived spontaneously. Board pearl: the authors conclude that the potential for life-threatening cardiovascular complications calls for comprehensive screening before pregnancy in Turner syndrome.',
  'SEM-060': 'Randomized trial of single blastocyst-stage (day 5) versus single cleavage-stage (day 3) embryo transfer in infertile women under 36 years of age. It was stopped early at a prespecified interim analysis; the delivery rate was 32.0% versus 21.6% (RR 1.48, 95% CI 1.04-2.11) in favour of blastocyst transfer. Board pearl: the trial supports single blastocyst transfer in good-prognosis patients; it does not address patients with few embryos.',
  'SEM-066': 'Cochrane review (24 trials) of ovulation suppression with danazol, progestins, oral contraceptives or GnRH agonists for endometriosis-associated subfertility. Suppression did not improve pregnancy compared with placebo or no treatment (OR 0.79, 95% CI 0.54-1.14; subfertile couples only, OR 0.80, 95% CI 0.51-1.24). Board pearl: medical suppression treats pain and delays conception; it is not a fertility treatment for endometriosis.',
  'SEM-067': 'Cochrane review of three RCTs (165 women) of GnRH agonist given for 3-6 months before IVF or ICSI in women with endometriosis. Clinical pregnancy was higher with pretreatment (OR 4.28, 95% CI 2.00-9.15); the live-birth estimate (OR 9.19, 95% CI 1.08-78.22) came from one trial that reported "viable pregnancy" only. Board pearl: the evidence base is three small trials; later guidance does not recommend routine prolonged down-regulation before ART.',
  'SEM-080': 'Single-centre follow-up of 2,889 infants born after ICSI (1991-1999) and 2,995 born after IVF (1983-1999). Major malformations in liveborn children were 3.4% after ICSI and 3.8% after IVF (P=0.538); the total malformation rate including stillbirths and terminations was 4.2% versus 4.6% (P=0.482), and the rate after ICSI was not related to sperm origin or quality. Board pearl: ICSI did not carry a higher malformation risk than conventional IVF in this cohort; comparison with spontaneous conception is a separate question.',
  'SEM-084': 'ASRM Practice Committee opinion containing the society\'s definitions of infertility and of recurrent pregnancy loss; it replaced the 2013 document of the same title. Board pearl: the infertility definition was replaced in turn by the 2023 ASRM committee opinion "Definition of infertility" (SEM-058).',
  'SEM-094': 'Randomized, triple-blind, single-centre trial in an oocyte-donation programme (600 recipients) comparing vitrified, banked donor oocytes with fresh donor oocytes. Ongoing pregnancy per intention to treat was 43.7% with vitrified and 41.7% with fresh oocytes, clinical pregnancy per cycle was 50.2% versus 49.8% and implantation 39.9% versus 40.9%; non-inferiority of vitrified oocytes was shown. Board pearl: this is the pivotal trial behind the statement that vitrified donor oocytes perform like fresh ones; it studied oocytes from young donors.',
  'SEM-095': 'Randomized study of hCG priming (10,000 IU, 36 hours before retrieval) before immature oocyte retrieval for in vitro maturation in women with PCOS: 17 patients, 24 cycles. Priming raised the proportion of oocytes mature at 48 hours (84.3% versus 69.1%) and hastened maturation (78.2% versus 4.9% mature at 24 hours), with no significant difference in fertilization or cleavage; there were five clinical pregnancies (38.5%) in primed and three (27.3%) in unprimed cycles. Board pearl: IVM avoids gonadotropin stimulation, which is why it was first developed for PCOS; this trial is small.',
  'SEM-103': 'Lancet Seminar on androgen insensitivity syndrome. The complete form is a disorder of hormone resistance with a female phenotype, an XY karyotype and testes that produce age-appropriate normal androgen concentrations; it is caused by mutations in the X-linked androgen receptor gene. Management is multidisciplinary and includes gonadectomy to avoid gonadal tumours in later life, sex-hormone replacement at puberty and beyond, and openness in disclosure.',
  'SEM-104': 'Literature review (62 papers) and patient survey on the timing of gonadectomy in adult women with complete androgen insensitivity syndrome. Tumours had been reported in 98 adults across 14 papers, giving an estimated adult gonadal malignancy risk of 14% (range 0-22%), with the caveat that pooled historic case series are unreliable. Women who deferred gonadectomy cited the inconvenience and risk of surgery and reluctance to take hormone replacement. Board pearl: an accurate adult risk estimate is not available, and the figures usually quoted may be falsely reassuring.',
  'SEM-109': 'Analysis from the MEGA case-control study: the risk of venous thrombosis was about 5-fold higher during pregnancy (OR 4.6, 95% CI 2.7-7.8) and 60-fold higher in the first three months after delivery (OR 60.1), with the highest risk in the first six weeks postpartum (OR 84.0). Pregnancy-associated risk was 52-fold higher in factor V Leiden carriers and 31-fold higher in prothrombin 20210A carriers than in non-pregnant women without the mutation. Board pearl: the postpartum period carries a far higher VTE risk than combined hormonal contraception.',
  'SEM-112': 'Cross-sectional study of 887 women aged 19-46 attending a fertility assessment and counselling clinic. In users of oral contraception, compared with non-users, anti-Mullerian hormone was 19% lower (95% CI 9.1-29.3%), antral follicle count 18% lower (95% CI 11.2-24.8%) and ovarian volume 50% lower (95% CI 45.1-53.7%). Board pearl: ovarian reserve markers measured during oral contraceptive use underestimate the reserve; interpret a low value in a pill user with caution.',
  'SEM-113': 'Cochrane review of eight RCTs (686 women): combined oral contraceptives did not hasten the resolution of functional ovarian cysts, whether the cysts arose spontaneously or after ovulation induction. Most cysts resolved without treatment within a few cycles, and those that persisted tended to be pathological (for example endometrioma or para-ovarian cyst). Board pearl: watchful waiting for two or three cycles is appropriate; oral contraceptives are not a treatment for an existing functional cyst.',
  'SEM-114': 'Nested case-control study within a cohort of 116,678 US nurses (2,527 cases of ovulatory infertility) relating body mass index at age 18 to later ovulatory infertility. Relative risk was significantly raised in every BMI category above 23.9: 1.3 at 24-25.9, 1.7 at 26-27.9, 2.4 at 28-29.9 and 2.7 at 30 or more, in women with and without a diagnosis of PCOS. Board pearl: the risk of ovulatory infertility rises at BMI levels below the threshold for obesity.',
  'SEM-132': 'Review of the research on the personal and social development of children with lesbian and gay parents, covering sexual identity, personal development and social relationships. It found no evidence that the development of these children is compromised in any significant respect relative to children of heterosexual parents, while noting that the research was then new and that many questions remained open.',
  'SEM-142': 'ASRM and SART committee opinion that refined the recommended limits on the number of embryos to transfer, using 2010 national data, with the aim of reducing higher-order multiple pregnancy; it replaced the 2009 guidelines. Board pearl: this version has been superseded, including by the 2017 guidance (SEM-210); quote transfer limits from the current document.',
  'SEM-143': 'ASRM and SART guideline concluding that oocyte vitrification and warming should no longer be considered experimental. In young women, fertilization and pregnancy rates with vitrified and warmed oocytes are similar to those with fresh oocytes in IVF/ICSI, and the limited data show no increase in chromosomal abnormalities, birth defects or developmental deficits in the offspring. It replaced the 2008 document on ovarian tissue and oocyte cryopreservation.',
  'SEM-149': 'Committee opinion of the ASRM, SART and SRBT practice committees that sets out a framework for ART programs that meet or exceed the requirements suggested by the Centers for Disease Control and Prevention for certification of ART laboratories; it replaced the 2019 revision of the minimum standards.',
  'SEM-170': 'Retrospective multicentre study of 6,362 women who had oocytes vitrified for fertility preservation between January 2007 and May 2018: 5,289 for age-related fertility decline (7,044 cycles) and 1,073 before cancer treatment (1,172 cycles). Success rates were lower in the cancer patients, but after correction for age and stimulation regime there was no statistically significant association between malignant disease and reproductive outcome. Board pearl: age at vitrification, not the indication, is the main determinant of outcome.',
  'SEM-204': 'Prospective series in which 14 screened menopausal women aged 50-59 received donated oocytes after hormonal preparation: 22 donor aspirations led to 21 embryo transfers, and pregnancies were established in 9 women, one ending in a preclinical loss. Board pearl: with hormone replacement the postmenopausal uterus can support pregnancy, which locates reproductive ageing mainly in the oocyte.',
};
// A single wrong figure in an otherwise correct key finding.
const KEY_FINDING_EDIT = { 'SEM-064': ['31.3%', '31.1%'] };

// Papers that cards cited without an ID.
const NEW = [
  { id: 'SEM-212', domains: [15], keyFinding: 'ESHRE Special Interest Group Embryology guideline, written by ten embryologists from different European countries as a revision of the 2008 document. It gives recommendations in 13 sections for the organization and management of IVF laboratories and for the specific procedures performed in them. Board pearl: this is a consensus good-practice document, the European counterpart of the ASRM laboratory standards.' },
  { id: 'SEM-213', domains: [15, 2], keyFinding: 'Analysis of single blastocyst transfers in which expansion grade, inner cell mass grade and trophectoderm grade were each related to live birth; after adjustment for known confounders, trophectoderm grade was the only statistically significant independent predictor. Board pearl: trophectoderm morphology carries more prognostic weight than inner cell mass morphology when choosing a blastocyst for transfer.' },
  { id: 'SEM-214', domains: [15, 2], keyFinding: 'Cochrane review of nine RCTs (2,955 infertile couples) of time-lapse systems for embryo incubation and assessment; the evidence was of low to very low quality. For time-lapse with conventional morphological assessment versus conventional incubation, it was unclear whether live birth or ongoing pregnancy differed (OR 0.91, 95% CI 0.67-1.23). Board pearl: there is no good evidence that time-lapse systems improve live birth.' },
  { id: 'SEM-215', domains: [14, 8], keyFinding: 'European Society of Human Genetics recommendations on the responsible implementation of expanded carrier screening, defined as testing for carrier status of many autosomal and X-linked recessive disorders in people with no prior increased risk, regardless of ancestry. The stated aim of carrier screening is to identify couples at increased risk of an affected child so that they can make informed reproductive decisions.' },
];

// Seminal citations taken off a card because the paper is about a different subject from the card
// (each of these cards keeps the ASRM document that does support it).
const CARD_DROP = [
  ['D01-026', 'SEM-058'],  // infertility definition on a card about smoking
  ['D09-032', 'SEM-036'],  // Turner syndrome pregnancy cohort on a card about premenarchal stimulation
  ['D14-004', 'SEM-129'],  // embryo-research statement on a card about consent for embryo disposition
  ['D14-006', 'SEM-131'],  // posthumous reproduction on a card about partners withholding information
  ['D14-015', 'SEM-140'],  // gamete-donation rights on a card about compassionate transfer
  ['D14-016', 'SEM-141'],  // genomic incidental findings on a card about disclosure of embryo sex
  ['D14-017', 'SEM-142'],  // number of embryos to transfer on a card about moving innovation to practice
  ['D14-018', 'SEM-143'],  // oocyte cryopreservation guideline on a card about financial risk-sharing
  ['D15-006', 'SEM-149'], ['D15-007', 'SEM-149'], ['D15-015', 'SEM-149'],  // minimum standards on cards about the emergency plan
];

// Card citations that pointed at the wrong entry, or had no ID.
const CARD_REPOINT = [{ card: 'D07-037', from: 'SEM-073', to: 'SEM-033' }];
const CARD_ASSIGN = { 'D04-033': [/^Hamdan/, 'SEM-180'], 'D04-038': [/^Adamson/, 'SEM-070'], 'D15-028': [/^ESHRE Guideline Group/, 'SEM-212'],
  'D15-029': [/^Ahlstr/, 'SEM-213'], 'D15-030': [/^Armstrong/, 'SEM-214'], 'D14-033': [/^Henneman/, 'SEM-215'] };

// ─── helpers ──────────────────────────────────────────────────────────────────────────────
function readJSON(file) {
  const text = fs.readFileSync(path.join(DIR, file), 'utf8');
  const data = JSON.parse(text);
  const fmt = text === JSON.stringify(data, null, 2) + '\n' ? 'nl' : text === JSON.stringify(data, null, 2) ? 'plain' : null;
  if (!fmt) throw new Error(`${file}: unexpected JSON formatting; refusing to rewrite it`);
  return { data, fmt, text };
}
function writeJSON(file, data, fmt) { fs.writeFileSync(path.join(DIR, file), JSON.stringify(data, null, 2) + (fmt === 'nl' ? '\n' : '')); }

function authorLabel(id, rec) {
  const a = rec.authors.map(x => String(x).replace(/\.?\s*Electronic address:.*$/i, '').replace(/,\s*American Society for Reproductive Medicine, Washington, DC\.*$/i, '').trim());
  if (!a.length) { if (!NO_AUTHOR[id]) throw new Error(`${id}: PubMed record has no author and no label is defined`); return NO_AUTHOR[id]; }
  const first = a[0];
  if (/Society of Reproductive Biologists/i.test(first)) return 'ASRM, SART and SRBT Practice Committees';
  if (/Practice Committee/i.test(first) && /Society for Assisted Reproductive Technology/i.test(first)) return 'ASRM and SART Practice Committees';
  if (/Practice Committee/i.test(first) && /American Society for Reproductive Medicine/i.test(first)) return 'ASRM Practice Committee';
  if (/Ethics Committee/i.test(first) && /American Society for Reproductive Medicine/i.test(first)) return 'ASRM Ethics Committee';
  if (/Ethics in Embryo Research Task Force/i.test(first)) return 'ASRM Ethics in Embryo Research Task Force';
  if (/Poseidon Group/i.test(first)) return 'POSEIDON Group';
  if (/^American College of Obstetricians and Gynecologists/i.test(first)) return 'ACOG';
  if (/\b(Group|Committee|Society|College|Consortium|Task Force)\b/i.test(first)) return first;   // a group author stands alone
  if (rec.authorCount === 1) return first;
  if (rec.authorCount === 2 && !/ (Group|Committee|Society|College|Consortium)\b/i.test(a[1])) return `${first}, ${a[1]}`;
  return `${first} et al`;
}
function shortCitation(id, rec) {
  const journal = rec.journal.replace(/\./g, '');
  let loc;
  if (/^Cochrane Database Syst Rev$/.test(journal)) loc = `${rec.year};${rec.issue ? '(' + rec.issue + ')' : ''}:${rec.pages}`;
  else loc = `${rec.year};${rec.volume}${rec.pages ? ':' + rec.pages : ''}`;
  return `${authorLabel(id, rec)}. ${journal} ${loc}` + (LABEL[id] ? ` (${LABEL[id]})` : '');
}

// ─── 1-5. _seminal_citations.json ─────────────────────────────────────────────────────────
const semFile = readJSON('_seminal_citations.json');
const before = new Map(semFile.data.map(s => [s.id, JSON.stringify(s)]));
const log = { pmidChanged: [], shortChanged: 0, titleChanged: 0, kfRewritten: [], removed: [], added: [], nonJournal: [] };

let seminal = semFile.data.filter(s => { if (REMOVE[s.id]) { log.removed.push(s.id); return false; } return true; });
NEW.forEach(n => { if (!seminal.some(s => s.id === n.id)) { seminal.push({ id: n.id, domains: n.domains, keyFinding: n.keyFinding }); log.added.push(n.id); } });

seminal = seminal.map(s => {
  const out = { id: s.id };
  const pmid = PMID[s.id];
  if (pmid) {
    const rec = REC[pmid]; if (!rec) throw new Error(`${s.id}: no PubMed record for ${pmid} in the snapshot`);
    if (String(s.pmid || '') !== pmid && before.has(s.id)) log.pmidChanged.push(`${s.id}: ${s.pmid || '(none)'} -> ${pmid}`);
    out.short = shortCitation(s.id, rec);
    out.title = rec.title.replace(/\.$/, '');
    out.pmid = pmid;
    if (rec.doi) out.doi = rec.doi;
    out.year = parseInt(rec.year, 10);
    out.journal = rec.journal.replace(/\./g, '');
    out.pmidChecked = CHECKED;
  } else if (NON_JOURNAL[s.id]) {
    out.short = s.short; out.title = s.title; out.pmid = ''; out.year = s.year; out.journal = s.journal; out.sourceType = NON_JOURNAL[s.id];
    if (String(s.pmid || '') !== '') log.nonJournal.push(s.id);
  } else throw new Error(`${s.id}: neither a PubMed ID nor a non-journal source type is assigned`);
  if (s.short !== out.short) log.shortChanged++;
  if (s.title !== out.title) log.titleChanged++;
  let kf = KEY_FINDING[s.id] || s.keyFinding;
  if (KEY_FINDING_EDIT[s.id]) kf = kf.split(KEY_FINDING_EDIT[s.id][0]).join(KEY_FINDING_EDIT[s.id][1]);
  if (kf !== s.keyFinding && before.has(s.id)) log.kfRewritten.push(s.id);
  out.keyFinding = kf;
  out.domains = s.domains;
  out.cardCount = 0;
  return out;
}).sort((a, b) => a.id.localeCompare(b.id));
const semById = new Map(seminal.map(s => [s.id, s]));

// Two entries must never share a PubMed ID.
const seenPmid = new Map();
seminal.forEach(s => { if (!s.pmid) return; if (seenPmid.has(s.pmid)) throw new Error(`${s.id} and ${seenPmid.get(s.pmid)} share PubMed ID ${s.pmid}`); seenPmid.set(s.pmid, s.id); });

// ─── 6. card files ────────────────────────────────────────────────────────────────────────
const cardFiles = fs.readdirSync(DIR).filter(f => /^_cards_(upgraded|new)_[A-E]\.json$/.test(f)).sort();
const cardLog = { synced: 0, removed: [], repointed: [], assigned: [] };
const cardOut = [];
cardFiles.forEach(file => {
  const f = readJSON(file);
  f.data.forEach(card => {
    const cits = card.back && card.back.citations; if (!Array.isArray(cits)) return;
    const kept = [];
    cits.forEach(ci => {
      const rp = CARD_REPOINT.find(r => r.card === card.id && r.from === ci.id);
      if (rp) { ci.id = rp.to; cardLog.repointed.push(`${card.id}: ${rp.from} -> ${rp.to}`); }
      if (!ci.id && CARD_ASSIGN[card.id] && CARD_ASSIGN[card.id][0].test(ci.short || '')) { ci.id = CARD_ASSIGN[card.id][1]; cardLog.assigned.push(`${card.id}: "${ci.short}" -> ${ci.id}`); }
      if (ci.id && REMOVE[ci.id]) { cardLog.removed.push(`${card.id}: ${ci.id}`); return; }
      if (ci.id && CARD_DROP.some(d => d[0] === card.id && d[1] === ci.id)) { cardLog.removed.push(`${card.id}: ${ci.id} (different subject)`); return; }
      if (ci.id && /^SEM-/.test(ci.id)) {
        const s = semById.get(ci.id); if (!s) throw new Error(`${card.id}: ${ci.id} is not in _seminal_citations.json`);
        const want = { short: s.short, pmid: s.pmid };
        if (ci.short !== want.short || String(ci.pmid || '') !== want.pmid || ci.seminal !== true) cardLog.synced++;
        ci.short = want.short; ci.seminal = true;
        if (want.pmid) ci.pmid = want.pmid; else delete ci.pmid;
        s.cardCount++;
      }
      kept.push(ci);
    });
    card.back.citations = kept;
  });
  cardOut.push({ file, f });
});

// ─── report ───────────────────────────────────────────────────────────────────────────────
const changedEntries = seminal.filter(s => before.get(s.id) !== JSON.stringify(s)).length;
console.log(`\n=== Phase 19.1 seminal citation repair (${WRITE ? 'WRITE' : 'dry run'}) ===`);
console.log(`entries: ${semFile.data.length} -> ${seminal.length}  (removed ${log.removed.length}, added ${log.added.length}); entries that change: ${changedEntries}`);
console.log(`PubMed IDs changed: ${log.pmidChanged.length}; short citations changed: ${log.shortChanged}; titles changed: ${log.titleChanged}`);
console.log(`key findings rewritten: ${log.kfRewritten.length} (${log.kfRewritten.join(', ')})`);
console.log(`non-journal sources given a source type: ${Object.keys(NON_JOURNAL).length} (pmid cleared on ${log.nonJournal.length})`);
console.log(`removed: ${log.removed.join(', ') || 'none'}; added: ${log.added.join(', ') || 'none'}`);
console.log(`card citations synchronised: ${cardLog.synced}; removed from cards: ${cardLog.removed.join('; ') || 'none'}`);
console.log(`repointed: ${cardLog.repointed.join('; ') || 'none'}`);
console.log(`given an ID: ${cardLog.assigned.join('; ') || 'none'}`);
console.log(`entries cited by no card: ${seminal.filter(s => !s.cardCount).length}`);
if (process.argv.includes('--verbose')) console.log('\n' + log.pmidChanged.join('\n'));

if (WRITE) {
  writeJSON('_seminal_citations.json', seminal, semFile.fmt);
  cardOut.forEach(({ file, f }) => writeJSON(file, f.data, f.fmt));
  console.log('\nFiles written.');
} else console.log('\nDry run: nothing written. Pass --write to apply.');
