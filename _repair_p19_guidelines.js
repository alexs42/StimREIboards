#!/usr/bin/env node
/**
 * Phase 19.2 repair: guideline citations (_citations.json) and every reference to them in the content.
 *
 * Why: the 2026-12-19 audit found that 17 ASRM links led to "Page not found", that several entries
 * carried a year or DOI from a different edition, that seven documents were listed twice, and that some
 * cards, topics and definitions cited an ID that opens a different document from the one they describe.
 *
 * Every bibliographic value written here was checked on 2026-12-20 against Crossref, PubMed and the
 * asrm.org sitemap; the state before the repair is recorded in VERIFICATION/p19_guideline_metadata.json.
 *
 * What it does (dry run by default; pass --write to apply; safe to run twice):
 *   1. Table: corrects years, journal references, DOIs and URLs; adds PubMed IDs; removes five duplicate
 *      entries; re-identifies ASRM-EC-030 as the 2020 embryo-research statement (which is how most of the
 *      content uses it); adds ASRM-EC-040 (2026 fertility-preservation ethics opinion); records a
 *      "supersededBy" note where ASRM has since published a newer edition of the cited document.
 *   2. Content: repoints references that named the wrong document, in citations, sources and text.
 *   3. Cards: makes each guideline citation label agree with the document its ID opens.
 *   4. Topics and tutorials: removes nine listed sources that are about a different subject, and adds
 *      ASRM-EC-040 where the text cites it.
 *   5. Definitions: stores a source that names two documents ("ASRM-PCD-012/046") as a list of two IDs.
 *
 * Usage: node _repair_p19_guidelines.js [--write] [--verbose]
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const WRITE = process.argv.includes('--write');
const VERBOSE = process.argv.includes('--verbose');
const META = JSON.parse(fs.readFileSync(path.join(DIR, 'VERIFICATION', 'p19_guideline_metadata.json'), 'utf8')).entries;

const ASRM = 'https://www.asrm.org/practice-guidance/';
const doiUrl = d => 'https://doi.org/' + d;

// ─── 1. Table corrections ─────────────────────────────────────────────────────────────────
// Each value was read from the PubMed/Crossref record of the edition that the entry (and the local
// knowledge-base note for it) describes.
const PATCH = {
  'ASRM-PCD-002': { title: 'The Reproductive Endocrinology and Infertility Subspecialist: Definition, Training, and Scope of Practice in the United States', year: 2025, journal: 'Fertil Steril 2025;124:1201-1209', doi: '10.1016/j.fertnstert.2025.09.028', pmid: '42844816' },
  'ASRM-PCD-016': { journal: 'Fertil Steril 2024;121:230-245', url: ASRM + 'practice-committee-documents/prevention-of-moderate-and-severe-ovarian-hyperstimulation-syndrome-a-guideline-2023/' },
  'ASRM-PCD-020': { title: 'Recommendations from the 2023 International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome', journal: 'Fertil Steril 2023;120:767-793', doi: '10.1016/j.fertnstert.2023.07.025', pmid: '37589624',
    url: ASRM + 'practice-committee-documents/recommendations-from-the-2023-international-evidence-based-guideline-for-the-assessment-and-management-of-polyendocrine-metabolic-ovarian-syndrome-2023/',
    note: 'asrm.org now lists this guideline under the name "polyendocrine metabolic ovarian syndrome"; the published 2023 title is kept here.' },
  'ASRM-PCD-030': { journal: 'Fertil Steril 2021;116:1238-1252', doi: '10.1016/j.fertnstert.2021.09.025', pmid: '34756327' },
  'ASRM-PCD-031': { journal: 'Fertil Steril 2021;116:1255-1265', pmid: '34607703', url: doiUrl('10.1016/j.fertnstert.2021.08.038'),
    supersededBy: { title: 'Fertility evaluation of infertile women: a committee opinion (2026)', citation: 'Fertil Steril 2026;126:1027-1036', url: ASRM + 'practice-committee-documents/fertility-evaluation-of-infertile-women-a-committee-opinion-2026/' } },
  'ASRM-PCD-033': { journal: 'Fertil Steril 2021;116:651-654', doi: '10.1016/j.fertnstert.2021.06.050', pmid: '34330423' },
  'ASRM-PCD-035': { url: ASRM + 'practice-committee-documents/diagnosis-and-treatment-of-luteal-phase-deciency-a-committee-opinion/' },
  'ASRM-PCD-036': { journal: 'Fertil Steril 2021;115:1411-1415', doi: '10.1016/j.fertnstert.2021.02.016', pmid: '33838872' },
  'ASRM-PCD-037': { journal: 'Fertil Steril 2021;115:1156-1158', doi: '10.1016/j.fertnstert.2021.01.046', pmid: '33823992' },
  'ASRM-PCD-038': { journal: 'Fertil Steril 2021;115:1151-1155', doi: '10.1016/j.fertnstert.2021.01.048', pmid: '33622564' },
  'ASRM-PCD-039': { journal: 'Fertil Steril 2021;115:1143-1150', doi: '10.1016/j.fertnstert.2021.01.051', pmid: '33642065' },
  'ASRM-PCD-040': { journal: 'Fertil Steril 2021;115:870-873', doi: '10.1016/j.fertnstert.2021.01.009', pmid: '33832742', url: doiUrl('10.1016/j.fertnstert.2021.01.009'),
    supersededBy: { title: 'Development of an emergency plan for in vitro fertilization programs: a committee opinion (2026)', citation: 'Fertil Steril 2026', url: ASRM + 'practice-committee-documents/development-of-an-emergency-plan-for-in-vitro-fertilization-programs-a-committee-opinion/' } },
  'ASRM-PCD-041': { journal: 'Fertil Steril 2021;115:578-582', doi: '10.1016/j.fertnstert.2020.12.036', pmid: '33568271' },
  'ASRM-PCD-042': { title: 'A Review of Best Practices of Rapid-Cooling Vitrification for Oocytes and Embryos', journal: 'Fertil Steril 2021;115:305-310', doi: '10.1016/j.fertnstert.2020.11.017', pmid: '33358335' },
  'ASRM-PCD-043': { journal: 'Fertil Steril 2021;115:298-304', doi: '10.1016/j.fertnstert.2020.11.018', pmid: '33358333' },
  'ASRM-PCD-047': { journal: 'Fertil Steril 2020;114:486-491', doi: '10.1016/j.fertnstert.2020.06.019', pmid: '32778330' },
  'ASRM-PCD-048': { url: doiUrl('10.1016/j.fertnstert.2020.05.032'),
    supersededBy: { title: 'Intracytoplasmic sperm injection for nonmale factor indications: a committee opinion (2026)', citation: 'Fertil Steril 2026', url: ASRM + 'practice-committee-documents/intracytoplasmic-sperm-injection-for-nonmale-factor-indications-a-committee-opinion-2026/' } },
  'ASRM-PCD-049': { journal: 'Fertil Steril 2020;113:1150-1153', doi: '10.1016/j.fertnstert.2020.03.030', pmid: '32482251' },
  'ASRM-PCD-052': { journal: 'Fertil Steril 2019;112:1034-1042', doi: '10.1016/j.fertnstert.2019.07.1349', pmid: '31606136' },
  'ASRM-PCD-053': { journal: 'Fertil Steril 2019;112:458-463', doi: '10.1016/j.fertnstert.2019.06.027', pmid: '31446904' },
  'ASRM-PCD-055': { journal: 'Fertil Steril 2019;111:32-42', doi: '10.1016/j.fertnstert.2018.12.003', pmid: '30611411' },
  'ASRM-PCD-058': { year: 2018 },
  'ASRM-PCD-059': { year: 2018 },
  'ASRM-PCD-060': { journal: 'Fertil Steril 2017;108:393-406', doi: '10.1016/j.fertnstert.2017.06.005', pmid: '28760517', url: doiUrl('10.1016/j.fertnstert.2017.06.005'),
    supersededBy: { title: 'The International Glossary on Infertility and Fertility Care, 2025', citation: 'Fertil Steril 2026;126:127-149', url: ASRM + 'practice-committee-documents/the-international-glossary-on-infertility-and-fertility-care-2025/' } },
  'ASRM-PCD-063': { year: 2017 },
  'ASRM-PCD-065': { journal: 'Fertil Steril 2016;105:e5-8', doi: '10.1016/j.fertnstert.2015.12.042', pmid: '26746136' },
  'ASRM-PCD-066': { journal: 'Fertil Steril 2014;102:952-959', doi: '10.1016/j.fertnstert.2014.08.002', pmid: '25225072', url: doiUrl('10.1016/j.fertnstert.2014.08.002') },
  'ASRM-PCD-067': { journal: 'Fertil Steril 2014;102:960-963', doi: '10.1016/j.fertnstert.2014.06.036', pmid: '25064400', url: doiUrl('10.1016/j.fertnstert.2014.06.036'),
    supersededBy: { title: 'Comprehensive guidance for human embryology, andrology, and endocrinology laboratories: management and operations: a committee opinion (2022)', citation: 'Fertil Steril 2022;117:1183-1202', url: ASRM + 'practice-committee-documents/comprehensive-guidance-for-human-embryology-andrology-and-endocrinology-laboratories-management-and-operations-a-committee-opinion-2022/' } },
  'ASRM-PCD-068': { journal: 'Fertil Steril 2012;98:1380-1394', doi: '10.1016/j.fertnstert.2012.07.1164', pmid: '23102857', url: doiUrl('10.1016/j.fertnstert.2012.07.1164') },
  'ASRM-PCD-069': { url: doiUrl('10.1016/j.fertnstert.2012.06.048'),
    supersededBy: { title: 'Recurrent pregnancy loss: a committee opinion (2026)', citation: 'Fertil Steril 2026;125:1023-1041', url: ASRM + 'practice-committee-documents/recurrent-pregnancy-loss-a-committee-opinion-2026/' } },
  'ASRM-PCD-070': { year: 2012, url: doiUrl('10.1016/j.fertnstert.2012.05.031') },
  'ASRM-PCD-071': { journal: 'Fertil Steril 2012;98:313-314', doi: '10.1016/j.fertnstert.2012.05.051', pmid: '22784968', url: doiUrl('10.1016/j.fertnstert.2012.05.051') },
  'ASRM-PCD-072': { journal: 'Fertil Steril 2012;97:843-851', doi: '10.1016/j.fertnstert.2012.01.128', pmid: '22341880', url: doiUrl('10.1016/j.fertnstert.2012.01.128') },
  'ASRM-PCD-073': { journal: 'Fertil Steril 2012;97:28-38', doi: '10.1016/j.fertnstert.2011.09.024', pmid: '22153789', url: doiUrl('10.1016/j.fertnstert.2011.09.024') },
  'ASRM-PC-052': { year: 2015, journal: 'Fertil Steril 2015;103:e18-25', doi: '10.1016/j.fertnstert.2014.12.103', pmid: '25597249', domains: [6] },
  'ASRM-PC-082': { title: 'Genetic Considerations Related to Intracytoplasmic Sperm Injection (ICSI)', year: 2008, journal: 'Fertil Steril 2008;90(5 Suppl):S182-184', doi: '10.1016/j.fertnstert.2008.08.048', pmid: '19007624', url: doiUrl('10.1016/j.fertnstert.2008.08.048') },
  'ASRM-EC-007': { journal: 'Fertil Steril 2024;122:1002-1007', pmid: '39425708', url: doiUrl('10.1016/j.fertnstert.2024.09.034') },
  'ASRM-EC-023': { year: 2018, journal: 'Fertil Steril 2018;110:45-49', pmid: '29908779', url: doiUrl('10.1016/j.fertnstert.2018.04.002'),
    supersededBy: { title: 'Posthumous reproduction: an Ethics Committee opinion (2026)', citation: 'Fertil Steril 2026;126:1037-1042', url: ASRM + 'ethics-opinions/posthumous-reproduction-an-ethics-committee-opinion-2026/' } },
  'ASRM-EC-024': { year: 2017, journal: 'Fertil Steril 2017;108:944-947', pmid: '29202968' },
  'ASRM-EC-025': { doi: '10.1016/j.fertnstert.2021.03.046', pmid: '33926716' },
  'ASRM-EC-027': { doi: '10.1016/j.fertnstert.2021.02.020', pmid: '34148589' },
  'ASRM-EC-028': { doi: '10.1016/j.fertnstert.2021.01.024', pmid: '33832741' },
  'ASRM-EC-029': { doi: '10.1016/j.fertnstert.2021.01.049', pmid: '33632473' },
  'ASRM-EC-030': { title: 'Ethics in Embryo Research: A Position Statement by the ASRM Ethics in Embryo Research Task Force and the ASRM Ethics Committee', year: 2020, journal: 'Fertil Steril 2020;113:270-294',
    doi: '10.1016/j.fertnstert.2019.10.012', pmid: '32106974', domains: [14],
    url: ASRM + 'ethics-opinions/ethics-in-embryo-research-a-position-statement-by-the-asrm-ethics-in-embryo-research-task-force-and-the-asrm-ethics-committee-2020/',
    summary: 'Position statement holding that embryo research is ethically acceptable, with appropriate safeguards, as a means of obtaining knowledge that may benefit human health, offspring well-being or reproduction. It adopts the "embryo as potential" model, in which the preimplantation embryo has a status between person and property, and addresses the 14-day rule, germline gene editing, oversight, consent (broad consent for non-reproductive research, contemporaneous consent for reproductive research) and compensation.' },
  'ASRM-EC-031': { doi: '10.1016/j.fertnstert.2019.01.033', pmid: '30871767',
    supersededBy: { title: 'Fertility treatment when the prognosis is very poor or futile: an Ethics Committee opinion (2024)', citation: 'Fertil Steril 2024;122:1002-1007', url: doiUrl('10.1016/j.fertnstert.2024.09.034') } },
  'ASRM-EC-035': { journal: 'Fertil Steril 2018;109:601-605', pmid: '29605404' },
  'ASRM-EC-038': { supersededBy: { title: 'Fertility preservation and reproduction in patients facing gonadotoxic therapies or gonadectomy: an Ethics Committee opinion (2026)', citation: 'Fertil Steril 2026;125:260-266', url: doiUrl('10.1016/j.fertnstert.2025.12.002') } },
  'ASRM-EC-052': { title: 'Using Family Members as Gamete Donors or Surrogates', year: 2012, journal: 'Fertil Steril 2012;98:797-803' },
  'ESHRE-GL-001': { journal: 'Hum Reprod 2026 (article deag018; guideline dated 2025)' },
};
const REMOVE = { 'ASRM-OT-002': 'ASRM-PCD-023', 'ASRM-OT-004': 'ASRM-PCD-057', 'ASRM-EC-015': 'ASRM-EC-013', 'ASRM-EC-034': 'ASRM-EC-023', 'ASRM-EC-036': 'ASRM-EC-024' };
const ADD = [{
  id: 'ASRM-EC-040', title: 'Fertility Preservation and Reproduction in Patients Facing Gonadotoxic Therapies or Gonadectomy', year: 2026, category: 'Ethics Committee',
  journal: 'Fertil Steril 2026;125:260-266', doi: '10.1016/j.fertnstert.2025.12.002', pmid: '41500852',
  url: ASRM + 'ethics-opinions/fertility-preservation-and-reproduction-in-patients-facing-gonadotoxic-therapies-or-gonadectomy-an-ethics-committee-opinion-2026/',
  summary: 'Ethics Committee opinion, replacing the 2018 version, stating that patients facing treatment that may damage the gonads should be informed of fertility preservation options before treatment begins. It addresses patient and offspring welfare, minors (gamete or tissue storage only, with the minor\'s assent), written disposition instructions including posthumous use, and the distinction between established and experimental procedures.',
  domains: [9, 14],
}];
const FIELD_ORDER = ['id', 'title', 'year', 'category', 'journal', 'doi', 'pmid', 'url', 'summary', 'domains', 'note', 'supersededBy'];

// ─── 2. Content references ────────────────────────────────────────────────────────────────
// from -> to; "assets" limits the change to the listed cards, topics, tutorials, numbers or definitions.
const MIGRATE = [
  { from: 'ASRM-OT-002', to: 'ASRM-PCD-023' }, { from: 'ASRM-OT-004', to: 'ASRM-PCD-057' }, { from: 'ASRM-EC-015', to: 'ASRM-EC-013' },
  { from: 'ASRM-EC-034', to: 'ASRM-EC-023' }, { from: 'ASRM-EC-036', to: 'ASRM-EC-024' },
  // informing offspring of donor conception is ASRM-EC-035; ASRM-EC-030 is the embryo-research statement
  { from: 'ASRM-EC-030', to: 'ASRM-EC-035', assets: ['D11-032', 'D11-021', 'TS-D11-04', 'TS-D11-08', 'TS-D11-10'] },
  // "incidental finding" comes from the opinion on disclosure of sex revealed by PGT
  { from: 'ASRM-EC-035', to: 'ASRM-EC-033', assets: ['DEF-047'] },
  // PGT-M for adult-onset conditions is ASRM-EC-039; ASRM-EC-007 is the futility opinion
  { from: 'ASRM-EC-007', to: 'ASRM-EC-039', assets: ['TS-D08-02', 'TS-D08-05'] },
  // advancing maternal and paternal age is ASRM-EC-004; ASRM-EC-005 is transfer of embryos with monogenic conditions
  { from: 'ASRM-EC-005', to: 'ASRM-EC-004', assets: ['DEF-001', 'DEF-002', 'DEF-023', 'D11-029'] },
  // planned oocyte cryopreservation is ASRM-EC-010; ASRM-EC-033 is disclosure of sex
  { from: 'ASRM-EC-033', to: 'ASRM-EC-010', assets: ['D09-008', 'D09-023', 'D09-038', 'TS-D09-04', 'TT-D09-02'] },
  // the 2026 fertility-preservation ethics opinion is ASRM-EC-040; ASRM-EC-002 is in vitro gametogenesis
  { from: 'ASRM-EC-002', to: 'ASRM-EC-040', assets: ['TS-D09-01', 'TS-D09-06'] },
  { from: 'ASRM-PCD-052', to: 'ASRM-PC-052', assets: ['TS-D06-06'] },          // male evaluation, not hereditary cancers
  { from: 'ASRM-PCD-017', to: 'ASRM-PCD-070', assets: ['D04-033', 'D04-034', 'D04-037', 'D04-038'] },   // endometriosis and infertility
  { from: 'ASRM-PCD-015', to: 'ASRM-PCD-004', assets: ['D05-037'] },           // POI guideline, not tobacco
  { from: 'ASRM-EC-031', to: 'ASRM-EC-007', assets: ['D15-025'] },             // the card names the 2024 edition
  { from: 'ASRM-EC-018', to: 'ASRM-EC-020', assets: ['TS-D11-07'] },
];
// Citations taken off a card because no document in the table supports that card's point.
const CARD_DROP = [
  { card: 'D02-063', id: 'ASRM-PCD-007' },   // "ASRM IVF Guideline": the ID is the fertility-drugs-and-cancer guideline
  { card: 'D08-046', id: 'ASRM-PCD-032' }, { card: 'D08-047', id: 'ASRM-PCD-032' }, { card: 'D08-048', id: 'ASRM-PCD-032' }, { card: 'D08-049', id: 'ASRM-PCD-032' },   // obesity opinion labelled as a PGT opinion; the cards already cite ASRM-PCD-008
];
// Sources listed under a topic or tutorial that are about a different subject (they came from an automatic
// backfill by domain). Each asset keeps at least one source that does address it.
const SOURCE_DROP = [
  ['TS-D12-12', 'ASRM-PCD-016'], ['TS-D12-14', 'ASRM-PCD-016'], ['TS-D12-14', 'ASRM-PCD-049'], ['TS-D04-08', 'ASRM-PCD-007'], ['TS-D04-13', 'ASRM-PCD-053'],
  ['TS-D07-13', 'ASRM-EC-016'], ['TS-D08-12', 'ASRM-EC-033'], ['TT-D05-04', 'ASRM-PCD-015'], ['TT-D12-01', 'ASRM-PCD-049'],
];
// Sources named in an asset's text that were missing from its source list.
const SOURCE_ADD = [['TS-D09-01', 'ASRM-EC-040'], ['TS-D09-06', 'ASRM-EC-040']];
// Exact text corrections that follow from the changes above (asset, text to find, replacement).
const TEXT = [
  ['D11-032', '(EC-035, 2019)', '(EC-035, 2018)'],
  ['D09-038', '(EC-010, 2018)', '(EC-010)'],
  ['TS-D14-12', 'PGT-M for adult-onset conditions (ASRM-EC-007, Fertil Steril 2024;122:607-611)', 'PGT-M for adult-onset conditions (ASRM-EC-039, Fertil Steril 2024;122:607-611)'],
  ['TS-D14-12', 'should NOT be offered outside of research protocols (ASRM-EC-007, 2024)', 'should NOT be offered outside of research protocols (ASRM-EC-003, 2026)'],
  ['TS-D14-04', 'ASRM-EC-023, Fertil Steril 2021', 'ASRM-EC-023, Fertil Steril 2018'],
  ['TS-D14-11', 'ASRM-EC-024, Fertil Steril 2021', 'ASRM-EC-024, Fertil Steril 2017'],
  ['TS-D11-07', 'EC-020/EC-020', 'EC-020'],
];

// ─── helpers ──────────────────────────────────────────────────────────────────────────────
function readJSON(file) {
  const text = fs.readFileSync(path.join(DIR, file), 'utf8');
  const data = JSON.parse(text);
  const fmt = text === JSON.stringify(data, null, 2) + '\n' ? 'nl' : text === JSON.stringify(data, null, 2) ? 'plain' : 'custom';
  return { data, fmt, text };
}
// _definitions.json keeps one definition per line; every other data file is plain two-space JSON.
function serialise(data, fmt) {
  if (fmt === 'custom') return '[\n' + data.map(d => '  ' + JSON.stringify(d)).join(',\n') + '\n]\n';
  return JSON.stringify(data, null, 2) + (fmt === 'nl' ? '\n' : '');
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Replaces an ID in running text, in its full form (ASRM-EC-030) and its short form (EC-030).
function replaceIdInText(text, from, to) {
  let out = text.split(from).join(to);
  const sf = from.replace(/^ASRM-/, ''), st = to.replace(/^ASRM-/, '');
  if (sf !== from) out = out.replace(new RegExp('(^|[^A-Za-z0-9-])' + esc(sf) + '(?![0-9a-z])', 'g'), (m, pre) => pre + st);
  return out;
}

// ─── table ────────────────────────────────────────────────────────────────────────────────
const citFile = readJSON('_citations.json');
const tableLog = { patched: [], removed: [], added: [], pmidAdded: 0, journalCompleted: 0, extractFileDropped: 0 };
const JOURNAL_ABBR = { 'Fertility and Sterility': 'Fertil Steril', 'Human Reproduction': 'Hum Reprod', 'Human Reproduction Open': 'Hum Reprod Open', 'Human Reproduction Update': 'Hum Reprod Update' };
let table = citFile.data.filter(c => { if (REMOVE[c.id]) { tableLog.removed.push(c.id); return false; } return true; });
ADD.forEach(a => { if (!table.some(c => c.id === a.id)) { table.push(JSON.parse(JSON.stringify(a))); tableLog.added.push(a.id); } });
table = table.map(c => {
  const before = JSON.stringify(c);
  const o = Object.assign({}, c);
  if ('extractFile' in o) { delete o.extractFile; tableLog.extractFileDropped++; }
  const m = META[o.id] || {};
  // A PubMed ID for the stored DOI, and a complete journal reference where only "Journal Year" was stored.
  if (m.pmid && !o.pmid && !(PATCH[o.id] && PATCH[o.id].doi)) { o.pmid = m.pmid; tableLog.pmidAdded++; }
  const cr = m.crossref;
  if (cr && cr.volume && cr.page && JOURNAL_ABBR[cr.journal] && !/;/.test(o.journal || '') && !(PATCH[o.id] && (PATCH[o.id].journal || PATCH[o.id].doi || PATCH[o.id].year))
      && (cr.printYear === o.year || cr.issuedYear === o.year)) {
    o.journal = `${JOURNAL_ABBR[cr.journal]} ${o.year};${cr.volume}:${cr.page}`; tableLog.journalCompleted++;
  }
  if (PATCH[o.id]) Object.assign(o, PATCH[o.id]);
  // After a year correction, complete the journal reference from the Crossref record of the stored DOI.
  if (PATCH[o.id] && PATCH[o.id].year && !PATCH[o.id].journal && cr && cr.volume && cr.page && (cr.printYear === o.year || cr.issuedYear === o.year))
    o.journal = `${JOURNAL_ABBR[cr.journal] || cr.journal} ${o.year};${cr.volume}:${cr.page}`;
  const ordered = {};
  FIELD_ORDER.forEach(k => { if (o[k] !== undefined && o[k] !== '') ordered[k] = o[k]; else if (k === 'doi' && o.doi === '') { /* drop empty DOI */ } });
  Object.keys(o).forEach(k => { if (!(k in ordered) && o[k] !== '' && FIELD_ORDER.indexOf(k) < 0) ordered[k] = o[k]; });
  if (JSON.stringify(ordered) !== before && PATCH[o.id]) tableLog.patched.push(o.id);
  return ordered;
});
const byId = new Map(table.map(c => [c.id, c]));
// Two entries must not share a DOI.
const seenDoi = new Map();
table.forEach(c => { if (!c.doi) return; if (seenDoi.has(c.doi)) throw new Error(`${c.id} and ${seenDoi.get(c.doi)} share DOI ${c.doi}`); seenDoi.set(c.doi, c.id); });

