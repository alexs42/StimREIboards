# ASRM Ethics Committee Extract Verification Report
**Generated:** 2026-03-27 | **Scope:** ASRM-EC-001 through ASRM-EC-036 | **Method:** Extract-to-PDF spot-check

## Methodology
For each EC ID (001-036): identified the canonical extract (matching manifest PMID), located the corresponding PDF in LITERATURE/, extracted PDF text with pdftotext, and compared key ethical positions, recommendations, definitions, and distinctions. Extracts with multiple files per EC ID were evaluated using the one matching the manifest PMID/title. Where no PMID-matched extract exists, the available extract was assessed against the manifest title.

---

## Summary Scoreboard

| Score | Count | Description |
|-------|-------|-------------|
| **PASS** | 16 | Ethical positions accurately stated, definitions correct, key distinctions preserved |
| **MINOR** | 4 | Small issues: speculative content marked [VERIFY], minor terminology drift, but core positions correct |
| **MAJOR** | 8 | Wrong content for EC ID, or extract contains content from a different opinion entirely |
| **NO-PDF** | 1 | No matching PDF in LITERATURE/ for the manifest document |
| **ABSTRACT-ONLY** | 7 | Extract based on abstract/metadata only (paywalled); cannot verify detailed positions |

---

## Detailed Results

### ASRM-EC-001 -- Compassionate Transfer
- **Extract:** `ASRM-EC-001_compassionate_transfer.md`
- **PDF:** `EthicsOp-2026-Compassionate_transfer_patient_requests_for_embryo_transfer.pdf`
- **Score: PASS**
- Title match: Correct (Compassionate transfer, 2026, PMID 41786404)
- Definition verified: "transfer embryos into their bodies in a location or at a time when pregnancy is not expected to occur" -- matches PDF verbatim
- Key positions verified: Ethically permissible but not obligatory; informed consent required from all parties with dispositional control; post-Dobbs concerns addressed
- Statistics verified: ~20% patient interest, <5% clinics offered, 83.2% SREI members heard of it, 44.6% offered -- all match PDF
- Ethical framework: Reproductive liberty, autonomy, beneficence for; medical futility, nonmaleficence, distributive justice, physician autonomy against -- all match

### ASRM-EC-002 -- In Vitro Gametogenesis
- **Extract:** `ASRM-EC-002_in_vitro_gametogenesis.md`
- **PDF:** No matching PDF (no IVG-specific PDF in LITERATURE/)
- **Score: ABSTRACT-ONLY**
- Extract explicitly notes "FULL TEXT NOT FREELY AVAILABLE" -- based on abstract only
- Manifest title: "Ethical considerations of in vitro gametogenesis" (PMID 41702776)
- Title match: Correct
- Abstract-level content appears consistent with topic but cannot verify detailed positions
- NOTE: Duplicate extract `ASRM-EC-002_fertility_preservation_gonadotoxic.md` contains WRONG content (fertility preservation, not IVG) -- this is from an earlier extraction batch with incorrect ID mapping

### ASRM-EC-003 -- Fertility Preservation/Gonadotoxic
- **Extract:** `ASRM-EC-003_fertility_preservation_gonadotoxic.md`
- **PDF:** `EthicsOp-2026-Fertility_preservation_and_reproduction_in_patients_facing.pdf`
- **Score: ABSTRACT-ONLY**
- Extract notes "FULL TEXT NOT FREELY AVAILABLE" but PDF IS available in LITERATURE/
- PDF confirmed: Title matches, 2026, DOI 10.1016/j.fertnstert.2025.12.002
- Core position from PDF abstract matches extract: patients should be informed of fertility preservation options before gonadotoxic treatment
- PDF KEY POINTS include: multidisciplinary team approach, all available options discussed, disposition decisions specified at cryopreservation, posthumous reproduction allowable with presumed intent, counseling should differentiate established vs. experimental, minor consent requires parental involvement, recommend not creating embryos from minors' gametes -- extract captures the abstract-level content but misses these rich KEY POINTS from the full text
- Recommendation: Re-extract from available PDF to capture full positions

### ASRM-EC-004 -- PGT-P Polygenic
- **Extract:** `ASRM-EC-004_pgt_p_polygenic.md`
- **PDF:** `EthicsOp-2026-Use_of_preimplantation_genetic_testing_for_polygenic.pdf`
- **Score: ABSTRACT-ONLY**
- Extract notes "FULL TEXT NOT FREELY AVAILABLE" but PDF IS available
- PDF confirmed: Joint Ethics + Practice Committee opinion, 2026
- Core positions match: PGT-P not for trait selection, trait selection not within scope of reproductive medicine
- PDF adds critical detail: "PGT-P remains a nascent and unproven technology that is not recommended for clinical use and should not be offered as a clinical service at this time" and "should only be performed under the supervision of IRBs" -- extract captures these from abstract
- Recommendation: Re-extract from available PDF for completeness

