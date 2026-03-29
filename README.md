# The Stim Room for the REI Boards

A comprehensive, interactive study application for **Reproductive Endocrinology and Infertility (REI) fellowship board preparation** (ABOG subspecialty oral/certifying exam), built from systematic review of all current ASRM (American Society for Reproductive Medicine) practice committee documents and ethics committee opinions.

**Single-file HTML application** — open `ASRM_STUDY_GUIDE.html` in any browser. No server, no dependencies, no installation.

## What's Inside

| Content | Count | Description |
|---------|-------|-------------|
| Flashcards | 572 | Expert-level Q&A across 13 card types, with mechanistic explanations, board traps, edge cases, and distractors |
| Topic Summaries | 200 | 800-1500 word deep-dives per clinical subdomain, with comparison tables, Know Cold items, and Board Trap callouts |
| Interactive Tutorials | 50 | Step-by-step walkthroughs with checkpoints, branching scenarios, and progressive disclosure |
| Key Numbers | 313 | Searchable clinical cutoffs and thresholds with source citations |
| Glossary | 86 | ASRM-sourced definitions |
| Citations | 116 | Full ASRM document catalog with summaries |

### 15 ABOG Domains Covered

1. Infertility Evaluation & Management
2. ART (IVF, ICSI, PGT, Cryopreservation)
3. PCOS
4. Endometriosis
5. Diminished Ovarian Reserve & Ovarian Aging
6. Male Factor Infertility
7. Recurrent Pregnancy Loss
8. Reproductive Genetics & PGT
9. Fertility Preservation (Oncology & Social)
10. Reproductive Surgery & Uterine Anomalies
11. Third-Party Reproduction (Donor, Surrogacy)
12. OHSS & ART Complications
13. Reproductive Endocrinology Fundamentals
14. Ethics in REI
15. Practice Management & Laboratory Standards

## Study Modes

### Flashcards
Spaced-repetition (SM-2 algorithm) with domain and card-type filtering. Enhanced card backs show:
- **Evidence grades** (A/B/C color-coded badges)
- **Mechanism** — pathophysiology/pharmacology explanations
- **Board Trap** — common exam mistakes and why they're wrong
- **Edge Cases** — exceptions and atypical presentations
- **Distractors** — board-style wrong answers with explanations
- **Cross-links** to related cards and key numbers

**13 card types:** clinical vignette, numbers, management, recall, not recommended, yes/no decision, edge case, guideline evolution, pathophysiology, differential, multi-step, complication management, algorithm.

### Quiz Mode
Board-style MCQ with substantive explanations. Filter by domain.

### Speed Drill
5-minute timed key numbers recall.

### Detailed Study — "The Reading Room"
200 long-form topic summaries organized by domain (~13 per domain). Each includes:
- Structured sections with clinical algorithms and evidence hierarchies
- **Comparison tables** (e.g., 3 PCOS diagnostic criteria, STRAW+10 stages, MAC classification)
- **Know Cold for Boards** — highlighted must-memorize items (amber callouts)
- **Board Traps** — common misconceptions with corrections (red callouts)
- Cross-links to flashcards and key numbers
- Bookmarks (localStorage)

### Tutor Mode — "The Tutorial Hall"
50 interactive tutorials with progressive disclosure (Basic -> Intermediate -> Advanced):
- **Teach** steps — expert-level content (250-400 words)
- **Checkpoint** steps — question before reveal (self-assessment)
- **Scenario** steps — "What if?" branching with optimal/suboptimal feedback
- **Reveal** steps — comparison tables with progressive disclosure
- **Summary** steps — key takeaways with linked test cards

### Reference Tools
- **Key Numbers** — 313 searchable cutoffs/thresholds with source citations
- **Glossary** — A-Z filterable definitions
- **Citations** — 116 ASRM documents browsable by domain
- **Progress** — Mastery tracking, streak counter, domain breakdown

## Source Material

All content is derived from **109 current ASRM documents** (73 practice committee + 36 ethics committee), systematically extracted and verified:

- **188 structured extracts** in `EXTRACTS/` — each document's key recommendations, clinical pearls, definitions, and seminal references
- **ASRM Intelligence Database** (`ASRM_INTELLIGENCE_DB.md`) — 2,816-line board study reference organized by ABOG domain
- **982 seminal paper citations** cataloged in `SEMINAL_PAPERS/manifest.md`, ranked by frequency across guidelines

### Verification