// ─── content ──────────────────────────────────────────────────────────────────────────────
const contentFiles = fs.readdirSync(DIR).filter(f => /^_(cards_(upgraded|new)_[A-E]|ts_D.*_all|tut_D.*|key_numbers|definitions)\.json$/.test(f)).sort();
const log = { migrated: {}, dropped: [], text: [], labels: [], dedup: 0, textMissing: [], sources: [], sourceDrop: [], sourceAdd: [] };
const count = (k) => { log.migrated[k] = (log.migrated[k] || 0) + 1; };

function migrateValue(v, rules, assetId) {
  if (typeof v === 'string') { let s = v; rules.forEach(r => { const n = replaceIdInText(s, r.from, r.to); if (n !== s) { count(`${r.from} -> ${r.to}`); s = n; } }); return s; }
  if (Array.isArray(v)) return v.map(x => migrateValue(x, rules, assetId));
  if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = migrateValue(v[k], rules, assetId); return o; }
  return v;
}
function dedupCitations(arr) {
  if (!Array.isArray(arr)) return arr;
  const seen = new Set(); const out = [];
  arr.forEach(x => { const id = typeof x === 'string' ? x : (x && x.id); if (id && seen.has(id)) { log.dedup++; return; } if (id) seen.add(id); out.push(x); });
  return out;
}
const STOP = new Set('a an the of and in for to on with by from asrm eshre committee opinion guideline guidelines practice ethics document statement position update updated evidence based recommendations'.split(' '));
// Abbreviations used in card labels, expanded before a label is compared with a document title.
const ABBR = { cos: 'ovarian stimulation', mac: 'mullerian anomalies classification', poi: 'premature ovarian insufficiency', ohss: 'ovarian hyperstimulation syndrome', rpl: 'recurrent pregnancy loss',
  vte: 'venous thromboembolism', icsi: 'intracytoplasmic sperm injection', pgt: 'preimplantation genetic testing', rei: 'reproductive endocrinology infertility', ivm: 'in vitro maturation', lpd: 'luteal phase deficiency' };
