# Reviewed content corrections (from v0.99.1)

Each JSON file in this folder is a packet of text corrections that has been applied to the data files with

```
node _apply_content_edits.js VERIFICATION/p20_edits/<packet>.json --write
```

Without `--write` the script only reports. Running a packet again changes nothing: a record whose correction is already in place is counted as done. The packets were applied in the order listed in `ORDER.txt`, and `node _replay_content_edits.js` rebuilds the data from the v0.99 files plus all packets and confirms that the result is identical to the data files in the repository.

## How a packet is made

1. **Flagged items.** The starting list is the set of findings that the December 2026 audit rated critical (241 across the 15 study domains).
2. **Author.** Each finding is checked against the text of the source document itself (ASRM committee documents including the 2026 editions, ESHRE guidelines, PubMed abstracts of the cited trials). Where the app is wrong, the author writes the smallest replacement that makes it right. Where the app's text is correct or defensible, the record says so and nothing changes.
3. **Two independent reviewers** (Codex and agy) challenge every record: was the original wrong, is the replacement right, is it the smallest change, is the level kept.
4. **Second round.** Each reviewer reads the other's objections and sources and gives a final position.
5. **Vetting.** Records the reviewers still dispute, and extra corrections that both reviewers proposed in identical words for passages the author had not touched, are checked once more against the source (from v0.99.2 by a fresh Codex run with a brief that tells it to reject anything that is only a gain in precision). Extra corrections proposed by one reviewer only are set aside for a later round.
6. **Editor.** What both reviewers accept is applied. The vetting result is followed unless the editor overrules it, and the reason is recorded in the record's `review.note`.

Rules applied throughout: only errors are corrected; well-written, mostly correct text is left alone; questions stay at the level of a senior REI fellow and explanations at the level of a senior REI physician; every fact in a replacement has a quoted source.

## Record fields

| Field | Meaning |
|---|---|
| `finding` | Audit finding the record answers (for example `D02-F009`), or `review:M12` for a correction raised during review and accepted at vetting |
| `asset` | ID of the card, topic, tutorial, key number or definition |
| `old`, `new` | Text replaced and its replacement, as applied. `op: "set"` records change a true/false flag instead |
| `authorNew` | The author's first draft, kept when the applied text differs from it |
| `why`, `source` | The reason and the passage it rests on. `source.file` names the source text in the reviewers' working set; the documents themselves are not in this repository |
| `apply: false` | Considered and not changed |
| `review` | Each reviewer's verdict by round (`ACCEPT`, `AMEND`, `REJECT`), the decision, and a note where the decision needed one |

## Packets

