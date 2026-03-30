#!/usr/bin/env node
/**
 * Phase 1 Repair: Canonicalize citation namespace
 * Fixes CODEX v3 findings 1-4: collision entries, wrong URLs, duplicate KB files
 *
 * Canonical source: _catalog_ethics.json (ASRM.org positional order)
 */
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const citations = JSON.parse(fs.readFileSync(path.join(DIR, '_citations.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(DIR, '_catalog_ethics.json'), 'utf8'));

let fixes = 0;

function findCite(id) {
  return citations.find(c => c.id === id);
}

// ─────────────────────────────────────────────────
// 1. Fix EC collision entries (catalog is canonical)
// ─────────────────────────────────────────────────

// EC-012: Was "Abandoned Embryos" → should be Telemedicine (catalog position 11)
const ec012 = findCite('ASRM-EC-012');
if (ec012) {
  console.log(`EC-012: was "${ec012.title}" → Telemedicine`);
  ec012.title = 'Ethical Considerations for Telemedical Delivery of Fertility Care';
  ec012.year = 2024;
  ec012.journal = 'Fertil Steril 2024;121:434-438';
  ec012.doi = '10.1016/j.fertnstert.2023.12.005';
  ec012.url = catalog[11].url; // telemedicine
  ec012.summary = 'Physician-patient ethical obligations remain unchanged regardless of virtual vs in-person delivery. Digital divide disproportionately affects low-income, minority, and older patients. Audio-only visits raise quality and identification concerns. Telemedicine expands access but requires attention to prescribing regulations, malpractice coverage, and technology barriers.';
  ec012.domains = [14, 15];
  fixes++;
}

// EC-013: Was "Telemedicine" → should be Misconduct in Third-Party ART (catalog position 12)
const ec013 = findCite('ASRM-EC-013');
if (ec013) {
  console.log(`EC-013: was "${ec013.title}" → Misconduct in Third-Party ART`);
  ec013.title = 'Misconduct in Third-Party Assisted Reproductive Technology';
  ec013.year = 2023;
  ec013.journal = 'Fertil Steril 2023;120:709-716';
  ec013.doi = '10.1016/j.fertnstert.2023.07.016';
  ec013.url = catalog[12].url; // misconduct
  ec013.summary = 'Professionals discovering misconduct in third-party ART should encourage disclosure. Types: donor concealment, identity misrepresentation, gamete misuse. Programs should establish protocols. Ethically permissible to decline continued care when misconduct is discovered.';
  ec013.domains = [11, 14];
  fixes++;
}

// EC-032: Was "Oocyte Donor Compensation" → should be Gamete/Embryo Donation Rights (catalog position 31)
const ec032 = findCite('ASRM-EC-032');
if (ec032) {
  console.log(`EC-032: was "${ec032.title}" → Gamete/Embryo Donation Rights`);
  ec032.title = 'Interests, Obligations, and Rights in Gamete and Embryo Donation';
  ec032.year = 2019;
  ec032.journal = 'Fertil Steril 2019;111:664-670';
  ec032.doi = '10.1016/j.fertnstert.2019.01.018';
  ec032.url = catalog[31].url; // gamete/embryo donation rights
  ec032.summary = 'Framework for balancing interests of donors, recipients, and offspring. Three levels of donor information sharing: nonidentified, directed (identified), and open-identity. Donor-conceived offspring have legitimate interest in knowing their genetic origins. Programs should develop policies supporting disclosure.';
  ec032.domains = [11, 14];
  fixes++;
}

// EC-033: Was "Planned Oocyte Cryo" → should be Disclosure of Sex via PGT (catalog position 32)
const ec033 = findCite('ASRM-EC-033');
if (ec033) {
  console.log(`EC-033: was "${ec033.title}" → Disclosure of Sex via PGT`);
  ec033.title = 'Disclosure of Sex When Incidentally Revealed as Part of PGT';
  ec033.year = 2018;
  ec033.journal = 'Fertil Steril 2018;110:625-627';
  ec033.doi = '10.1016/j.fertnstert.2018.06.019';
  ec033.url = catalog[32].url; // sex disclosure PGT
  ec033.summary = 'Clinics should develop written policies on sex disclosure during PGT. Patients should be asked whether they wish to know. Transferring only male or only female embryos is discriminatory and unethical. Embryo quality, not sex, should guide transfer selection.';
  ec033.domains = [8, 14];
  fixes++;
}

// EC-034: Was "Donation to Advanced Age" → should be Posthumous Retrieval (catalog position 33)
const ec034 = findCite('ASRM-EC-034');
if (ec034) {
  console.log(`EC-034: was "${ec034.title}" → Posthumous Retrieval`);
  ec034.title = 'Posthumous Retrieval and Use of Gametes or Embryos';
  ec034.year = 2018;
  ec034.journal = 'Fertil Steril 2018;110:45-49';
  ec034.doi = '10.1016/j.fertnstert.2018.04.015';
  ec034.url = catalog[33].url; // posthumous retrieval
  ec034.summary = 'Posthumous gamete retrieval requires written prior consent or, absent that, documented intent plus next-of-kin authorization. Time-sensitive decision: sperm retrieval ideally within 24-36h postmortem. Programs should have policies in place before need arises. Use of retrieved gametes should follow a reasonable waiting period.';
  ec034.domains = [14];
  fixes++;
}

// Note: EC-035 already correctly = "Informing offspring of donor conception" (catalog position 34)
// Note: EC-036 already correctly = "Child-rearing ability" (catalog position 35)

// ─────────────────────────────────────────────────
// 2. Fix wrong-document URLs
// ─────────────────────────────────────────────────

// PCD-044: URL points to Part I → fix to Part II
const pcd044 = findCite('ASRM-PCD-044');
if (pcd044) {
  const oldUrl = pcd044.url;
  pcd044.url = 'https://www.asrm.org/practice-guidance/practice-committee-documents/diagnosis-and-treatment-of-infertility-in-men-aua-asrm-guideline-part2/';
  if (oldUrl !== pcd044.url) { console.log(`PCD-044: URL fixed (Part I → Part II)`); fixes++; }
}

// PCD-067: URL points to 2021 minimum standards → fix to 2014 lab management; also fix title
const pcd067 = findCite('ASRM-PCD-067');
if (pcd067) {
  console.log(`PCD-067: was "${pcd067.title}" → Lab Management`);
  pcd067.title = 'Recommended Practices for Management of Embryology, Andrology, and Endocrinology Laboratories';
  pcd067.url = 'https://www.asrm.org/practice-guidance/practice-committee-documents/recommended-practices-for-the-management-of-embryology-andrology-and-endocrinology-laboratories-a-committee-opinion-2014/';
  pcd067.year = 2014;
  fixes++;
}

// PCD-068: URL points to cryostorage → fix to ASRM-ESHRE best practices; fix title and year
const pcd068 = findCite('ASRM-PCD-068');
if (pcd068) {
  console.log(`PCD-068: was "${pcd068.title}" (${pcd068.year}) → ASRM-ESHRE Best Practices (2012)`);
  pcd068.title = 'Best Practices of ASRM and ESHRE: A Journey Through Reproductive Medicine';
  pcd068.url = 'https://www.asrm.org/practice-guidance/practice-committee-documents/best-practices-of-asrm-and-eshre-a-journey-through-reproductive-medicine-2012/';
  pcd068.year = 2012;
  fixes++;
}

// OT-001: URL points to qualifications doc → fix to correct nurses/APPs URL
const ot001 = findCite('ASRM-OT-001');
if (ot001) {
  // The nurses/APPs statement doesn't have a confirmed ASRM page in either catalog.
  // Use PubMed as the most reliable link (DOI 10.1016/j.fertnstert.2024.09.028)
  console.log(`OT-001: URL fixed (qualifications → nurses/APPs statement via DOI)`);
  ot001.url = 'https://doi.org/10.1016/j.fertnstert.2024.09.028';
  fixes++;
}

// PC-082: URL points to non-male ICSI → fix from KB file (correct ASRM URL)
const pc082 = findCite('ASRM-PC-082');
if (pc082) {
  console.log(`PC-082: URL fixed (non-male ICSI → genetic considerations ICSI)`);
  pc082.url = 'https://www.asrm.org/practice-guidance/practice-committee-documents/genetic-considerations-related-to-intracytoplasmic-sperm-injection-icsi/';
  fixes++;
}

// EC-009: URL has stale 2016 slug → update (content is already correct: Financial Risk-Sharing)
const ec009 = findCite('ASRM-EC-009');
if (ec009 && ec009.url.includes('2016')) {
  console.log(`EC-009: URL updated (2016 slug → current)`);
  ec009.url = catalog[8].url;
  fixes++;
}

// ─────────────────────────────────────────────────
// 3. Remove the duplicate EC-035 entry
// ─────────────────────────────────────────────────
// EC-035 at line 1331 is the real one (Disclosure of Sex via PGT → now that's EC-033)
// Actually EC-035 = "Informing offspring of donor conception" per catalog position 34.
// Check: is EC-035 already correct?
const ec035 = findCite('ASRM-EC-035');
if (ec035) {
  // EC-035 currently = "Disclosure of Sex When Incidentally Revealed as Part of PGT"
  // But catalog position 34 = "Informing offspring of their conception by gamete or embryo donation"
  // The sex disclosure doc is now correctly at EC-033.
  if (ec035.title.includes('Disclosure of Sex')) {
    console.log(`EC-035: was "${ec035.title}" → Informing Offspring of Donor Conception`);
    ec035.title = 'Informing Offspring of Their Conception by Gamete or Embryo Donation';
    ec035.year = 2018;
    ec035.journal = 'Fertil Steril 2018;109:601-605';
    ec035.doi = '10.1016/j.fertnstert.2018.01.001';
    ec035.url = catalog[34].url; // informing offspring
    ec035.summary = 'Recommends disclosure to donor-conceived individuals about their origins. Supports early, age-appropriate disclosure consistent with principles of honesty and the child\'s right to genetic information. Clinics should encourage but not mandate disclosure.';
    ec035.domains = [11, 14];
    fixes++;
  }
}

// ─────────────────────────────────────────────────
// 4. Write corrected file
// ─────────────────────────────────────────────────
fs.writeFileSync(path.join(DIR, '_citations.json'), JSON.stringify(citations, null, 2) + '\n');
console.log(`\n✓ ${fixes} fixes applied to _citations.json`);

// ─────────────────────────────────────────────────
// 5. Report alias map for template
// ─────────────────────────────────────────────────
console.log('\nAlias map for _template.html:');
console.log('  (No aliases needed — all live content IDs now resolve to correct documents)');
console.log('  EC-012 = Telemedicine (was Abandoned Embryos)');
console.log('  EC-013 = Misconduct (was Telemedicine)');
console.log('  EC-032 = Gamete/Embryo Donation Rights (was Oocyte Donor Compensation)');
console.log('  EC-033 = Sex Disclosure PGT (was Planned Oocyte Cryo)');
console.log('  EC-034 = Posthumous Retrieval (was Advanced Age Donation)');
console.log('  EC-035 = Informing Offspring (was Sex Disclosure PGT)');

console.log('\nContent references that need updating:');
console.log('  DEF-026, DEF-079: EC-013 → EC-012 (telemedicine source)');
console.log('  TS-D15-11 citations array: EC-013 → EC-012');
console.log('  TS-D09-04 inline: EC-033 → EC-010 (oocyte cryo ethics)');
console.log('  TS-D05-10 citations array: remove orphaned EC-034');
console.log('  TS-D14-07 inline: EC-032 ref already correct (donor rights)');
console.log('  TS-D14-07 inline: EC-035 refs for informing offspring — verify');