const toks = s => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).map(w => ABBR[w] || w).join(' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w) && !/^(19|20)\d\d$/.test(w)).map(w => w.replace(/(ies|s)$/, '')));
function resembles(label, c) {
  const A = toks(label), B = toks(c.title + ' ' + (c.summary || '').slice(0, 200)); if (!A.size) return false;
  let hit = 0; A.forEach(w => { if ([...B].some(x => x === w || (w.length > 4 && x.startsWith(w.slice(0, 5))))) hit++; });
  return hit / A.size >= 0.34;
}
const shortTitle = c => c.title.replace(/\s*\((?:19|20)\d\d[^)]*\)\s*$/, '').replace(/:\s*an?\s+(Ethics\s+)?Committee\s+Opinion\s*$/i, '').replace(/:\s*A\s+Guideline\s*$/i, '');
function syncLabel(card, ci) {
  const c = byId.get(ci.id); if (!c) return;
  const old = String(ci.short || '');
  let label = old;
  if (!old.trim() || old.trim() === ci.id || !resembles(old, c)) label = `${shortTitle(c)} (${c.year})`;
  else { const y = old.match(/\b(19|20)\d{2}\b/); if (y && +y[0] !== c.year) label = old.replace(y[0], String(c.year)); }
  if (label !== old) { log.labels.push(`${card.id} ${ci.id}: "${old}" -> "${label}"`); ci.short = label; }
}

