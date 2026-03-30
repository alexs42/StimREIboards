# Stim Room for the Boards

**Version:** v0.81 (beta) | **Author:** Aleks S & the Agentic Swarm | **Inspired by a request from Liz R.**

> "remember to bring your towel when hitchhiking through the universe of REI boards"

A comprehensive, interactive study application for **Reproductive Endocrinology and Infertility (REI) fellowship board preparation** (ABOG subspecialty oral/certifying exam). Independently authored study notes and teaching syntheses informed by published ASRM guidelines and landmark literature.

**Single-file HTML application** — open `StimREIboards_v0_81.html` in any browser. No server, no dependencies, no installation.

## What's Inside

| Content | Count | Description |
|---------|-------|-------------|
| Flashcards | 572 | Expert-level Q&A across 13 card types, with mechanistic explanations, board traps, edge cases, and distractors |
| Topic Summaries | 200 | 800-1500 word deep-dives per clinical subdomain, with comparison tables, Know Cold items, and Board Trap callouts |
| Interactive Tutorials | 50 | Step-by-step walkthroughs with checkpoints, branching scenarios, and progressive disclosure |
| Key Numbers | 313 | Searchable clinical cutoffs and thresholds with source citations |
| Glossary | 86 | ASRM-sourced definitions |
| Citations | 115 | Full ASRM document catalog with summaries |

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

## Getting Started

On opening, you'll see a **title page** with license and legal information. Click **"Enter the Stim Room"** to reach the **Study Hub** — a dashboard with large tiles for each study mode. New users: click **"Take the Tour"** for a guided walkthrough of the UI.

## Study Modes

### Study Hub
Your home base. Nine study mode tiles with live stats (cards, mastered, streak, due). Below: all 15 ABOG domains with progress bars for quick access to domain-filtered flashcards.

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

Study notes are informed by published ASRM practice committee documents, ethics committee opinions, and landmark literature in reproductive medicine. Supporting reference files include:

- **188 knowledge base summaries** in `knowledgebase/` — independently authored notes on key recommendations, clinical pearls, definitions, and seminal references
- **Board study reference** (`ASRM_INTELLIGENCE_DB.md`) — 2,816-line teaching synthesis organized by ABOG domain
- **982 seminal paper citations** cataloged in `SEMINAL_PAPERS/manifest.md`, ranked by frequency across guidelines (with PubMed links where available)

### Verification

Structural cross-references and schema integrity are programmatically verified. Clinical content has been reviewed against source text in targeted passes but not exhaustively line-by-line:
- Phase 1: 3 extraction verification reports (99%+ accuracy)
- Phase 2: 30-card spot-check with source text side-by-side (30/30 confirmed)
- Phase 5: Full structural cross-reference verification across all 572 cards, 200 topics, and 50 tutorials (843 issues found and repaired programmatically)
- Phase 7: Browser testing of all views including splash, study hub, and guide (0 JS errors)
- Phase 11: CODEX clinical content review — 7 major findings corrected (RPL thyroid, POI diagnostic, OHSS freeze-all, oocyte counseling, endometriosis CI, citation layer, templated fields)

See `VERIFICATION/` for detailed reports.

## Build & Rebuild

The study guide is a single HTML file with all data embedded. To rebuild after modifying any JSON data files:

```bash
node _build_study_guide.js
```

**Requirements:** Node.js (any recent version). No npm dependencies.

### Data Files

| File(s) | Content |
|---------|---------|
| `_cards_upgraded_{A-E}.json` | 402 expert-upgraded flashcards |
| `_cards_new_{A-E}.json` | 170 new expert flashcards |
| `_ts_D*_all.json` (9 files) | 200 topic summaries |
| `_tut_D*.json` (3 files) | 50 interactive tutorials |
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
- **Keyboard shortcuts:** j/k (scroll topics), b (bookmark), r (reveal checkpoint), Space (flip card), 1-5 (rate card)
- **Splash page:** Title, license, legal disclaimer on every load
- **Study Hub:** 9 mode tiles with descriptions, stats bar, domain grid

## Accessing Source Documents

All ASRM documents are **freely available** at [asrm.org](https://www.asrm.org/practice-guidance/practice-committee-documents/):

- **Practice Committee Documents:** https://www.asrm.org/practice-guidance/practice-committee-documents/
- **Ethics Committee Opinions:** https://www.asrm.org/practice-guidance/ethics-opinions/

Seminal papers can be accessed via PubMed using the PMIDs listed in `SEMINAL_PAPERS/manifest.md`. The `_catalog_practice.json` and `_catalog_ethics.json` files contain confirmed direct URLs for every source document.

## Repository Structure

```
StimREIboards_v*.html            <- Open this in a browser (versioned)
_template.html                  <- HTML/CSS/JS without data
_build_study_guide.js           <- Build script
_verify_all.js                  <- Verification script
_repair_all.js                  <- Repair script

_cards_upgraded_{A-E}.json      <- 402 expert flashcards
_cards_new_{A-E}.json           <- 170 new flashcards
_cards_batch_{1-5}.json         <- Original 402 cards (Phase 2, superseded)
_ts_D*_all.json                 <- 200 topic summaries (9 files)
_tut_D*.json                    <- 50 tutorials (3 files)
_key_numbers.json               <- 313 key numbers
_definitions.json               <- 86 definitions
_citations.json                 <- 115 ASRM citations
_seminal_citations.json         <- Seminal paper lookup table

ASRM_INTELLIGENCE_DB.md         <- Board study reference (15 domains, 2816 lines)
ASRM_MANIFEST.json / .tsv       <- Master catalog of 148 ASRM documents
_catalog_practice.json           <- 73 practice document URLs
_catalog_ethics.json             <- 36 ethics opinion URLs
_catalog_pubmed.json             <- 458 PubMed records

knowledgebase/                   <- 188 structured knowledge base summaries
SEMINAL_PAPERS/manifest.md       <- 982 citation manifest
VERIFICATION/                    <- Verification and spot-check reports
```

## Use Notice

This resource contains independently authored study notes, questions, and explanatory materials prepared for personal educational use. It is distributed without charge for personal study and teaching review only. It may not be sold, relicensed, republished, or redistributed as a standalone study product.

**Source Materials:** This guide cites and links to original source materials for reference. All rights in cited source materials remain with their respective owners. Users should consult the original publications for authoritative wording, context, and updates.

**Disclaimer:** This is an educational study tool only. It is **not medical advice** and must not be used for clinical decision-making or patient care. The authors and contributors disclaim all responsibility and liability for how this material is used. This resource is an independent study aid and is not affiliated with, endorsed by, or sponsored by ABOG, ACGME, ASRM, the American Medical Association, Elsevier, Fertility and Sterility, or any referenced journal, author, or institution. Provided "as is" without warranty of any kind. Use at your own risk.

## Author

Dr. Aleksandar Stanic-Kostic, MD — REI Faculty, Vice Chair for Research, UW-Madison OB/GYN

Built with Claude Code (Anthropic).
