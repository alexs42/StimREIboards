# SEM KB Quality Audit -- Batch 2 (SEM-100 through SEM-211)

**Auditor:** Claude Opus 4.6 (automated)
**Date:** 2026-04-01
**Scope:** 122 files covering SEM-100 to SEM-211 in `/knowledgebase/`
**Cross-reference:** `_seminal_citations.json` (211 entries)

---

## Executive Summary

| Metric | Value |
|--------|-------|
| Total files audited | 122 |
| Unique SEM-IDs covered (100-211) | 112 |
| Duplicate file pairs | 10 (20 extra files) |
| SEM-IDs missing files (1-211) | **0** -- full coverage confirmed |
| PMID mismatch disclosures | 13 files |
| High-VERIFY files (>=10 tags) | 5 |
| Coverage labels applied | 100% |
| Non-journal ref-only files | 18 (all correctly abbreviated) |
| Template schemas detected | 7 distinct schemas |
| Board trap content present | 68/122 (56%) |
| Guideline cross-references | 67/122 (55%) |

**Overall assessment:** All 211 SEM-IDs from 1-211 have at least one corresponding file. The files are structurally sound and honestly self-annotated -- every known PMID mismatch is transparently flagged with [VERIFY] tags. The primary issues are (1) 10 duplicate file pairs from overlapping extraction runs, (2) 7 distinct template schemas from different agent batches, (3) a handful of PMID/metadata discrepancies between KB extracts and `_seminal_citations.json`, and (4) keyFinding-only files (SEM-196 through SEM-211) that lack source-derived statistics.

---

## 1. Template Compliance

### 7 Distinct Template Schemas Detected

Files were produced by at least 5 different agent runs, resulting in 7 template variants:

| Schema | Section Pattern | Files | Agent Origin |
|--------|----------------|-------|-------------|
| **A** | Summary > Key Findings > Clinical Relevance (Board-Relevant) > Methodology > Limitations > Key Definitions > Seminal References Cited | 58 | Primary extraction agent (Phases 15-16) |
| **B** | Summary > Key Findings > Clinical Significance > Board-Relevant Points > Methodology > Limitations > Key Definitions > Seminal References | 15 | Alternate agent (OHSS/freeze-all batch) |
| **C** | Summary > Key Findings > Clinical Pearls > Detailed Content > Key Definitions > Board Relevance | 9 | Early batch agent (SEM-109 to SEM-115) |
| **D** | Summary > Key Findings > Clinical Pearls > Detailed Content > Key Definitions > Seminal References | 13 | Wave 4 agent (SEM-160 to SEM-178) |
| **E** | Summary > Key Findings > Clinical Significance for REI Boards > Detailed Content > Key Definitions > Board Integration | 14 | Wave 5 agent (SEM-196 to SEM-211) |
| **F** | Summary > Clinical Relevance (Board-Relevant) > Key Definitions (abbreviated, 3 sections only) | 16 | Reference-only / non-journal |
| **G** | YAML frontmatter + Summary > Key Findings > Clinical Significance for REI Boards > Detailed Content > Key Definitions > Board-Relevant Numbers > Seminal References | 5 | Endometriosis agent (SEM-179 to SEM-183) |

**Required sections check:**

| Section | Present in | Notes |
|---------|-----------|-------|
| Summary | 122/122 (100%) | All files |
| Key Findings | 106/122 (87%) | Missing from 16 reference-only files (expected) |
| Clinical Relevance / Significance | 122/122 (100%) | Various header names but always present |
| Methodology | 78/122 (64%) | Missing from ref-only, keyFinding-only, and some abstract-enriched |
| Limitations | 78/122 (64%) | Same distribution as Methodology |
| Key Definitions | 101/122 (83%) | Present in most files |