const outFiles = [];
contentFiles.forEach(file => {
  const f = readJSON(file); const beforeText = serialise(f.data, f.fmt);
  if (beforeText !== f.text) throw new Error(`${file}: formatting is not reproducible; refusing to rewrite it`);
  f.data = f.data.map(asset => {
    const rules = MIGRATE.filter(r => !r.assets || r.assets.includes(asset.id));
    let a = rules.length ? migrateValue(asset, rules, asset.id) : asset;
    TEXT.filter(t => t[0] === a.id).forEach(([, find, repl]) => {
      const s = JSON.stringify(a); const fj = JSON.stringify(find).slice(1, -1), rj = JSON.stringify(repl).slice(1, -1);
      if (s.includes(fj)) { a = JSON.parse(s.split(fj).join(rj)); log.text.push(`${a.id}: "${find}"`); }
      else if (!s.includes(rj)) log.textMissing.push(`${a.id}: "${find}"`);
    });
    if (a.back && Array.isArray(a.back.citations)) {       // cards
      a.back.citations = dedupCitations(a.back.citations.filter(ci => {
        if (CARD_DROP.some(d => d.card === a.id && d.id === ci.id)) { log.dropped.push(`${a.id}: ${ci.id}`); return false; } return true; }));
      a.back.citations.forEach(ci => { if (ci.id && !/^SEM-/.test(ci.id)) syncLabel(a, ci); });
    }
    if (Array.isArray(a.citations)) {                       // topics and tutorials
      a.citations = a.citations.filter(x => { if (SOURCE_DROP.some(d => d[0] === a.id && d[1] === x)) { log.sourceDrop.push(a.id + ': ' + x); return false; } return true; });
      SOURCE_ADD.filter(d => d[0] === a.id && !a.citations.includes(d[1])).forEach(d => { a.citations.push(d[1]); log.sourceAdd.push(a.id + ': ' + d[1]); });
      a.citations = dedupCitations(a.citations);
    }
    // A source written as "ASRM-PCD-012/046" names two documents; store it as a list of two IDs.
    if (typeof a.source === 'string') { const m = a.source.match(/^(ASRM-[A-Z]+-)(\d{3})\/(\d{3})$/); if (m) { a.source = [m[1] + m[2], m[1] + m[3]]; log.sources.push(a.id); } }
    return a;
  });
  outFiles.push({ file, f, changed: serialise(f.data, f.fmt) !== beforeText });
});