Every clinical number, recommendation, and cross-reference has been programmatically verified against source text:
- Phase 1: 3 extraction verification reports (99%+ accuracy)
- Phase 2: 30-card spot-check with source text side-by-side (30/30 confirmed)
- Phase 5: Full cross-reference verification across all 572 cards, 121 topics, and 45 tutorials (843 issues found and repaired programmatically; 1 remaining = D12 coverage gap)
- Phase 7: Browser testing of all 11 views (0 JS errors)

See `VERIFICATION/` for detailed reports.

## Build & Rebuild

The study guide is a single HTML file with all data embedded. To rebuild after modifying any JSON data files:

```bash
cp _template.html ASRM_STUDY_GUIDE.html && node _build_study_guide.js
```

**Requirements:** Node.js (any recent version). No npm dependencies.

### Data Files

| File(s) | Content |
|---------|---------|
| `_cards_upgraded_{A-E}.json` | 402 expert-upgraded flashcards |
| `_cards_new_{A-E}.json` | 170 new expert flashcards |
| `_ts_D*_all.json` (9 files) | 121 topic summaries |
| `_tut_D*.json` (3 files) | 45 interactive tutorials |
| `_key_numbers.json` | 313 clinical cutoffs |
| `_definitions.json` | 86 glossary definitions |
| `_citations.json` | 116 ASRM document citations |
| `_template.html` | HTML/CSS/JS template (no data) |
| `_build_study_guide.js` | Build script |

### Tooling

| Script | Purpose |
|--------|---------|
| `_build_study_guide.js` | Loads all JSON, deduplicates, injects into HTML template |
| `_verify_all.js` | Full cross-reference and structural verification |
| `_repair_all.js` | Programmatic repair of schema drift and cross-reference issues |

## Design

- **Fonts:** Literata (serif display/reading), Figtree (sans body), Space Mono (mono/numbers)
- **Dark mode:** #0d1117 deep background, #d4a574 brass accents, #58a6ff blue citations
- **Light mode:** #f8f6f1 cream background, #a07030 brass, #0969da blue
- **Callout styling:** Amber (Know Cold), Red (Board Trap), Teal (Mechanism), Purple (Edge Case)
- **Evidence badges:** Green (A), Blue (B), Gray (C)
- **Theme toggle:** Persisted in localStorage
- **Keyboard shortcuts:** j/k (scroll topics), b (bookmark), r (reveal checkpoint)

## Accessing Source Documents

Source PDFs are not distributed in this repository due to copyright. All ASRM documents are **freely available** at [asrm.org](https://www.asrm.org/practice-guidance/practice-committee-documents/):

- **Practice Committee Documents:** https://www.asrm.org/practice-guidance/practice-committee-documents/
- **Ethics Committee Opinions:** https://www.asrm.org/practice-guidance/ethics-opinions/

Seminal papers can be accessed via PubMed using the PMIDs listed in `SEMINAL_PAPERS/manifest.md`.

The `_catalog_practice.json` and `_catalog_ethics.json` files contain confirmed direct URLs for every source document.

## Repository Structure

```
ASRM_STUDY_GUIDE.html          <- Open this in a browser
_template.html                  <- HTML/CSS/JS without data
_build_study_guide.js           <- Build script
_verify_all.js                  <- Verification script
_repair_all.js                  <- Repair script

_cards_upgraded_{A-E}.json      <- 402 expert flashcards
_cards_new_{A-E}.json           <- 170 new flashcards
_cards_batch_{1-5}.json         <- Original 402 cards (Phase 2, superseded)
_ts_D*_all.json                 <- 121 topic summaries (9 files)
_tut_D*.json                    <- 45 tutorials (3 files)
_key_numbers.json               <- 313 key numbers
_definitions.json               <- 86 definitions
_citations.json                 <- 116 ASRM citations

ASRM_INTELLIGENCE_DB.md         <- Board study reference (15 domains, 2816 lines)
ASRM_MANIFEST.json / .tsv       <- Master catalog of 148 ASRM documents
_catalog_practice.json           <- 73 practice document URLs
_catalog_ethics.json             <- 36 ethics opinion URLs
_catalog_pubmed.json             <- 458 PubMed records

EXTRACTS/                        <- 188 structured markdown extracts
SEMINAL_PAPERS/manifest.md       <- 982 citation manifest
VERIFICATION/                    <- Verification and spot-check reports
```

## License

This is a private educational resource. ASRM guidelines are the intellectual property of the American Society for Reproductive Medicine. This project contains structured summaries and study materials derived from those guidelines for personal board preparation use only.

## Author

Dr. Aleksandar Stanic-Kostic, MD — REI Faculty, Vice Chair for Research, UW-Madison OB/GYN

Built with Claude Code (Anthropic).