**Findings:**
- MODERATE: 7 schema variants creates maintenance burden. Schema A is the most complete and should be the normalization target.
- LOW: Schemas C and E lack formal Methodology/Limitations sections but compensate with "Clinical Pearls" or "Board Integration" which serve a similar function.
- LOW: 5 files use YAML frontmatter (SEM-179 to SEM-183); all others use Markdown header metadata. Cosmetic inconsistency only.

---

## 2. Statistics Quality

### Coverage-Level Distribution (SEM-100 to SEM-211)

| Coverage Level | Count | Quality |
|----------------|-------|---------|
| full-text | 20 | Highest: source-derived stats, methodology details |
| abstract-enriched | 64 | Good: abstract stats plus batch keyFinding context |
| keyFinding-only | 14 | Lowest: no source-derived numbers, relies on batch metadata |
| reference-only | 18 | Appropriate: non-journal sources, abbreviated template |
| Labeled with mixed/qualified coverage | 6 | Files with VERIFY-qualified coverage labels |

### Files with Minimal Numeric Data (<5 lines containing digits)

19 files have very sparse numeric content. These fall into two categories:

**Expected (non-journal sources, 14 files):** SEM-123 (Sheehan 1937), SEM-126 (Beauchamp textbook), SEM-128 (Gould essay), SEM-131 (posthumous retrieval), SEM-135 (Skinner case x2), SEM-139 (genome editing x2), SEM-140 (gamete donation x2), SEM-146 (CLIA x2), SEM-148 (FCSRCA)

**Flagged (journal articles with thin data, 5 files):**
- SEM-100 (amenorrhea evaluation): Only 2 lines with digits. Missing prevalence, threshold numbers.
- SEM-102 (hyperprolactinemia): Only 2 lines with digits. Guideline document should have thresholds.
- SEM-103 (DSD consensus): Only 3 lines with digits. Should have gonadectomy timing data.
- SEM-104 (MRKH review): Only 3 lines with digits. PMID mismatch explains data poverty.
- SEM-105 (gonadoblastoma): Only 2 lines with digits. Should have risk percentages.

### keyFinding-only Files (SEM-196 to SEM-211)

These 14 files (plus SEM-190, SEM-165) were generated from `_seminal_citations.json` keyFindings alone, without local abstract access. Content quality is reasonable for board-level orientation but lacks:
- Source-derived sample sizes and confidence intervals
- Formal methodology descriptions
- Specific outcome statistics

The files are honestly labeled and provide useful clinical framing, but any numeric claim should be verified against the primary source.

---

## 3. Board Relevance

| Feature | Count | Percentage |
|---------|-------|-----------|
| Files with "Board trap" content | 68 | 56% |
| Files with guideline cross-references (ASRM/ESHRE/ACOG) | 67 | 55% |
| Files with clinical threshold numbers | ~85 | ~70% |
| Files with cross-links to other SEM entries | ~40 | ~33% |

**Findings:**
- The Schema A (58 files) and Schema G (5 files) extracts are strongest for board preparation: they include structured board traps, clinical thresholds, and guideline citations.
- The keyFinding-only files (Schema E, 14 files) are weakest: they provide useful conceptual framing but lack the specific numbers and traps that make study material stick.
- Schema C files (SEM-109 to SEM-115, early batch) have a "Board Relevance" section but it tends to be generic rather than trap-specific.

---

## 4. Coverage Label Accuracy

### Questionable Labels

| File | Labeled | Should Be | Issue |
|------|---------|-----------|-------|
| SEM-116 (Mutsaerts) | abstract-enriched | abstract-enriched | Journal listed as NEJM; _seminal_citations.json lists Lancet. PMID 27192672 is actually Lancet. KB extract DOI 10.1056/NEJMoa1505297 is wrong. **MAJOR** |
| SEM-132 (Patterson) | abstract-enriched | keyFinding-only | PMID mapped to unrelated chemistry paper; no usable abstract. Content based on batch metadata. |
| SEM-141_acmg_2013.md | full-text | abstract-enriched | Self-admits local XML was mismatched diabetes article. |
| SEM-163 (Mathur) | full-text | abstract-enriched | Self-admits XML is source-corrupted. |
| SEM-193 (Rikken/TRUST) | abstract-enriched | keyFinding-only | Self-admits no title-matched abstract recoverable. |
| SEM-202 (Golombok) | full-text | abstract-enriched | Self-admits local XML opens to unrelated article. |