// ─── report ───────────────────────────────────────────────────────────────────────────────
console.log(`\n=== Phase 19.2 guideline citation repair (${WRITE ? 'WRITE' : 'dry run'}) ===`);
console.log(`table: ${citFile.data.length} -> ${table.length} entries; removed ${tableLog.removed.join(', ') || 'none'}; added ${tableLog.added.join(', ') || 'none'}`);
console.log(`entries corrected from the patch list: ${tableLog.patched.length}; PubMed IDs added from the stored DOI: ${tableLog.pmidAdded}; journal references completed: ${tableLog.journalCompleted}; extractFile fields dropped: ${tableLog.extractFileDropped}`);
console.log(`superseded editions flagged: ${table.filter(c => c.supersededBy).map(c => c.id).join(', ')}`);
console.log('references repointed:'); Object.entries(log.migrated).forEach(([k, n]) => console.log(`  ${k}: ${n}`));
console.log(`card citations removed: ${log.dropped.join('; ') || 'none'}`);
console.log(`text corrections: ${log.text.length}; duplicate citations merged: ${log.dedup}; card labels changed: ${log.labels.length}; compound sources split: ${log.sources.join(', ') || 'none'}`);
console.log(`unrelated sources removed from topics and tutorials: ${log.sourceDrop.join('; ') || 'none'}; sources added: ${log.sourceAdd.join('; ') || 'none'}`);
if (log.textMissing.length) console.log('TEXT NOT FOUND: ' + log.textMissing.join(' | '));
console.log(`content files that change: ${outFiles.filter(o => o.changed).map(o => o.file).join(', ') || 'none'}`);
if (VERBOSE) { console.log('\n' + log.labels.join('\n')); console.log('\n' + log.text.join('\n')); }

if (WRITE) {
  fs.writeFileSync(path.join(DIR, '_citations.json'), serialise(table, citFile.fmt));
  outFiles.filter(o => o.changed).forEach(o => fs.writeFileSync(path.join(DIR, o.file), serialise(o.f.data, o.f.fmt)));
  console.log('\nFiles written.');
} else console.log('\nDry run: nothing written. Pass --write to apply.');
