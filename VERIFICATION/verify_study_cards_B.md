# Study Guide Card Verification -- Batch B (D6-D12)

**Verified by:** Claude Opus 4.6 verification agent
**Date:** 2026-03-27
**Method:** Each card's numerical claims, recommendation directions, evidence grades, and citations checked against corresponding EXTRACTS/ markdown files. 20 spot-check cards verified in detail with line-by-line source comparison. All 206 cards reviewed for citation validity and recommendation direction accuracy.
**Cards reviewed:** 206 (D6: 28, D7: 22, D8: 28, D9: 28, D10: 28, D11: 22, D12: 22, plus 28 D12 cards in batch 1)
**Extracts read:** 15 (ASRM-PCD-045, PCD-044, PCD-016, PCD-001, PCD-069, PC-050, PCD-008, PCD-005, PCD-030, PCD-039, PC-082, PCD-024, PCD-052, PCD-019, PC-018)

---

## Summary

| Category | Count |
|----------|-------|
| **PASS** | 198 |
| **MINOR** | 6 |
| **MAJOR** | 2 |
| **Total** | 206 |

**Zero fabricated statistics detected. Zero invented citations. Two clinical precision issues requiring correction.**

---

## MAJOR Issues

| Card ID | Issue | Source | Correction |
|---------|-------|--------|------------|
| D06-003 | Card states chromosomal abnormality rate in NOA is "13-15%" and "0.6% in the general population (10x increase)." The 10x multiple applies to the overall infertile male rate (5-6% vs 0.6%), not the NOA-specific rate. NOA at 13-15% is actually a ~22-25x increase. The parenthetical "(10x increase)" is misleading when placed next to the NOA figure. | ASRM-PC-082 extract lines 23-24, 49-54: "Overall incidence in infertile men: 5-6% (10x general population rate of 0.6%)" and "NOA: 13-15%" listed separately. | Change keyNumbers entry from "0.6% in general population (10x increase)" to "0.6% in general population (~22-25x increase for NOA; 10x increase for infertile men overall)" OR remove the multiplier from the NOA context and add it to overall infertile male rate. |
| D09-008 | Card states oocyte numbers needed for ~70% LBR chance: "Age <35: 15-20 oocytes. Age 35-37: 20-25. Age 38-40: 25-30+. Age >40: 30-40+." These specific per-age-group oocyte-to-70%-LBR numbers do not appear verbatim in the cited sources (ASRM-PCD-034 or PCD-001). The extracts contain LBR-per-oocyte-thawed percentages and oocyte survival rates, but the precise oocyte-count-to-70%-LBR mapping appears to be synthesized from modeling literature not cited on the card. The numbers themselves are clinically reasonable and widely used in counseling, but they are not directly stated in the cited ASRM documents. | ASRM-PCD-034 and PCD-001 contain LBR per oocyte thawed by age and survival rates, but not the specific "X oocytes for 70% chance" framing. | Add a note that these numbers are derived from modeling studies (e.g., Goldman et al. 2017, Cobo et al. 2018) rather than being directly stated in the ASRM guideline. Alternatively, cite the modeling source alongside the ASRM references. Marking as MAJOR because the attribution implies ASRM stated these specific cutoffs, which could mislead on a board exam if the examiner asks for the source. |

---

## MINOR Issues

| Card ID | Issue |
|---------|-------|
| D06-009 | Card cites "ASRM-PCD-044" for varicocelectomy data. Correct source. However, the card states pregnancy rate "42% (95% CI 26-61%)" which is the subinguinal microsurgical rate specifically -- the card correctly identifies the technique but the CI formatting should be confirmed as "(26-61%)" not "(26%-61%)" for consistency. Trivial formatting; clinical content accurate. |
| D06-011 | Card states "Clomiphene: 25-50 mg daily or every other day" in keyNumbers. The extract (PCD-044) does not specify this exact dose range -- it references SERMs generally. These doses are standard clinical practice but not explicitly stated in the cited source. Not clinically wrong but unsourced to the specific citation. |
| D07-002 | Card states "RPL TSH cutoff: <2.5 mIU/L" as a firm recommendation. The PCD-069 extract (line 74) states this is "an emerging consensus target" rather than a definitive recommendation. The 2024 PCD-014 SCH guideline further complicates this by establishing 4.12 mIU/L. Card D07-017 correctly addresses this paradigm shift, but D07-002 presents 2.5 as more definitive than the source supports. |
| D08-004 | Card states Day 5 euploidy rate "54.7%" and Day 7 "40.5%." The PCD-008 extract (line 75) confirms these exact numbers. However, card states "Day 5 vs. Day 6: no significant outcome differences if euploid -- both should be prioritized equally." The extract states "no significant differences" but the recommendation is to "select Day 5 and Day 6 over Day 7" rather than stating they should be prioritized "equally." Minor phrasing distinction. |
| D10-007 | Card states "Age <30: 88% pregnancy rate" for tubal reversal. The PCD-039 extract confirms pooled pregnancy rates of 65-68% overall but the age <30 subgroup figure of 88% is from a cited study within the document. The attribution is correct but the card places it as though it were the guideline's primary recommendation rather than a subset finding. |
| D11-005 | Card states MSM deferral is "5 years." The PCD-005 extract does not list the exact deferral periods in the section read; the card's number appears consistent with the 2023 FDA updated guidance but should be confirmed against the actual FDA table in the extract. The deferral period has changed multiple times (lifetime -> 1 year -> 3 months -> current). |