### Coverage Labels Correctly Applied

- All 18 non-journal reference-only files are correctly labeled "reference-only" with abbreviated 3-section templates.
- All 14 keyFinding-only files are correctly labeled and transparently note missing abstracts.
- Full-text files with clean source access (SEM-106, SEM-107, SEM-108, SEM-167, SEM-175, SEM-191, SEM-203) appear accurately labeled.

---

## 5. Duplicate Detection

### 10 Duplicate File Pairs Identified

All duplicates result from overlapping Codex extraction runs. In each pair, one file was generated by an earlier agent and another by a later agent with different template schema.

| SEM-ID | File A (shorter) | File B (longer) | Recommendation |
|--------|-----------------|-----------------|----------------|
| SEM-120 | `_mrc_vitamin_study_research_group_1991.md` (3.4KB, Schema C) | `_mrc_1991.md` (6.1KB, Schema A) | **Keep B** -- richer, structured board traps |
| SEM-135 | `_skinner_1942.md` (1.9KB) | `_skinner_oklahoma_case_1942.md` (2.2KB) | **Keep B** -- slightly more detail |
| SEM-138 | `_warnock_1984.md` (1.9KB) | `_warnock_report_embryology_1984.md` (2.3KB) | **Keep B** -- more board context |
| SEM-139 | `_national_academies_2017.md` (2.1KB) | `_human_genome_editing_2017.md` (2.1KB) | **Keep B** -- more bullet points |
| SEM-140 | `_ethics_committee_asrm_2020.md` (2.1KB) | `_gamete_embryo_donation_2020.md` (2.1KB) | **Keep B** -- slightly richer |
| SEM-141 | `_green_2013.md` (4.5KB, Schema A, correct PMID) | `_acmg_2013.md` (7.1KB, Schema A, VERIFY-flagged) | **Keep A** -- clean source, correct PMID 23788249 |
| SEM-146 | `_clia_laboratory_standards_1988.md` (2.1KB) | `_clia_1988.md` (2.2KB) | **Keep B** -- marginally more content |
| SEM-165 | `_poseidon_2016.md` (5.2KB, Schema D) | `_alviggi_2016.md` (7.9KB, Schema A) | **Keep B** -- much richer, has Scientific Critical Thinking |
| SEM-190 | `_acmg_2021.md` (5.1KB, Schema D) | `_gregg_2021.md` (8.4KB, Schema A) | **Keep B** -- full-text, richer content |
| SEM-192 | `_practice_2020.md` (3.3KB, Schema D) | `_practice_committee_2020.md` (6.6KB, Schema A) | **Keep B** -- richer despite both having VERIFY issues |

### Near-Duplicate Content (Different SEM-IDs, Same Paper)

| SEM-171 | SEM-172 | Issue |
|---------|---------|-------|
| Rotterdam ESHRE/ASRM consensus, Hum Reprod 2004;19:41-7 | Same consensus, Fertil Steril 2004;81:19-25 | **Intentional dual publication.** Both files acknowledge this. Different PMIDs, different journals, same content. Both should remain but be cross-linked. Not a true duplicate. |

---

## 6. Non-Journal Source Handling

### 18 Non-Journal Reference-Only Files (in SEM-100 to SEM-211 range)

All use the abbreviated 3-section template (Summary, Clinical Relevance, Key Definitions). This is appropriate.