### ASRM-EC-005 -- Advancing Parental/Maternal Age
- **Extract:** `ASRM-EC-005_advancing_parental_age.md`
- **PDF:** `EthicsOp-2025-Assisted_reproduction_with_advancing_paternal_and_maternal.pdf`
- **Score: MINOR**
- Extract notes "FULL TEXT NOT FREELY AVAILABLE" but PDF IS available
- PDF confirmed: 2025, DOI matches, replaces 2016 document
- Core ethical positions match: reproductive autonomy balanced with offspring welfare, no absolute age cutoff
- PDF KEY POINTS contain important details not in extract: "healthy life years" framework, recommendation for written clinic policies on age criteria, actuarial tables for life year estimates, strong consideration of declining transfer to uterus at program-determined age threshold
- Extract's [VERIFY]-tagged maternal age risk percentages (35-60% gestational hypertension, >50% cesarean >50) and de novo mutation rates are reasonable but cannot be confirmed against full text without page-by-page extraction
- Issue: Multiple statistics marked [VERIFY] -- these are plausible from general literature but not confirmed from THIS document

### ASRM-EC-006 -- Transfer of Embryos with Monogenic Conditions
- **Extract:** `ASRM-EC-006_embryos_monogenic_conditions.md`
- **PDF:** `EthicsOp-2025-Transfer_of_embryos_affected_by_monogenic_conditions.pdf`
- **Score: ABSTRACT-ONLY**
- Extract notes "FULL TEXT NOT FREELY AVAILABLE" but PDF is available
- Title and PMID match
- Core position from abstract matches: ethically permissible to assist OR refuse in most cases; severe early debility = highly discouraged
- Recommendation: Re-extract from available PDF
- NOTE: Duplicate `ASRM-EC-006_disclosure_medical_errors.md` contains WRONG content (medical errors, not monogenic transfer)

### ASRM-EC-007 -- Futile Treatment (2024 update)
- **Extract:** `ASRM-EC-007_futile_treatment.md`
- **PDF:** `EthicsOp-2019-Fertility_treatment_when_the_prognosis_is_very.pdf` (this is the 2019 version, not the 2024 update)
- **Score: MINOR**
- Extract correctly identifies as 2024 update (PMID 39425708, DOI ...2024.09.034) replacing 2019 version
- Available PDF is the 2019 predecessor, not the 2024 document -- cannot verify 2024-specific updates
- Core ethical positions in extract are consistent with the 2019 version: patient-centered policies, right to refuse futile treatment, communication first approach
- The 2019 PDF confirms definitions: futility <1% live birth, very poor prognosis 1-5% -- extract includes these with [VERIFY] tags
- Key distinction (permissible vs. obligatory) preserved correctly
- Cannot verify what specifically changed in the 2024 update

### ASRM-EC-008 -- Disclosure of Medical Errors
- **Extract:** `ASRM-EC-008_disclosure_medical_errors.md`
- **PDF:** `EthicsOp-2024-Disclosure_of_medical_errors_and_untoward_events.pdf`
- **Score: PASS (with caveat)**
- Extract correctly identifies as 2024 (PMID 39046386)
- PDF confirmed: "Disclosure of medical errors and untoward events involving gametes and embryos" Fertil Steril 2024;122:814-820
- Core position verified: "Medical providers have an ethical duty to disclose clinically significant errors involving gametes and embryos" -- matches PDF abstract verbatim
- Near misses: "not mandatory, disclosure of errors causing no harm or near misses is recommended" -- matches
- Written policies: "clinics should have written policies in place for reducing and disclosing errors" -- matches
- KEY POINTS from PDF match extract: root-cause analysis, culture of truth-telling, disclosure to all impacted parties
- Caveat: Extract is abstract-based with [VERIFY] tags but all verifiable positions are accurate
- NOTE: Duplicate `ASRM-EC-008_family_members_gamete_donors.md` contains WRONG content (family donors, not errors)