| Packet | Version | Subject | Applied | Not applied |
|---|---|---|---|---|
| `P1_trigger.json` | v0.99.1 | A trial result (OHSS 5% vs. 14%) was attributed to "dual trigger"; the ASRM guideline describes the trial as 1,500 IU hCG given 35 hours after a GnRH agonist trigger. Also: the OHSS tutorial now marks agonist trigger with freeze-all as the best answer for its high-risk patient. | 43 | 5 |
| `D04.json` | v0.99.2 | Endometriosis (17 findings). Pre-IVF GnRH agonist suppression is no longer presented as improving live birth (ESHRE 2022); the Marcoux and Parazzini trials, the IVF odds ratios and the registry comparison are stated in the right direction; the 4 cm endometrioma threshold is labelled historical; leuprolide add-back is limited to the 12 months the trial studied; the EFI least-function score is described correctly. | 95 | 16 |
| `D06.json` | v0.99.2 | Male factor (15 findings). CFTR offspring risk is now given as the chance of inheriting variants from both parents (25% or 50% with a carrier partner) with phenotype kept separate, and the tutorial scenario is recomputed genotype by genotype; Klinefelter offspring counseling, ICSI indications, Robertsonian segregation and oocyte meiosis corrected. | 70 | 5 |
| `D14.json` | v0.99.2 | Ethics (10 findings). Posthumous reproduction follows the 2026 opinion (no fixed retrieval window, no mandatory waiting period, partner's request only absent documented authorization); partner nondisclosure ("should decline", not "may refuse"); ESHRE conditional access includes cystic fibrosis; prenatal testing after PGT is "offered"; ovarian tissue cryopreservation is no longer experimental. | 40 | 3 |
| `D05.json` | v0.99.3 | Ovarian reserve and aging (12 findings). Gonadotropin doses above 300 IU/day are no longer taught as routine for low responders (ESHRE 2025); AMH and AFC are described as comparable predictors; the fertile window follows the 2022 ASRM opinion; Turner syndrome imaging, the ASRM position on maternal age, POSEIDON group 4 and the 21-hydroxylase statements corrected. | 48 | 8 |
| `D11.json` | v0.99.3 | Third-party reproduction (14 findings). Donor deferral periods follow the 2024 donation guidance; the family-history exclusion is stated for nondirected donors only (D11-023 re-keyed); cross-border care no longer imposes a verification duty on the US physician; unclaimed-embryo steps follow the 2021 opinion; the Cobo donor-oocyte trial is cited correctly. | 46 | 13 |
| `D07.json` | v0.99.4 | Recurrent pregnancy loss (23 findings). The domain now follows the 2026 ASRM opinion where it differs from the 2012 one: biochemical losses count toward the definition; miscarriage-tissue chromosome analysis comes first and other tests are selective; no inherited thrombophilia screen; levothyroxine after euploid or untested loss if TSH exceeds 4 mIU/L; prolactin only for symptoms. Antiphospholipid testing, classification and treatment are separated; the septum is described as muscular and incised, not resected; ESHRE's progesterone statement is conditional and limited to three or more losses with bleeding; PROMISE, PRISM and ALIFE2 are reported correctly; the 83.2% septum figure is attributed to Grimbizis 2001. Five cards re-keyed (D07-001, -002, -024, -034, -035). | 270 | 23 |
| `D10.json` | v0.99.5 | Reproductive surgery and uterine anomalies (15 findings). Bicornuate uterus defined by the external fundal indentation; renal imaging recommended for agenesis and unilateral obstructed anomalies, not for every anomaly; 3D ultrasound first-line and MRI no longer "definitive"; septum incision offered by shared decision; hCG minimum rise, methotrexate stopping rule, pessary and progesterone trial names and results, hysteroscopic fluid limit; MAC 2021 categories no longer numbered. | 65 | 4 |
| `D01.json` | v0.99.5 | Infertility evaluation (16 findings). Obstructive versus non-obstructive azoospermia; genetic-testing thresholds follow the 2024 AUA/ASRM amendment (karyotype below 5 million/mL, Y-microdeletion at 1 million/mL or less, with clinical findings); the FASTT trial arms and the denominators of pregnancy and live-birth rates; gonadotropin cycle cancellation; euploid-miscarriage fractions; clomiphene exposure (avoid more than 10 cycles); right varicocele; thyroid management in recurrent pregnancy loss per the 2026 opinion. | 120 | 27 |
| `D09.json` | v0.99.6 | Fertility preservation (16 findings). Ovarian tissue transplantation rates use the right denominators; leukemia tissue was banked in remission before conditioning; the interval before attempting pregnancy (at least 12 months) is separated from semen testing (12, preferably 24 months); oocyte-number targets and per-oocyte efficiency follow the ASRM guideline; Turner syndrome keys follow the 2024 guideline; uterine transposition indication; PROMISE-GIM6 statistics; wrong PubMed IDs inside topic text corrected. | 130 | 8 |
| `D08.json` | v0.99.6 | Genetics and PGT (20 findings). STAR and the Yan trial reported by their actual endpoints; registry associations no longer stated as causal harm; the mosaic-transfer key rebuilt from the ASRM table; prenatal testing "offered"; Huntington disease: exclusion versus direct nondisclosure testing separated, repeat thresholds corrected; HLA matching and sickle-cell embryo yield recomputed; PGT-SR versus natural conception uses the 2026 figures with their denominators. | 134 | 18 |
| `D13.json` | v0.99.7 | Reproductive endocrinology fundamentals (19 findings). Known factor V Leiden is a contraindication to combined hormonal contraception (US MEC category 4) and the invented risk arithmetic is removed; the fertile window follows the 2022 ASRM opinion; euploid-miscarriage fractions; MRI criteria and prolactin thresholds for prolactinoma; subclinical hypothyroidism defined by the applicable reference limit; CAIS versus MRKH and Swyer syndrome anatomy; the levothyroxine trials are named and reported correctly. | 78 | 9 |
| `D15.json` | v0.99.7 | Practice and laboratory standards (12 findings). CLIA: andrology and endocrine testing are covered and embryology is not, with complexity by test, not by laboratory; CPT Category III codes track emerging services and do not make ovarian tissue cryopreservation experimental; donor testing panel (hepatitis C antibody and NAT; syphilis screening method), quarantine and retest interval; Maribor and Vienna figures are stated as proposals, not minimums; assisted hatching is coded once per cycle. | 84 | 8 |
| `D12.json` | v0.99.8 | OHSS and complications of ART (22 findings). LH below 15 IU/L is a post-trigger response measure, not a trigger-day risk factor; follitropin delta dosing and its trial endpoints; severe versus critical OHSS features and the order of resuscitation; race is described as a risk marker in registry data, not a dosing rule; the Davies birth-defect statistics recomputed from the paper; methotrexate in heterotopic pregnancy; cancer counselling follows the 2024 guideline; cancellation thresholds in ovulation induction. | 100 | 17 |
| `D03.json` | v0.99.8 | PCOS (18 findings; drafted by Codex, reviewed by agy and a separate Codex run). The 2023 international guideline replaces the 2012 consensus where they differ: miscarriage risk is increased compared with women without PCOS; GLP-1 agonists may be used for weight management; adolescent criteria; metformin is not for OHSS prevention in antagonist cycles; letrozole versus clomiphene results stated by endpoint; the OHSS tutorial no longer offers a dual trigger to the high-risk patient. | 90 | 4 |
| `D02.json` | v0.99.9 | ART (12 findings; drafted by Codex, reviewed by agy and a separate Codex run). STAR and the Yan trial reported by their endpoints; PGT adoption figures cover all PGT; prenatal testing after mosaic transfer is offered and the mosaic ranking follows the ASRM table; blastocyst versus cleavage-stage live birth is the pooled estimate; the live-birth comparison and monozygotic-twin rates are no longer reversed; Davies malformation figures; Y-deletion inheritance; heterotopic pregnancy; the ASRM embryo-transfer table and "favorable prognosis" criteria; 5T penetrance rises with TG12 or TG13. | 111 | 18 |
| `S2.json` | v0.99.10 | Second pass, all domains. Passages that both reviewers independently wanted corrected but worded differently, vetted one by one. Examples: IVF is third-line for anovulatory PCOS (2023 guideline); Turner syndrome mortality "1% or higher"; closure-site adhesion figures; mannitol is not a hypotonic distension medium; hepatitis C donor testing; several trial descriptions. | 122 | 12 |
| `O1.json` | v0.99.11 | Five decisions of the owner on points the editor had held (2027-01-01), drafted by Codex, reviewed by agy and a separate Codex run. Triptorelin 0.4 mg restored in the n=190 trial regimen (as ASRM prints it); one "Edition note" on 13 recurrent-pregnancy-loss cards saying what the 2012 opinion taught; the 14-day rule taught as the traditional limit with the 2016 and 2021 ISSCR positions, and no longer attributed to ASRM, whose 2020 statement does not mention it; "pregnancy category X" attributed to the ASRM 2021 obesity opinion, with the FDA's 2015 retirement of letter categories and current label advice; radiation thresholds kept, given their real sources in place of an ASRM label, with Wallace's age-dependent sterilising doses added. | 103 | 4 |
| `run _repair_p21_pmos.js` | v0.99.12 | Not a packet: a repair script, listed in `ORDER.txt` so that the replay runs it at this point. By the owner's decision (2027-01-01) polycystic ovary syndrome (PCOS) is renamed polyendocrine metabolic ovarian syndrome (PMOS) in the app's own text, with "(formerly PCOS)" once in each item. Published titles, citation labels, trial, society and instrument names, quotations, and "polycystic ovarian morphology" are left as they are. Codex and agy each read all 807 changes of a first version; their findings changed the script's rules, and a second Codex run read the final output. | 801 text values in 174 items | - |

## What was proposed and not applied

`not_applied.json` lists 610 corrections that reviewers proposed and that were not applied and not judged wrong:

| Status | Count | Meaning |
|---|---|---|
| one reviewer only; not vetted | 353 | Proposed by Codex or by agy alone for a passage outside the flagged findings. Never checked by anyone else. |
| deferred at vetting | 138 | The passage may be wrong, but the governing document was not on hand (drug labels, ACOG and Endocrine Society guidelines, FDA rules, the ISSCR guidelines), or the fix would rebuild a quiz item. |
| left to another packet | 72 | Vetting found that another domain's packet owned the passage. Not re-checked afterwards. |
| held by the editor | 47 | Accepted at vetting and held back: see Open points. |

These are leads for a later round, not established errors.

## Open points

- **GLP-1 drugs and pregnancy.** Decided by the owner (2027-01-01) and carried out in `O1.json`: the "category X" wording is kept as the ASRM 2021 obesity opinion's, with the FDA's retirement of letter categories (2015) and the current label advice added.

- **Radiation thresholds (fertility preservation).** Decided by the owner (2027-01-01) and carried out in `O1.json`: the classic figures are kept as approximate teaching figures, each with the source that states it in place of the ASRM label, and Wallace's modelled sterilising doses by age are added. The adult 6 Gy figure is now worded as the source words it (high infertility risk at 6 Gy or more of pelvic radiation). One figure has no collected source and was left as it is: temporary oligospermia at 0.1-0.5 Gy (TS-D09-08).

- **Myomectomy-to-conception interval (D10-032).** The card advises 3-6 months. Reviewers argued that no minimum interval is established. Decided by the owner (2027-01-01): the card stays as it is.

- **Recurrent pregnancy loss and the 2026 opinion.** `D07.json` is released on its own (v0.99.4) because it changes what the domain teaches wherever ASRM's 2026 opinion departs from the 2012 one. Decided by the owner (2027-01-01): the 2026 teaching stays, and `O1.json` adds an "Edition note" to 13 cards saying what the 2012 opinion taught on the point the card tests. The cards' citation chips still open the 2012 entry, which is flagged as superseded and links to the 2026 document.
- **D07-026** (heparin-induced thrombocytopenia in pregnancy) has no source in the working set. An unsupported sentence on catastrophic APS was deleted; the card otherwise stands and needs a hematology source.

- **The 14-day rule for embryo research.** Decided by the owner (2027-01-01) and carried out in `O1.json` after the ISSCR guidelines (2016, 2021, 2025) and the ASRM 2020 statement were read in full. The ASRM statement does not mention a 14-day limit; the knowledge-base note that said it did was wrong and has been rewritten.
- **Citation chips.** Packets change text only. Where a corrected passage now rests on a different document from the one its citation chip opens, the chip has not been changed yet.

- **Triptorelin dose in the n=190 trial (Elgindy 2018).** The ASRM guideline prints 0.4 mg. One reviewer quotes the trial's methods as 0.3 mg; the paper could not be opened to confirm. Decided by the owner (2027-01-01): the app gives 0.4 mg, as the guideline prints it (`O1.json`).