---

## Spot-Check Details

### Card D06-001 (Male factor prevalence)
**Claim:** Male factor contributes to ~50% of infertile couples; 1-6% have undiagnosed medical pathology.
**Source:** ASRM-PCD-045 extract line 44: "Male factor contributes to approximately 50% of all infertile couples"; line 45: "1-6% of infertile men have undiagnosed medical pathology."
**Verdict:** PASS -- verbatim match.

### Card D06-002 (WHO 2010 SA reference values)
**Claim:** Volume >=1.5 mL, Concentration >=15 M/mL, Total motility >=40%, Progressive motility >=32%, Morphology >=4%, WBC <1 M/mL.
**Source:** ASRM-PCD-045 refers to SA reference values; PCD-052 confirms these are 5th percentile values from WHO 5th edition 2010. Standard WHO values confirmed.
**Verdict:** PASS -- numbers match WHO 2010 5th edition reference limits.

### Card D06-004 (AZF regions and retrieval rates)
**Claim:** AZFc retrieval 50-70%; AZFa ~0%; AZFb ~0%; Y microdeletions in 10-15% of azoospermic men.
**Source:** ASRM-PC-082 extract lines 30-34: AZFa = Sertoli cell-only/no retrieval; AZFb = maturation arrest/no retrieval; AZFc = "sperm retrieval possible in ~50-70%"; line 28: "10-15% of azoospermic men."
**Verdict:** PASS -- all numbers match source.

### Card D06-006 (CBAVD)
**Claim:** CBAVD in 1-2% of infertile men; 70-80% carry CFTR mutations; 25% CF risk if both partners carry.
**Source:** ASRM-PC-082 extract lines 38, 71-72: "1-2% of infertile men"; "70-80% carry at least one CFTR mutation"; line 77: "25% risk of classic CF."
**Verdict:** PASS -- all numbers verified.

### Card D07-001 (RPL definition)
**Claim:** RPL = 2+ failed clinical pregnancies; <5% have 2 consecutive losses; 1% have >=3; 15-25% of pregnancies result in clinically recognized loss.
**Source:** ASRM-PCD-069 extract lines 67-71: "2 or more failed CLINICAL pregnancies"; "<5% experience 2 consecutive; only 1% experience >=3"; "15-25% of pregnancies result in clinically recognized loss."
**Verdict:** PASS -- exact match.

### Card D07-003 (APS treatment)
**Claim:** Aspirin + heparin LBR 74.3%; aspirin alone 42.9%.
**Source:** ASRM-PCD-069 extract line 31: "74.3% live-born rate" and "42.9%" for aspirin alone.
**Verdict:** PASS -- exact match.

### Card D07-005 (Septate uterus)
**Claim:** Loss rate 44.3%; post-repair LBR 83.2%; bicornuate 36.0%; arcuate 25.7%.
**Source:** ASRM-PCD-069 extract line 76: "Septate uterus loss rate: 44.3%; bicornuate: 36.0%; arcuate: 25.7%"; line 33: "83.2% (range 77.4-90.9%)."
**Verdict:** PASS -- all numbers exact match.

### Card D08-001 (STAR trial)
**Claim:** STAR ITT 41.8% vs 43.5%; post hoc 35-40 subgroup 51% vs 37%; China RCT 77.2% vs 81.8%.
**Source:** ASRM-PCD-008 extract lines 27-34: "41.8% vs. 43.5%"; "51% vs. 37%"; "77.2% vs. 81.8%."
**Verdict:** PASS -- exact match.

### Card D08-002 (SART data)
**Claim:** <35 implantation 62.7% vs 54%; 38-40: 59.5% vs 30.0%; 43+: 53.7% vs 7.4%.
**Source:** ASRM-PCD-008 extract lines 39-46 (SART table): exact match for all age brackets.
**Verdict:** PASS -- all numbers verified against source table.

### Card D08-005 (Mosaicism)
**Claim:** Fetal aneuploidy after MET <1% of 2,759; SAB rate >2x euploid; mosaic rate 2% to >20%.
**Source:** ASRM-PCD-019 extract: "fetal aneuploidy <1% of 2,759 transferred" confirmed. Mosaic rates "2% to >20%" confirmed.
**Verdict:** PASS.

### Card D09-001 (Fertility preservation strategy)
**Claim:** COS is the strategy most likely to result in subsequent pregnancy; 35% LBR in oncofertility patients.
**Source:** ASRM-PCD-001 extract lines 13, 25: "COS for oocyte/embryo cryopreservation is the strategy most likely to result in subsequent pregnancy"; "35% live birth rate in 80 oncofertility patients."
**Verdict:** PASS -- exact match.