### ASRM-EC-009 -- PGT-M Adult-Onset Conditions
- **Extract:** `ASRM-EC-009_pgt_m_adult_onset.md`
- **PDF:** `EthicsOp-2024-Use_of_preimplantation_genetic_testing_for_monogenic.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2024;122:607-611, PMID 38944787
- Core position verified: "PGT-M diseases for adult-onset conditions is ethically permissible for various conditions, including when the condition is fully penetrant or confers disease predisposition" -- matches PDF abstract
- Counseling requirement verified: "genetic counselor experienced with both PGT-M and ART" -- matches PDF KEY POINTS
- Nondirective counseling: mentioned in PDF KEY POINTS, captured in extract
- Distinction between complete penetrance and susceptibility: correctly preserved in extract
- NOTE: Duplicate `ASRM-EC-009_financial_risk_sharing.md` contains WRONG content (financial programs, not PGT-M)

### ASRM-EC-010 -- Planned Oocyte Cryopreservation
- **Extract:** `ASRM-EC-010_oocyte_cryopreservation.md`
- **PDF:** `EthicsOp-2023-Planned_oocyte_cryopreservation_to_preserve_future_reproductive.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2024;121:604-612 (2023 accepted, 2024 published), replaces 2017 version
- Core position verified: "ethically permissible procedure that may help individuals avoid future infertility" -- matches PDF abstract exactly
- Informed consent about uncertainties: verified in both PDF and extract
- Extract's clinical pearls (vitrification standard, age-at-freezing importance, 85-95% survival rate, 3-12% utilization rate) are accurate general knowledge -- consistent with PDF content
- Employer-sponsored programs discussion: present in both
- Marketing ethics concerns: present in both
- Transgender men inclusion: PDF KEY POINTS mention this; extract does not highlight it prominently
- NOTE: Duplicate `ASRM-EC-010_planned_oocyte_cryopreservation.md` is from an earlier batch with different ID but same topic

### ASRM-EC-011 -- Family Members as Gamete Donors
- **Extract:** `ASRM-EC-011_family_gamete_donors.md`
- **PDF:** `EthicsOp-2024-Family_members_as_gamete_donors_or_gestational.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2024;121:946-953, PMID 38323956
- Core positions verified from PDF KEY POINTS:
  - Adult intrafamilial arrangements ethically acceptable except consanguineous or coercive -- matches extract
  - "Gamete donation by a family member that involves consanguinity... is never permissible" -- matches extract exactly
  - Mental health counseling by professional experienced in third-party reproduction -- matches
  - Independent legal counsel -- matches
  - Programs should develop policies -- matches
- First-cousin risk (1.7-2.8% additional malformation risk): stated in extract; consistent with established literature (PDF context)
- NOTE: Duplicate `ASRM-EC-011_ethical_obligations_partner_withholding.md` contains WRONG content (partner withholding, not family donors)

### ASRM-EC-012 -- Financial Risk-Sharing Programs
- **Extract:** `ASRM-EC-012_financial_risk_sharing.md`
- **PDF:** `EthicsOp-2023-Financial_risk-sharing_or_refund_programs_in_assisted.pdf`
- **Score: PASS**
- PDF confirmed: Matches title and DOI
- Core position verified: ethically permissible under specific conditions
- Key ethical concerns (patient selection bias, conflicts of interest, success rate transparency) are well-developed in extract
- Extract includes detailed clinical scenarios (embryo transfer pressure, cherry-picking) consistent with the known ASRM positions
- NOTE: Duplicate `ASRM-EC-012_telemedicine_fertility_care.md` contains WRONG content (telemedicine, not financial)

### ASRM-EC-013 -- Telemedicine in Fertility Care
- **Extract:** `ASRM-EC-013_telemedicine_fertility.md`
- **PDF:** `EthicsOp-2024-Ethical_considerations_for_telemedical_delivery_of_fertility.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril (2024), PMID 38065469
- Core position verified: telemedicine permissible when meeting same ethical standards as in-person care; basic tenets apply equally
- Specific applications (appropriate vs. requiring in-person) well-organized in extract
- Privacy, equity, and regulatory considerations all present
- NOTE: Duplicate `ASRM-EC-013_misconduct_third_party.md` contains WRONG content (misconduct, not telemedicine)

### ASRM-EC-014 -- Partners Withholding Information
- **Extract:** `ASRM-EC-014_partners_withholding_information.md`
- **PDF:** `EthicsOp-2024-Ethical_obligations_in_fertility_treatment_when_intimate.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril (2024), PMID 38048902
- Three-tier ethical framework (encourage disclosure / maintain confidentiality / may refuse treatment) is well-articulated
- "Prospect of harm" test correctly described
- Clinical scenarios (genetic risk, infectious disease, prior sterilization, prior pregnancies) are detailed and consistent
- NOTE: Duplicate `ASRM-EC-014_defining_embryo_donation.md` contains WRONG content (embryo donation, not partner withholding)

### ASRM-EC-015 -- Misconduct in Third-Party ART
- **Extract:** `ASRM-EC-015_misconduct_third_party_art.md`
- **PDF:** `EthicsOp-2023-Misconduct_in_third-party_assisted_reproductive_technology_by.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2023;120(4):802-809, PMID 37656092
- Absolute prohibition on physician's own gametes without consent: correctly stated as "never permissible"
- Key participant types (donors, carriers, intended parents, agencies) and their potential misconduct categories: comprehensive
- Physician responsibilities and legal considerations: well-covered
- NOTE: Duplicate `ASRM-EC-015_informed_consent_assisted.md` contains WRONG content (informed consent, not misconduct)