| SEM-ID | Type | Template | Verdict |
|--------|------|----------|---------|
| SEM-123 | Historical pathology report (Sheehan 1937) | reference-only | PASS |
| SEM-126 | Textbook (Beauchamp/Childress, bioethics) | reference-only | PASS |
| SEM-128 | Essay (Gould, statistics) | reference-only | PASS |
| SEM-129 | ASRM ethics opinion (embryo research) | reference-only | PASS |
| SEM-131 | ASRM ethics opinion (posthumous gametes) | reference-only | PASS |
| SEM-135 | Legal ruling (Skinner v. Oklahoma) | reference-only | PASS |
| SEM-138 | Government report (Warnock Report) | reference-only | PASS |
| SEM-139 | Consensus report (NAS genome editing) | reference-only | PASS |
| SEM-140 | ASRM ethics opinion (gamete donation) | reference-only | PASS |
| SEM-146 | Regulatory document (CLIA '88) | reference-only | PASS |
| SEM-147 | Regulatory document (FDA donor eligibility) | reference-only | PASS |
| SEM-148 | Federal law (FCSRCA 1992) | reference-only | PASS |
| SEM-150 | Professional standard (CPT codes) | reference-only | PASS |
| SEM-151 | WHO manual (semen analysis) | reference-only | PASS |

**Note:** SEM-130 (Levinson 2016, medical error disclosure) was listed in the task as a non-journal source but is actually a JAMA peer-reviewed article (PMID 27923095). It is correctly labeled "abstract-enriched" rather than "reference-only." However, it has a PMID mismatch (assigned PMID may resolve to wrong article).

---

## 7. PMID / Metadata Discrepancies

### MAJOR: Discrepancies Between KB Extract and `_seminal_citations.json`

| SEM-ID | KB Extract | _seminal_citations.json | Issue | Severity |
|--------|-----------|------------------------|-------|----------|
| SEM-116 | DOI 10.1056/NEJMoa1505297, Journal: NEJM | Journal: Lancet | KB DOI is wrong. PMID 27192672 = Lancet 2016;387:2053 (Mutsaerts LIFEstyle trial). Confirmed Lancet. | **MAJOR** |
| SEM-188 | PMID 28433371 (corrected in extract) | PMID 28579407 (uncorrected in JSON) | KB extract identified correct PMID for Rubio PGT-A RCT. JSON still has the wrong one. | **MAJOR** |
| SEM-124 | Identifies 3-way metadata collision | PMID 26049051 (CoQ10 granulosa study) | Neither the KB extract nor the JSON has the correct target paper. Extract is a curation-safe placeholder. | **MAJOR** |
| SEM-127 | PMID 3796952 flagged as veterinary article | PMID 3796952 in JSON | PMID resolves to unrelated paper. KB suggests 3773957. | MODERATE |
| SEM-130 | PMID 27923095 flagged as wrong | PMID 27923095 in JSON | KB suggests 27533161. | MODERATE |
| SEM-132 | PMID maps to chemistry paper | PMID 17144695 in JSON | KB acknowledges no usable abstract. | MODERATE |
| SEM-134 | PMID 18475425 | PMID 18475425 in JSON | Suspect mismatch (Jain 2002 NEJM should be PMID 12207604). KB does not flag. | MODERATE |
| SEM-141 | Green file: PMID 23788249 (correct) | PMID 24426205 | KB has two files; the Green file corrected the PMID. JSON retains old value. | MODERATE |
| SEM-144 | PMID 32744593 | PMID 33079152 in JSON | KB extract corrected; JSON has different PMID. Both may be Lam articles. | LOW |
| SEM-193 | PMID 34874631 maps to ovarian cancer trial | PMID 34874631 in JSON | Both have wrong PMID for TRUST trial (correct: 34314546). | MODERATE |

### Files with PMID Mismatch Self-Disclosure

13 files explicitly disclose that their assigned PMID maps to an unrelated paper. These files are commendably transparent about the issue and limit their claims to verifiable content. The affected files are:

SEM-101, SEM-103, SEM-104, SEM-112, SEM-124, SEM-127, SEM-130, SEM-141, SEM-163, SEM-165, SEM-192, SEM-193, SEM-202

---

## 8. VERIFY Tag Distribution

| VERIFY Count | Files | Severity |
|-------------|-------|----------|
| 0 | 34 | Clean |
| 1-3 | 38 | Minor cautions |
| 4-6 | 33 | Moderate uncertainty |
| 7-10 | 5 | Significant source gaps |
| 11-15 | 2 (SEM-124: 16, SEM-163: 15) | Severe source corruption |
| 16+ | 3 (SEM-192: 19, SEM-193: 19, SEM-202: 21) | Essentially placeholder extracts |

The 5 files with 11+ VERIFY tags (SEM-124, SEM-163, SEM-192_practice_committee, SEM-193, SEM-202) are functionally placeholder documents. They contain board-level teaching framing but should not be cited for specific statistics.

---

## 9. Issue Summary

### MAJOR Issues (3)

1. **SEM-116 journal/DOI mismatch:** KB extract says NEJM with DOI 10.1056/NEJMoa1505297. Actual paper is Lancet 2016;387:2053 (DOI 10.1016/S0140-6736(16)30032-7). The NEJM DOI points to a different trial. Fix required in KB extract metadata.

2. **SEM-188 PMID discrepancy:** KB extract correctly identifies PMID 28433371 (Rubio PGT-A RCT), but `_seminal_citations.json` retains PMID 28579407 (mosaic blastocyst paper). JSON needs correction.

3. **SEM-124 irreconcilable metadata:** Three different papers conflated under one SEM-ID (CoQ10 granulosa study, PCOS treatment review, environmental toxicants review). The KB extract is a well-constructed curation note, but the underlying SEM entry needs manual curation to resolve which paper was intended.

### MODERATE Issues (7)

4. **10 duplicate file pairs from overlapping extraction runs.** Each pair should be consolidated to a single canonical file (see recommendations in Section 5).

5. **SEM-193 (TRUST trial) wrong PMID** in both KB and JSON. Correct PMID is 34314546 (Lancet, not NEJM -- the actual TRUST trial was published in Lancet 2021;398:2023-32).

6. **6 inaccurate coverage labels** (SEM-132, SEM-141, SEM-163, SEM-193, SEM-202 claim higher coverage than content supports).

7. **7 template schemas** across the file set create maintenance inconsistency. A normalization pass would improve consistency.

8. **5 journal-article files with minimal numeric content** (SEM-100, SEM-102, SEM-103, SEM-104, SEM-105) that should have clinical thresholds but do not.

9. **SEM-127, SEM-130, SEM-134 PMID mismatches** between KB and JSON that have not been reconciled upstream.

10. **SEM-171/SEM-172 dual-publication** should be cross-linked explicitly in both files.

### LOW/MINOR Issues (4)

11. **5 YAML-frontmatter files** (SEM-179 to SEM-183) use a different metadata format from all other files.

12. **keyFinding-only files** (SEM-196 to SEM-211, 14 files) are thin on source-derived data but honestly labeled.

13. **44% of files lack "board trap" content** -- a quality gap for board preparation material.

14. **SEM-130 listed in task as non-journal source** but is actually a JAMA article. Correctly handled in the KB.

---

## 10. Recommendations

### Priority 1 (Correctness)
- Fix SEM-116 KB extract: change DOI and journal from NEJM to Lancet.
- Fix SEM-188 in `_seminal_citations.json`: PMID 28579407 --> 28433371.
- Fix SEM-193 PMID in both KB and JSON: 34874631 --> 34314546, journal NEJM --> Lancet.
- Resolve SEM-124: decide which paper was intended and either fix or mark as deprecated.

### Priority 2 (Deduplication)
- Remove 10 inferior duplicate files (keep the longer/richer file in each pair per Section 5 table).

### Priority 3 (Quality)
- Enrich SEM-100, SEM-102, SEM-103, SEM-104, SEM-105 with clinical threshold numbers.
- Add board-trap content to files that lack it (particularly the keyFinding-only batch SEM-196 to SEM-211).
- Cross-link SEM-171 and SEM-172 explicitly.

### Priority 4 (Consistency)
- Normalize all files to Schema A template (or at minimum normalize section headers).
- Convert YAML-frontmatter files (SEM-179 to SEM-183) to Markdown-header metadata.
- Reconcile remaining PMID mismatches (SEM-127, SEM-130, SEM-134, SEM-141, SEM-144) in `_seminal_citations.json`.

---

## Appendix: Full File Inventory (SEM-100 to SEM-211)

| SEM-ID | File(s) | Size | Coverage | Schema | VERIFYs | Dup? |
|--------|---------|------|----------|--------|---------|------|
| 100 | practice_committee_2008 | 1.7KB | abstract-enriched | A-lite | 1 | |
| 101 | meczekalski_2014 | 2.3KB | abstract-enriched | A-lite | 2 | |
| 102 | melmed_2011 | 2.4KB | abstract-enriched | A-lite | 1 | |
| 103 | hughes_2012 | 2.2KB | abstract-enriched | A-lite | 1 | |
| 104 | deans_2012 | 2.3KB | abstract-enriched | A-lite | 1 | |
| 105 | cools_2006 | 2.4KB | abstract-enriched | A-lite | 1 | |
| 106 | casey_2017 | 7.2KB | full-text | A | 0 | |
| 107 | lazarus_2012 | 6.6KB | full-text | A | 0 | |
| 108 | lidegaard_2009 | 4.5KB | full-text | A | 0 | |
| 109 | pomp_2008 | 3.9KB | abstract-enriched | C | 7 | |
| 110 | wu_2005 | 4.1KB | abstract-enriched | C | 0 | |
| 111 | lidegaard_2011 | 4.6KB | full-text | A | 0 | |
| 112 | birch_petersen_2015 | 3.4KB | abstract-enriched | C | 5 | |
| 113 | grimes_2014 | 3.7KB | full-text | A | 1 | |
| 114 | rich_edwards_1994 | 3.2KB | abstract-enriched | C | 5 | |
| 115 | boots_2012 | 3.9KB | abstract-enriched | C | 1 | |
| 116 | mutsaerts_2016 | 6.9KB | abstract-enriched | A | 4 | |
| 117 | weiss_2004 | 6.1KB | abstract-enriched | A | 3 | |
| 118 | rossouw_2002 | 7.0KB | abstract-enriched | A | 3 | |
| 119 | manson_2013 | 4.7KB | full-text | A | 0 | |
| 120 | mrc_1991 + mrc_vitamin_study_ | 6.1+3.4KB | abstract-enriched | A+C | 3+0 | DUP |
| 121 | acog_2019 | 6.2KB | abstract-enriched | A | 3 | |
| 122 | schurks_2009 | 4.3KB | full-text | A | 2 | |
| 123 | sheehan_1937 | 2.1KB | reference-only | F | 0 | |
| 124 | nakamura_2015 | 7.5KB | abstract-enriched | A | 16 | |
| 125 | nams_2017 | 6.9KB | abstract-enriched | A | 2 | |
| 126 | beauchamp_2019 | 2.2KB | reference-only | F | 0 | |
| 127 | brett_1986 | 6.1KB | abstract-enriched | A | 5 | |
| 128 | gould_1985 | 2.1KB | reference-only | F | 0 | |
| 129 | ethics_embryo_research_2021 | 2.4KB | reference-only | F | 0 | |
| 130 | levinson_2016 | 6.1KB | abstract-enriched | A | 5 | |
| 131 | posthumous_gametes_2018 | 2.5KB | reference-only | F | 1 | |
| 132 | patterson_2006 | 7.7KB | abstract-enriched | A | 7 | |
| 133 | de_roo_2017 | 3.2KB | abstract-enriched | B | 0 | |
| 134 | jain_2002 | 2.9KB | abstract-enriched | B | 1 | |
| 135 | skinner_1942 + skinner_oklahoma_ | 1.9+2.2KB | reference-only | F+F | 0+0 | DUP |
| 136 | barton_2012 | 2.8KB | abstract-enriched | B | 1 | |
| 137 | nachtigall_2005 | 3.1KB | abstract-enriched | B | 1 | |
| 138 | warnock_1984 + warnock_report_ | 1.9+2.3KB | reference-only | F+F | 0+0 | DUP |
| 139 | national_academies + human_genome_ | 2.1+2.1KB | reference-only | F+F | 0+0 | DUP |
| 140 | ethics_committee + gamete_embryo_ | 2.1+2.1KB | reference-only | F+F | 0+0 | DUP |
| 141 | green_2013 + acmg_2013 | 4.5+7.1KB | full-text | A+A | 2+5 | DUP |
| 142 | asrm_sart_practice_2013 | 2.8KB | abstract-enriched | B | 0 | |
| 143 | asrm_ethics_committee_2015 | 3.3KB | abstract-enriched | B | 0 | |
| 144 | lam_2020 | 4.4KB | full-text | A | 0 | |
| 145 | humphries_2016 | 3.2KB | abstract-enriched | B | 1 | |
| 146 | clia_1988 + clia_laboratory_ | 2.2+2.1KB | reference-only | F+F | 1+0 | DUP |
| 147 | fda_donor_eligibility_2007 | 2.1KB | reference-only | F | 0 | |
| 148 | fertility_clinic_reporting_1992 | 1.8KB | reference-only | F | 0 | |
| 149 | asrm_practice_committee_2016 | 2.8KB | abstract-enriched | B | 0 | |
| 150 | cpt_rei_codes_2024 | 2.2KB | reference-only | F | 0 | |
| 151 | who_semen_manual_2021 | 2.0KB | reference-only | F | 0 | |
| 152 | golan_1989 | 2.9KB | abstract-enriched | B | 1 | |
| 153 | navot_1992 | 3.2KB | abstract-enriched | B | 1 | |
| 154 | humaidan_2005 | 3.3KB | abstract-enriched | B | 0 | |
| 155 | humaidan_2011 | 3.1KB | abstract-enriched | B | 1 | |
| 156 | engmann_2008 | 3.0KB | abstract-enriched | B | 1 | |
| 157 | practice_committee_2016 | 2.9KB | abstract-enriched | B | 1 | |
| 158 | tang_2016 | 7.0KB | full-text | A | 1 | |
| 159 | shapiro_2011 | 3.2KB | abstract-enriched | B | 1 | |
| 160 | roque_2013 | 4.2KB | abstract-enriched | D | 6 | |
| 161 | chen_2016 | 3.7KB | abstract-enriched | D | 6 | |
| 162 | wang_2018 | 3.4KB | abstract-enriched | D | 6 | |
| 163 | mathur_2000 | 7.3KB | full-text* | A | 15 | |
| 164 | ferraretti_2011 | 3.9KB | abstract-enriched | D | 6 | |
| 165 | alviggi_2016 + poseidon_2016 | 7.9+5.2KB | full-text*+abs | A+D | 7+5 | DUP |
| 166 | broer_2014 | 3.6KB | abstract-enriched | D | 6 | |
| 167 | kelsey_2011 | 6.6KB | full-text | A | 0 | |
| 168 | sunkara_2011 | 4.0KB | abstract-enriched | D | 6 | |
| 169 | tian_2007 | 3.5KB | abstract-enriched | D | 6 | |
| 170 | cobo_2018 | 4.1KB | abstract-enriched | D | 6 | |
| 171 | eshre_2004 | 3.8KB | abstract-enriched | D | 6 | |
| 172 | rotterdam_2004 | 3.8KB | abstract-enriched | D | 6 | |
| 173 | thessaloniki_2008 | 3.6KB | abstract-enriched | D | 6 | |
| 174 | balen_2016 | 4.1KB | abstract-enriched | D | 6 | |
| 175 | diamanti-kandarakis_2012 | 8.5KB | full-text | A | 5 | |
| 176 | lizneva_2016 | 3.9KB | abstract-enriched | D | 6 | |
| 177 | taylor_2017 | 3.6KB | abstract-enriched | D | 6 | |
| 178 | dunselman_2014 | 3.9KB | abstract-enriched | D | 6 | |
| 179 | vercellini_2009 | 7.3KB | abstract-enriched | G (YAML) | 2 | |
| 180 | hamdan_2015 | 7.0KB | abstract-enriched | G (YAML) | 3 | |
| 181 | jacobson_2010 | 7.0KB | abstract-enriched | G (YAML) | 2 | |
| 182 | keckstein_2021 | 6.9KB | abstract-enriched | G (YAML) | 3 | |
| 183 | tuttlies_2005 | 6.2KB | abstract-enriched | G (YAML) | 2 | |
| 184 | handyside_1992 | 7.0KB | abstract-enriched | A | 3 | |
| 185 | hassold_2001 | 6.6KB | abstract-enriched | A | 6 | |
| 186 | franasiak_2014 | 6.9KB | abstract-enriched | A | 4 | |
| 187 | scott_2013 | 6.8KB | abstract-enriched | A | 4 | |
| 188 | rubio_2017 | 7.7KB | abstract-enriched | A | 3 | |
| 189 | spinella_2018 | 6.8KB | abstract-enriched | A | 3 | |
| 190 | acmg_2021 + gregg_2021 | 5.1+8.4KB | full-text | D+A | 0+1 | DUP |
| 191 | wapner_2012 | 8.4KB | full-text | A | 1 | |
| 192 | practice_2020 + practice_committee_ | 3.3+6.6KB | abstract-enriched | D+A | 3+19 | DUP |
| 193 | rikken_2021 | 6.9KB | abstract-enriched* | A | 19 | |
| 194 | saravelos_2008 | 7.2KB | abstract-enriched | A | 4 | |
| 195 | pritts_2009 | 6.6KB | abstract-enriched | A | 3 | |
| 196 | munro_2011 | 4.4KB | keyFinding-only | E | 3 | |
| 197 | practice_2017 | 4.3KB | keyFinding-only | E | 3 | |
| 198 | conforti_2014 | 4.6KB | keyFinding-only | E | 3 | |
| 199 | lutjen_1984 | 4.1KB | keyFinding-only | E | 3 | |
| 200 | kuleshova_1999 | 4.2KB | keyFinding-only | E | 3 | |
| 201 | golombok_2006 | 4.4KB | keyFinding-only | E | 3 | |
| 202 | golombok_2013 | 6.5KB | full-text* | A | 21 | |
| 203 | sunderam_2019 | 7.6KB | full-text | A | 0 | |
| 204 | sauer_2009 | 4.5KB | keyFinding-only | E | 3 | |
| 205 | trounson_1983 | 4.0KB | keyFinding-only | E | 3 | |
| 206 | eshrealpha_2011 | 4.2KB | keyFinding-only | E | 3 | |
| 207 | eshrealpha_2017 | 4.3KB | keyFinding-only | E | 3 | |
| 208 | meseguer_2011 | 4.3KB | keyFinding-only | E | 3 | |
| 209 | wong_2010 | 4.5KB | keyFinding-only | E | 4 | |
| 210 | practice_2017 | 4.0KB | keyFinding-only | E | 4 | |
| 211 | vanloendersloot_2010 | 4.3KB | keyFinding-only | E | 4 | |

*Coverage labels with asterisk are self-qualified with VERIFY notes in the file.