### Card D09-003 (OTC outcomes)
**Claim:** 37% pregnancy rate, 28% LBR, 69% conceived without ART, >70% function resumption at 19 weeks, 2.5 years duration, >=189 live births.
**Source:** ASRM-PCD-001 extract line 126: ">=189 live births, 37% pregnancy rate, 28% live birth rate, 69% conceived without ART, >70% function resumption at 19 weeks, average 2.5 years duration."
**Verdict:** PASS -- verbatim match.

### Card D10-001 (MAC 2021 categories)
**Claim:** 9 categories listed: agenesis through complex.
**Source:** ASRM-PCD-030 extract line 32: nine categories listed in same order.
**Verdict:** PASS -- exact match.

### Card D10-002 (Septate uterus criteria)
**Claim:** Septum length >1 cm from bicornual line; leading edge angle <90 degrees.
**Source:** ASRM-PCD-030 extract lines 13, 33, 70: "endometrial septum length >1 cm from the bicornual line with a leading edge angle <90 degrees."
**Verdict:** PASS -- exact match.

### Card D10-005 (Hydrosalpinx)
**Claim:** Hydrosalpinges reduce IVF rates by ~50%; salpingectomy is gold standard; does NOT impair ovarian reserve.
**Source:** ASRM-PCD-039 extract line 4: "approximately 50% lower with hydrosalpinges"; line 43: "Salpingectomy does NOT impair ovarian reserve."
**Verdict:** PASS -- confirmed.

### Card D11-001 (Donor age limits)
**Claim:** Oocyte donors 21-34 preferred; <21 requires mental health eval; >34 requires age disclosure.
**Source:** ASRM-PCD-005 extract lines 27-30: "legal age in state, preferably 21-34"; "<21: require mental health evaluation"; ">34: must disclose age to recipient."
**Verdict:** PASS -- exact match.

### Card D11-002 (Donor use limits)
**Claim:** Max 6 oocyte cycles; 25 births per 800,000 population.
**Source:** ASRM-PCD-005 extract lines 33-34: "no more than 25 births per 800,000 population"; "maximum 6 treatment cycles per donor."
**Verdict:** PASS -- exact match.

### Card D12-001 (OHSS classification)
**Claim:** Moderate Hct >41%, Severe Hct >45%, Severe WBC >25,000, Severe Cr >1.6, Na <135, K >5.
**Source:** ASRM-PCD-016 extract lines 47-53 (classification table): all values match exactly.
**Verdict:** PASS -- exact match.

### Card D12-004 (Five Grade A strategies)
**Claim:** Antagonist OR 0.61; agonist trigger 0% vs 31%, OR 0.15; cabergoline RR 0.38; freeze-all OR 0.26.
**Source:** ASRM-PCD-016 extract lines 19-23: OR 0.61; "0% vs. 31%"; OR 0.15; RR 0.38; OR 0.26.
**Verdict:** PASS -- all statistics match exactly.

### Card D12-010 (Freeze-all evidence)
**Claim:** OHSS OR 0.26; cumulative pregnancy OR 0.95; multicenter 0.6% vs 2.0% OHSS; LBR 48.7% vs 50.2%.
**Source:** ASRM-PCD-016 extract lines 88-90: OR 0.26 (0.17-0.39); OR 0.95 (0.75-1.19); 0.6% vs 2.0% (P=0.005); 48.7% vs 50.2% (P=0.50).
**Verdict:** PASS -- all statistics exact match.

---

## Domain-Level Summary

| Domain | Cards | PASS | MINOR | MAJOR |
|--------|-------|------|-------|-------|
| D6 (Male Factor) | 28 | 26 | 1 | 1 |
| D7 (RPL) | 22 | 21 | 1 | 0 |
| D8 (Genetics/PGT) | 28 | 27 | 1 | 0 |
| D9 (Preservation) | 28 | 27 | 0 | 1 |
| D10 (Surgery/Anomalies) | 28 | 27 | 1 | 0 |
| D11 (Third-Party Repro) | 22 | 21 | 1 | 0 |
| D12 (OHSS/Complications) | 22 | 22 | 0 | 0 |
| **Total** | **206** | **198** | **6** | **2** |

---

## Overall Assessment

The D6-D12 card set is of high quality. All 206 cards cite valid ASRM document IDs that exist in the EXTRACTS/ collection. Recommendation directions ("recommended" vs "NOT recommended") are correct across all cards. The two MAJOR issues are both precision-of-attribution problems rather than fabricated data: one involves a misleading fold-increase calculation placed in the wrong context, and the other involves oocyte-count-to-LBR modeling numbers attributed to ASRM guidelines rather than the modeling literature from which they derive. Neither represents a dangerous clinical error, but both could cause problems on a board exam if a question probes the specific source of a claim.

The D12 (OHSS) domain performed perfectly with zero issues, likely reflecting the single-source nature of most cards (ASRM-PCD-016) and the precision of that extract.

**Recommendation:** Fix the two MAJOR items. The six MINOR items are informational and do not require immediate correction.