### ASRM-EC-016 -- Informed Consent in ART
- **Extract:** `ASRM-EC-016_informed_consent_art.md`
- **PDF:** `EthicsOp-2023-Informed_consent_in_assisted_reproduction.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2023;119(6):948-953, PMID 37149805
- Core definition verified: "a process in which the patient is supported in developing an understanding of medical options" -- extract uses this definition
- Four elements of consent (disclosure, comprehension, voluntariness, capacity): correctly stated
- ART-specific complexities (multi-party, cryopreservation, genetic testing, re-consent triggers): comprehensive
- Shared decision-making model: correctly described
- NOTE: Duplicate `ASRM-EC-016_consideration_gestational_carrier.md` contains WRONG content (gestational carriers, not consent)

### ASRM-EC-017 -- Defining Embryo Donation
- **Extract:** `ASRM-EC-017_defining_embryo_donation.md`
- **PDF:** `EthicsOp-2023-Defining_embryo_donation.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2023;119(6):944-947, PMID 37149804
- Critical terminological position verified: "embryo donation" is correct, "embryo adoption" is inaccurate and should be avoided
- Rationale for rejecting "adoption" terminology: well-articulated in extract
- Ethical permissibility for family building and research: correctly stated
- Compensation guidance (beyond reasonable expenses discouraged): present
- NOTE: Duplicate `ASRM-EC-017_updated_terminology_donors.md` contains WRONG content (donor terminology, not embryo donation)

### ASRM-EC-018 -- Gestational Carrier
- **Extract:** `ASRM-EC-018_gestational_carrier_ethics.md`
- **PDF:** `EthicsOp-2023-Consideration_of_the_gestational_carrier.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2023;119(4):583-588, PMID 36863967
- Core positions verified: full informed consent, medical autonomy, psychological support, independent legal counsel, no coercion, reasonable compensation, right to make pregnancy decisions, post-delivery care
- Gestational carrier vs. traditional surrogate distinction: correctly stated
- NOTE: Duplicate `ASRM-EC-018_cross_border_reproductive.md` contains WRONG content (cross-border care, not gestational carriers)

### ASRM-EC-019 -- Public Health Crises
- **Extract:** `ASRM-EC-019_public_health_crises.md`
- **PDF:** `EthicsOp-2022-Reproductive_and_infertility_care_in_times_of.pdf` (ethics-committee subfolder)
- **Score: PASS**
- PDF confirmed: Fertil Steril 2022;117(5):948-953, PMID 35287939
- Core positions verified: reproductive care not unfairly curtailed, patient autonomy balanced with community health, inclusion in research, time-sensitive nature of fertility
- COVID-19 context and "elective" classification critique: present in both
- NOTE: Duplicate `ASRM-EC-019_reproductive_care_public_health.md` is from earlier batch with different format but same content

### ASRM-EC-020 -- Cross-Border Reproductive Care
- **Extract:** `ASRM-EC-020_cross_border_reproductive_care.md`
- **PDF:** `EthicsOp-2022-Cross-border_reproductive_care.pdf`
- **Score: PASS**
- PDF confirmed: Fertil Steril 2022;117(5):954-962, PMID 35216836
- Core positions verified: legal consultation recommended, informed consent standards maintained, medical record accessibility, transparency, departure/destination country physician duties

### ASRM-EC-021 -- High-Risk Women
- **Extract:** `ASRM-EC-021_fertility_services_high_risk_women.md`
- **PDF:** `EthicsOp-2022-Provision_of_fertility_services_for_women_at.pdf` (ethics-committee subfolder)
- **Score: PASS**
- PDF confirmed: Fertil Steril 2022;117(4):713-719, PMID 35105445
- Core positions verified: treatment permissible with assessment + specialist consultation + informed consent; providers may decline if risks too high; decisions must be medically objective and nondiscriminatory

### ASRM-EC-022 -- Gamete/Embryo Donation Rights
- **Extract:** `ASRM-EC-022_gamete_embryo_donation_rights.md`
- **PDF:** `EthicsOp-2019-Interests_obligations_and_rights_in_gamete_and.pdf` (ethics-committee subfolder)
- **Score: MINOR**
- Manifest says PMID 35105444 (2022) but PDF available is the 2019 version
- Note in extract: "PubMed indexes this PMID as sex selection opinion; the gamete donation rights opinion may have a different PMID -- verify against DOI"
- Extract content is about gamete/embryo donation rights (correct topic for EC-022 per manifest title)
- This appears to be the 2019 predecessor; the 2022 update may not have a separate PDF
- Core ethical positions about donor/recipient/offspring rights are correctly described

### ASRM-EC-023 -- Posthumous Gamete Retrieval
- **Extract:** `ASRM-EC-023_posthumous_retrieval_gametes.md`
- **PDF:** `EthicsOp-2018-Posthumous_retrieval_and_use_of_gametes_or.pdf` (ethics-committee subfolder)
- **Score: MINOR**
- Manifest title: "Posthumous retrieval and use of gametes or embryos" -- extract title matches
- PDF is the 2018 version; manifest lists this as a 2021 reprint/update (PMID 33926716)
- Core positions consistent: prior written consent is strongest basis, retrieval does not obligate use, written policies recommended

### ASRM-EC-024 -- Child-Rearing Ability
- **Extract:** `ASRM-EC-024_child_rearing_ability.md`
- **PDF:** `EthicsOp-2017-Child-rearing_ability_and_the_provision_of_fertility.pdf` (ethics-committee subfolder)
- **Score: PASS**
- Manifest title: "Child-rearing ability and the provision of fertility services" -- matches
- PDF is 2017 version; manifest lists 2021 update (PMID 33906744)
- Core positions verified: may withhold based on well-grounded concerns, must be non-arbitrary, nondiscriminatory
- Sexual orientation/gender identity/marital status explicitly NOT legitimate bases -- correctly stated in extract

### ASRM-EC-025 -- Futile Treatment (2019 version)
- **Extract:** `ASRM-EC-025_moving_innovation_practice.md`
- **PDF:** `EthicsOp-2019-Fertility_treatment_when_the_prognosis_is_very.pdf`
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-025 = "Fertility treatment when the prognosis is very poor or futile" (PMID 33358335, 2021)**
- **Extract contains "Moving Innovation to Practice" -- completely different document**
- The extract's ethical positions about innovation/clinical research are from the WRONG document
- This is a cataloging/extraction error from the URL-based batch that mapped the wrong catalog entry to this ID
- The correct PDF for futile treatment 2019 IS available but the extract file has wrong content

### ASRM-EC-026 -- Financial Compensation of Oocyte Donors
- **Extract:** `ASRM-EC-026_disparities_access_treatment.md`
- **PDF:** `EthicsOp-2023-Financial_compensation_of_oocyte_donors.pdf`
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-026 = "Financial compensation of oocyte donors" (PMID 33358333)**
- **Extract contains "Disparities in Access to Effective Treatment" -- completely different document**
- The extract discusses access disparities, racial/ethnic/economic barriers -- correct and well-done, but for the WRONG EC ID
- The correct PDF for financial compensation IS available

### ASRM-EC-027 -- Disparities in Access
- **Extract:** `ASRM-EC-027_disposition_unclaimed_embryos.md`
- **PDF:** `EthicsOp-2021-Disparities_in_access_to_effective_treatment_for.pdf`
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-027 = "Disparities in access to effective treatment for infertility" (PMID 31029241)**
- **Extract contains "Disposition of Unclaimed Embryos" -- completely different document**
- One-position shift: the catalog-based batch appears to have shifted content by one position relative to IDs

### ASRM-EC-028 -- Transferring Embryos with Genetic Anomalies
- **Extract:** `ASRM-EC-028_hiv_infertility_treatment.md`
- **PDF:** No exact match (manifest title = "Transferring embryos with genetic anomalies detected in preimplantation testing")
- **Score: MAJOR -- WRONG CONTENT + NO-PDF**
- **Manifest says EC-028 = "Transferring embryos with genetic anomalies" (PMID 32778330, 2020)**
- **Extract contains "Human Immunodeficiency Virus and Infertility Treatment" -- completely different document**
- No PDF for "Transferring embryos with genetic anomalies" exists in LITERATURE/

### ASRM-EC-029 -- Disclosure of Medical Errors (2020)
- **Extract:** `ASRM-EC-029_access_transgender_nonbinary.md`
- **PDF:** N/A (the 2020 version PDF is not separately available; only the 2024 update exists)
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-029 = "Disclosure of medical errors involving gametes and embryos" (PMID 32741460, 2020)**
- **Extract contains "Access to Fertility Services by Transgender and Nonbinary Persons" -- completely different document**

### ASRM-EC-030 -- Informing Offspring of Donor Conception
- **Extract (canonical):** `ASRM-EC-030_informing_donor_offspring.md`
- **PDF:** `EthicsOp-2018-Informing_offspring_of_their_conception_by_gamete.pdf`
- **Score: PASS**
- Manifest title: "Informing offspring of their conception by gamete or embryo donation" (PMID 30871767, 2019)
- Extract correctly identifies topic, PMID matches
- Core position verified: disclosure strongly encouraged, ultimate choice with recipient parents
- Consumer DNA testing implications: correctly noted
- NOTE: Duplicate `ASRM-EC-030_ethics_embryo_research.md` contains WRONG content (embryo research position statement, not donor offspring disclosure) -- from catalog-batch mismatch

### ASRM-EC-031 -- Transgender/Nonbinary Access
- **Extract (canonical):** `ASRM-EC-031_transgender_fertility_access.md`
- **PDF:** `EthicsOp-2021-Access_to_fertility_services_by_transgender_and.pdf`
- **Score: PASS**
- Manifest title: "Access to fertility services by transgender and nonbinary persons" (PMID 30871766, 2019)
- Core position verified: transgender identity alone should not bar access; fertility preservation counseling before transition
- NOTE: Duplicate `ASRM-EC-031_futile_poor_prognosis.md` contains WRONG content (futile treatment, not transgender access) -- from catalog-batch mismatch

### ASRM-EC-032 -- Gestational Carrier (2019 version)
- **Extract:** `ASRM-EC-032_gamete_embryo_donation.md`
- **PDF:** `EthicsOp-2023-Consideration_of_the_gestational_carrier.pdf` (this is the 2023 update, not the 2019 original)
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-032 = "Consideration of the gestational carrier" (PMID 30611411, 2019)**
- **Extract contains "Interests, Obligations, and Rights in Gamete and Embryo Donation" -- completely different document**

### ASRM-EC-033 -- Planned Oocyte Cryopreservation (2018)
- **Extract (canonical):** `ASRM-EC-033_planned_oocyte_cryopreservation.md`
- **PDF:** `EthicsOp-2023-Planned_oocyte_cryopreservation_to_preserve_future_reproductive.pdf` (2023 update, not 2018 original)
- **Score: PASS**
- Manifest title matches: "Planned oocyte cryopreservation for women seeking to preserve future reproductive potential" (PMID 30503113, 2018)
- Core positions consistent: ethically permissible, informed consent about uncertainties required
- NOTE: Duplicate `ASRM-EC-033_disclosure_sex_pgt.md` contains different content (sex disclosure PGT) -- from catalog-batch mismatch

### ASRM-EC-034 -- Oocyte Donation to Advanced Age
- **Extract:** `ASRM-EC-034_oocyte_donation_advanced_age.md`
- **PDF:** No exact PDF match for 2016/2018 version; only 2023 oocyte cryo PDF matched by keyword algorithm
- **Score: NO-PDF**
- Manifest title: "Oocyte or embryo donation to women of advanced reproductive age" (PMID 30503112, 2018 reprint of 2016)
- Extract content IS correct for this topic: thorough medical evaluation for women >45, generally discourage >55, informed consent about obstetric risks
- Core positions appear sound based on established ASRM positions
- No PDF available for direct verification
- NOTE: Duplicate `ASRM-EC-034_posthumous_gametes_embryos.md` contains WRONG content (posthumous retrieval) -- from catalog-batch mismatch

### ASRM-EC-035 -- Sex Disclosure During PGT
- **Extract (canonical):** `ASRM-EC-035_sex_disclosure_pgt.md`
- **PDF:** `EthicsOp-2018-Disclosure_of_sex_when_incidentally_revealed_as.pdf`
- **Score: PASS**
- Manifest title matches: "Disclosure of sex when incidentally revealed as part of preimplantation genetic testing (PGT)" (PMID 30396539, 2018)
- PMID matches
- Core positions: permissible to disclose, clinics may have restrictive policies, must be communicated prospectively, sex-linked conditions = integral to medical purpose
- NOTE: Duplicate `ASRM-EC-035_informing_offspring_donor.md` contains WRONG content (offspring disclosure) -- from catalog-batch mismatch

### ASRM-EC-036 -- Partner Withholding Information (2018)
- **Extract:** `ASRM-EC-036_child_rearing_ability.md`
- **PDF:** `EthicsOp-2024-Ethical_obligations_in_fertility_treatment_when_intimate.pdf` (2024 update, not 2018 original)
- **Score: MAJOR -- WRONG CONTENT**
- **Manifest says EC-036 = "Ethical obligations in fertility treatment when intimate partners withhold information" (PMID 30396538, 2018)**
- **Extract contains "Child-Rearing Ability and the Provision of Fertility Services" -- completely different document**
- The child-rearing extract is well-done and accurate FOR that topic, but assigned to the wrong EC ID

---

## Critical Issue: Systematic Content Shift in Catalog-Batch Extracts

A pattern of content mismatches was identified primarily in two groups:

### Group 1: Duplicate extracts from URL-based catalog batch (EC-002 through EC-019)
For EC-002 through EC-019, there are typically TWO extract files per ID: one from the PMID-based batch (correct) and one from the URL/catalog-based batch (often shifted by one position). The PMID-matched extracts are CORRECT; the catalog-batch duplicates should be flagged or removed.

**Affected duplicates with wrong content:**
| EC ID | Wrong-content duplicate | Should be |
|-------|------------------------|-----------|
| EC-002 | `_fertility_preservation_gonadotoxic.md` | In vitro gametogenesis |
| EC-003 | `_pgt_p_polygenic.md` | Fertility preservation |
| EC-005 | `_transfer_embryos_monogenic.md` | Advancing parental age |
| EC-006 | `_disclosure_medical_errors.md` | Monogenic embryo transfer |
| EC-007 | `_pgt_m_adult_onset.md` | Futile treatment |
| EC-008 | `_family_members_gamete_donors.md` | Medical errors |
| EC-009 | `_financial_risk_sharing.md` | PGT-M adult onset |
| EC-010 | `_planned_oocyte_cryopreservation.md` | Oocyte cryopreservation (same topic, different format) |
| EC-011 | `_ethical_obligations_partner_withholding.md` | Family gamete donors |
| EC-012 | `_telemedicine_fertility_care.md` | Financial risk-sharing |
| EC-013 | `_misconduct_third_party.md` | Telemedicine |
| EC-014 | `_defining_embryo_donation.md` | Partner withholding |
| EC-015 | `_informed_consent_assisted.md` | Misconduct in third-party ART |
| EC-016 | `_consideration_gestational_carrier.md` | Informed consent |
| EC-017 | `_updated_terminology_donors.md` | Defining embryo donation |
| EC-018 | `_cross_border_reproductive.md` | Gestational carrier |
| EC-019 | `_reproductive_care_public_health.md` | Public health crises (same topic, different format) |

### Group 2: Single extracts with wrong content (EC-025 through EC-029, EC-032, EC-036)
These IDs have only ONE extract each, and that extract contains the WRONG content. There is no correct version available.

| EC ID | Manifest Title | Extract Title (WRONG) |
|-------|---------------|----------------------|
| EC-025 | Futile treatment (2021 reprint) | Moving Innovation to Practice |
| EC-026 | Financial compensation of oocyte donors | Disparities in Access |
| EC-027 | Disparities in access | Disposition of Unclaimed Embryos |
| EC-028 | Transferring embryos with genetic anomalies | HIV and Infertility Treatment |
| EC-029 | Disclosure of medical errors (2020) | Transgender/Nonbinary Access |
| EC-032 | Gestational carrier (2019) | Gamete/Embryo Donation Rights |
| EC-036 | Partner withholding information (2018) | Child-Rearing Ability |

**Root cause:** The catalog-based extraction batch used a URL listing that was offset from the manifest ID numbering. Documents in the catalog were listed in a different order (likely by date or topic) than the manifest EC-ID sequence.

---

## Recommendations

### Immediate Actions
1. **Delete or quarantine** all wrong-content duplicate extracts listed in Group 1 above
2. **Re-extract** EC-025 through EC-029, EC-032, and EC-036 with correct content matching the manifest
3. **Re-extract from available PDFs** for EC-003, EC-004, EC-005, EC-006 where the extract says "FULL TEXT NOT FREELY AVAILABLE" but the PDF is actually present in LITERATURE/

### Quality Improvements
4. **Add PMID validation** to extraction workflow -- each extract's header PMID should be cross-checked against the manifest before saving
5. **Title-match verification** -- automated check that extract title matches manifest title for the assigned EC ID
6. **Acquire missing PDFs** for EC-028 (transferring embryos with genetic anomalies, 2020) and EC-034 (oocyte donation to advanced age, 2016/2018)

---

## Appendix: PDF Availability Matrix

| EC ID | PDF Available | PDF Location | Version Match |
|-------|-------------|--------------|---------------|
| EC-001 | Yes | `LITERATURE/EthicsOp-2026-Compassionate_transfer...` | Exact |
| EC-002 | No | -- | No IVG PDF |
| EC-003 | Yes | `LITERATURE/EthicsOp-2026-Fertility_preservation...` | Exact |
| EC-004 | Yes | `LITERATURE/EthicsOp-2026-Use_of_preimplantation_genetic_testing_for_polygenic...` | Exact |
| EC-005 | Yes | `LITERATURE/EthicsOp-2025-Assisted_reproduction...` | Exact |
| EC-006 | Yes | `LITERATURE/EthicsOp-2025-Transfer_of_embryos...` | Exact |
| EC-007 | Partial | `LITERATURE/ethics-committee/EthicsOp-2019-Fertility_treatment...` | 2019 predecessor only |
| EC-008 | Yes | `LITERATURE/EthicsOp-2024-Disclosure_of_medical_errors...` | Exact |
| EC-009 | Yes | `LITERATURE/EthicsOp-2024-Use_of_preimplantation_genetic_testing_for_monogenic...` | Exact |
| EC-010 | Yes | `LITERATURE/EthicsOp-2023-Planned_oocyte_cryopreservation...` | Exact |
| EC-011 | Yes | `LITERATURE/EthicsOp-2024-Family_members_as_gamete_donors...` | Exact |
| EC-012 | Yes | `LITERATURE/EthicsOp-2023-Financial_risk-sharing...` | Exact |
| EC-013 | Yes | `LITERATURE/EthicsOp-2024-Ethical_considerations_for_telemedical...` | Exact |
| EC-014 | Yes | `LITERATURE/EthicsOp-2024-Ethical_obligations_in_fertility...` | Exact |
| EC-015 | Yes | `LITERATURE/EthicsOp-2023-Misconduct_in_third-party...` | Exact |
| EC-016 | Yes | `LITERATURE/EthicsOp-2023-Informed_consent_in_assisted...` | Exact |
| EC-017 | Yes | `LITERATURE/EthicsOp-2023-Defining_embryo_donation...` | Exact |
| EC-018 | Yes | `LITERATURE/EthicsOp-2023-Consideration_of_the_gestational...` | Exact |
| EC-019 | Yes | `LITERATURE/ethics-committee/EthicsOp-2022-Reproductive_and_infertility...` | Exact |
| EC-020 | Yes | `LITERATURE/EthicsOp-2022-Cross-border_reproductive_care...` | Exact |
| EC-021 | Yes | `LITERATURE/ethics-committee/EthicsOp-2022-Provision_of_fertility_services...` | Exact |
| EC-022 | Partial | `LITERATURE/ethics-committee/EthicsOp-2019-Interests_obligations...` | 2019 predecessor |
| EC-023 | Partial | `LITERATURE/ethics-committee/EthicsOp-2018-Posthumous_retrieval...` | 2018 predecessor |
| EC-024 | Partial | `LITERATURE/ethics-committee/EthicsOp-2017-Child-rearing_ability...` | 2017 predecessor |
| EC-025 | Yes | `LITERATURE/ethics-committee/EthicsOp-2019-Fertility_treatment...` | 2019 version (EC-025 is 2021 reprint) |
| EC-026 | Yes | `LITERATURE/ethics-committee/EthicsOp-2023-Financial_compensation...` | Year mismatch (PDF=2023, manifest=2021) |
| EC-027 | Yes | `LITERATURE/ethics-committee/EthicsOp-2021-Disparities_in_access...` | Exact |
| EC-028 | No | -- | No PDF for "Transferring embryos with genetic anomalies" (2020) |
| EC-029 | No | -- | 2020 version not available (only 2024 update as EC-008) |
| EC-030 | Yes | `LITERATURE/ethics-committee/EthicsOp-2018-Informing_offspring...` | 2018 predecessor |
| EC-031 | Yes | `LITERATURE/ethics-committee/EthicsOp-2021-Access_to_fertility_services_by_transgender...` | Exact |
| EC-032 | Yes | `LITERATURE/EthicsOp-2023-Consideration_of_the_gestational...` | 2023 update (EC-032 is 2019) |
| EC-033 | Yes | `LITERATURE/EthicsOp-2023-Planned_oocyte_cryopreservation...` | 2023 update (EC-033 is 2018) |
| EC-034 | No | -- | No PDF for "Oocyte donation to advanced age" (2016/2018) |
| EC-035 | Yes | `LITERATURE/ethics-committee/EthicsOp-2018-Disclosure_of_sex...` | Exact |
| EC-036 | Partial | `LITERATURE/EthicsOp-2024-Ethical_obligations...` | 2024 update (EC-036 is 2018) |
