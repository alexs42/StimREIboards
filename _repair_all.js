#!/usr/bin/env node
/**
 * Comprehensive repair script for The Stim Room for the REI Boards
 * Fixes all 843 MAJOR issues found by _verify_all.js
 *
 * Repairs:
 * 1. Topic summary schema normalization (108 topics → sections[] format)
 * 2. Card seminal citation ID generation (318 citations)
 * 3. Broken citation ID format fixes (23 cards, 4 key numbers)
 * 4. Invalid evidence grades (6 cards)
 * 5. Topic relatedNumbers mapping to KN IDs (46 topics)
 * 6. Tutorial relatedSummaries remapping (94 refs)
 * 7. Topic/Tutorial citation ID extraction from verbose strings
 * 8. D01 section heading→title rename
 *
 * This is a one-time migration that has already been applied to the data in this repository. Every
 * step leaves data that is already in canonical form unchanged, so running it again on the current
 * data changes nothing (the summary then reports that no file needs changes).
 *
 * Usage: node _repair_all.js            dry run: report which files would change, write nothing
 *        node _repair_all.js --write    apply the changes
 */

const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const WRITE = process.argv.includes('--write');

// Results are held in memory until the end, so later steps see earlier steps' output in a dry run too.
const pending = new Map();

function loadJSON(f) {
  if (pending.has(f)) return JSON.parse(JSON.stringify(pending.get(f)));
  const fp = path.join(DIR, f);
  if (!fs.existsSync(fp)) return null;
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  if (Array.isArray(data)) return data;
  if (data.topic_summaries) return data.topic_summaries;
  if (data.topics) return data.topics;
  return [data]; // wrap single objects
}

function saveJSON(f, data) {
  pending.set(f, JSON.parse(JSON.stringify(data)));
}

// Writes (with --write) or lists (dry run) only the files whose content actually changed. The original
// file's trailing-newline convention is preserved.
function flush() {
  const changed = [];
  for (const [f, data] of pending) {
    const fp = path.join(DIR, f);
    const raw = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : null;
    if (raw !== null && JSON.stringify(JSON.parse(raw)) === JSON.stringify(data)) continue;
    changed.push(f);
    if (WRITE) fs.writeFileSync(fp, JSON.stringify(data, null, 2) + (raw && raw.endsWith('\n') ? '\n' : ''));
  }
  return changed;
}

let totalFixes = 0;
function fix(desc) { totalFixes++; }

// ─── Load reference data ──────────────────────────────────
const citations = loadJSON('_citations.json') || [];
const keyNumbers = loadJSON('_key_numbers.json') || [];
const citIds = new Set(citations.map(c => c.id));

console.log('\n=== REPAIR SCRIPT — The Stim Room for the REI Boards ===\n');

// ═══════════════════════════════════════════════════════════
// 1. TOPIC SUMMARY NORMALIZATION
// ═══════════════════════════════════════════════════════════
console.log('--- 1. Topic Summary Normalization ---');

// Helper: convert board_traps strings to {trap, truth} objects
function normalizeBoardTraps(traps) {
  if (!Array.isArray(traps)) return [];
  return traps.map(t => {
    if (t && typeof t === 'object') return { trap: String(t.trap || t.wrong || ''), truth: String(t.truth || t.correct || '') }; // already structured
    if (typeof t !== 'string') return { trap: String(t), truth: '' };
    let s = t;
    // Strip "Trap: " prefix
    if (s.startsWith('Trap: ')) s = s.slice(6);
    // Split on " -- " separator
    const sep = s.indexOf(' -- ');
    if (sep > 0) return { trap: s.slice(0, sep).trim(), truth: s.slice(sep + 4).trim() };
    // No separator — try "NOT" or "Do NOT" patterns as implicit trap
    return { trap: s, truth: '' };
  });
}

// Helper: split long text into paragraphs for sections
function textToSections(text, title) {
  if (!text) return [];
  // Split on double newlines into paragraphs
  const paras = text.split(/\n\n+/).filter(p => p.trim());
  if (paras.length <= 3) {
    // Short — single section
    return [{ title: title || 'Overview', content: text.trim() }];
  }
  // Group into overview (first ~40%) and detail (rest)
  const mid = Math.ceil(paras.length * 0.4);
  return [
    { title: 'Overview', content: paras.slice(0, mid).join('\n\n') },
    { title: 'Clinical Detail', content: paras.slice(mid).join('\n\n') }
  ];
}

// Helper: format landmark_trials array/string into section content
function formatLandmarkTrials(trials) {
  if (!trials) return null;
  if (typeof trials === 'string') return { title: 'Evidence & Landmark Trials', content: trials };
  if (Array.isArray(trials)) {
    const content = trials.map((t, i) => {
      if (typeof t === 'object') return `${t.name || t.trial || ''}: ${t.result || t.finding || t.summary || JSON.stringify(t)}`;
      return t;
    }).join('\n\n');
    return { title: 'Evidence & Landmark Trials', content };
  }
  return null;
}

// Helper: format evidence_grades array into a section
function formatEvidenceGrades(grades) {
  if (!Array.isArray(grades) || !grades.length) return null;
  const content = grades.map(g => {
    if (typeof g === 'object') return `${g.recommendation || g.item || ''} — Grade ${g.grade || g.level || ''}${g.note ? ' (' + g.note + ')' : ''}`;
    return g;
  }).join('\n\n');
  return { title: 'Evidence Grades', content };
}

// Helper: extract ASRM citation ID from verbose string
function extractCitId(s) {
  if (!s) return s;
  // Already clean ID
  if (/^ASRM-(PCD|EC|PC)-\d+[a-z]?$/.test(s)) return s;
  // Extract from verbose: "ASRM-PCD-069 (Evaluation...)" or "ASRM PCD-012 (2024)"
  let m = s.match(/ASRM[-\s]*(PCD|EC|PC)-(\d+[a-z]?)/i);
  if (m) return `ASRM-${m[1].toUpperCase()}-${m[2]}`;
  // Bare PCD-### or EC-###
  m = s.match(/^(PCD|EC)-(\d+[a-z]?)(?:\s|$|\()/i);
  if (m) return `ASRM-${m[1].toUpperCase()}-${m[2]}`;
  // Can't extract — return as-is
  return s;
}

// Helper: normalize citations array (can be strings, objects, or mixed)
function normalizeCitations(cits) {
  if (!Array.isArray(cits)) return [];
  return cits.map(c => {
    if (typeof c === 'string') return extractCitId(c);
    if (c && c.id) return extractCitId(c.id);
    return c;
  });
}

// Helper: estimate read time from content length
function estimateReadTime(text) {
  if (!text) return 5;
  const words = text.split(/\s+/).length;
  return Math.max(3, Math.round(words / 200));
}

// Process each topic file
const topicFiles = [
  '_ts_D01_all.json',
  '_ts_D02_D12_all.json',
  '_ts_D03_all.json',
  '_ts_D04_D05_all.json',
  '_ts_D06_D07_all.json',
  '_ts_D08_D09_all.json',
  '_ts_D10_D11_all.json',
  '_ts_D13_all.json',
  '_ts_D14_D15_all.json'
];

topicFiles.forEach(file => {
  const topics = loadJSON(file);
  if (!topics) { console.log(`  SKIP ${file} (not found)`); return; }

  const normalized = topics.map(t => {
    const result = {
      id: t.id,
      domain: typeof t.domain === 'number' ? t.domain : parseInt(t.domain) || 0,
      title: t.title || t.topic || t.id,
      subtitle: t.subtitle || '',
      readTime: t.readTime || 0,
      sections: [],
      // Keep fields that are already in canonical form; the legacy branches below fill them otherwise.
      knowCold: Array.isArray(t.knowCold) ? t.knowCold : [],
      boardTraps: Array.isArray(t.boardTraps) ? normalizeBoardTraps(t.boardTraps) : [],
      relatedCards: t.relatedCards || [],
      relatedNumbers: t.relatedNumbers || [],
      citations: []
    };

    // ── D01: has sections[] with heading (not title), boardCold sections ──
    if (t.sections && t.sections.length > 0) {
      const contentSections = [];
      t.sections.forEach(s => {
        if (s.boardCold || (s.id === 'cold' && s.items)) {
          // Know Cold section → extract items
          result.knowCold = s.items || [];
        } else if (s.id === 'traps' && s.items) {
          // Board Traps section → extract and normalize
          result.boardTraps = normalizeBoardTraps(s.items);
        } else {
          // Regular content section — rename heading→title
          contentSections.push({
            title: s.title || s.heading || '',
            content: s.content || '',
            ...(s.table ? { table: s.table } : {})
          });
        }
      });
      result.sections = contentSections;
      fix('D01 sections normalized');
    }
    // ── D02+D12: topic_summary + evidence_grades + landmark_trials ──
    else if (t.topic_summary && t.evidence_grades) {
      result.sections = textToSections(t.topic_summary);
      const evSec = formatEvidenceGrades(t.evidence_grades);
      if (evSec) result.sections.push(evSec);
      const ltSec = formatLandmarkTrials(t.landmark_trials);
      if (ltSec) result.sections.push(ltSec);
      result.knowCold = t.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.board_traps || []);
      fix('D02/D12 normalized');
    }
    // ── D04+D05: content.narrative (nested object) ──
    else if (t.content && typeof t.content === 'object' && t.content.narrative) {
      result.sections = textToSections(t.content.narrative);
      result.knowCold = t.content.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.content.board_traps || []);
      result.citations = normalizeCitations(t.sources || []);
      fix('D04/D05 normalized');
    }
    // ── D03: content (flat string, no know_cold) ──
    else if (t.content && typeof t.content === 'string') {
      result.sections = textToSections(t.content);
      // D03 has no know_cold or board_traps
      fix('D03 normalized');
    }
    // ── D13: summary.text (nested object with word_count) ──
    else if (t.summary && typeof t.summary === 'object' && t.summary.text) {
      result.sections = textToSections(t.summary.text);
      result.knowCold = t.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.board_traps || []);
      result.citations = normalizeCitations(t.citations || []);
      fix('D13 normalized');
    }
    // ── D10+D11: summary (string) + topic (title) ──
    else if (t.summary && typeof t.summary === 'string') {
      result.sections = textToSections(t.summary);
      result.knowCold = t.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.board_traps || []);
      fix('D10/D11 normalized');
    }
    // ── D08+D09: overview + landmark_trials (both strings) ──
    else if (t.overview) {
      result.sections = textToSections(t.overview);
      const ltSec = formatLandmarkTrials(t.landmark_trials);
      if (ltSec) result.sections.push(ltSec);
      result.knowCold = t.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.board_traps || []);
      fix('D08/D09 normalized');
    }
    // ── D06+D07, D14+D15: topic_summary (string) ──
    else if (t.topic_summary) {
      result.sections = textToSections(t.topic_summary);
      result.knowCold = t.know_cold || [];
      result.boardTraps = normalizeBoardTraps(t.board_traps || []);
      result.citations = normalizeCitations(t.citations || t.sources || []);
      fix('D06/D07/D14/D15 normalized');
    }
    else {
      console.warn(`  WARNING: Unknown schema for ${t.id}, keys: ${Object.keys(t)}`);
    }

    // Compute readTime if missing
    if (!result.readTime) {
      const totalText = result.sections.map(s =>
        typeof s.content === 'string' ? s.content : (Array.isArray(s.content) ? s.content.join(' ') : '')
      ).join(' ');
      result.readTime = estimateReadTime(totalText);
    }

    // Normalize citations if not yet done
    if (result.citations.length === 0 && (t.citations || t.sources)) {
      result.citations = normalizeCitations(t.citations || t.sources || []);
    }

    return result;
  });

  saveJSON(file, normalized);
  console.log(`  → ${file}: ${normalized.length} topics normalized`);
});

// ═══════════════════════════════════════════════════════════
// 2. CARD SEMINAL CITATION ID GENERATION
// ═══════════════════════════════════════════════════════════
console.log('\n--- 2. Card Seminal Citation IDs ---');

const cardFiles = [
  ...fs.readdirSync(DIR).filter(f => f.match(/^_cards_upgraded_[A-E]\.json$/)),
  ...fs.readdirSync(DIR).filter(f => f.match(/^_cards_new_[A-E]\.json$/))
].sort();

// New IDs continue after the highest SEM-### already in use, and a PMID that already has an ID keeps
// it, so a re-run can never assign an ID that belongs to a different paper.
let seminalIdCounter = 1;
const seminalIdMap = new Map(); // pmid → SEM-ID for dedup
[...(loadJSON('_seminal_citations.json') || []),
 ...cardFiles.flatMap(f => (loadJSON(f) || []).flatMap(c => c.back?.citations || []))].forEach(ci => {
  const m = /^SEM-(\d+)$/.exec((ci && ci.id) || '');
  if (!m) return;
  seminalIdCounter = Math.max(seminalIdCounter, parseInt(m[1], 10) + 1);
  if (ci.pmid && !seminalIdMap.has(String(ci.pmid))) seminalIdMap.set(String(ci.pmid), ci.id);
});

cardFiles.forEach(file => {
  const cards = loadJSON(file);
  if (!cards) return;
  let fixes = 0;

  cards.forEach(c => {
    if (!c.back?.citations) return;
    c.back.citations.forEach(cit => {
      if (cit.id) return; // already has ID
      // Generate synthetic ID
      if (cit.pmid && seminalIdMap.has(String(cit.pmid))) {
        cit.id = seminalIdMap.get(String(cit.pmid));
      } else {
        const id = `SEM-${String(seminalIdCounter++).padStart(3, '0')}`;
        cit.id = id;
        if (cit.pmid) seminalIdMap.set(String(cit.pmid), id);
      }
      if (!cit.seminal) cit.seminal = true;
      fixes++;
      fix('seminal citation ID');
    });
  });

  saveJSON(file, cards);
  console.log(`  → ${file}: ${fixes} seminal IDs generated`);
});

// ═══════════════════════════════════════════════════════════
// 3. BROKEN CITATION ID FIXES
// ═══════════════════════════════════════════════════════════
console.log('\n--- 3. Broken Citation ID Fixes ---');

// Citation ID corrections
const citIdFixes = {
  'ASRM-PC-052': 'ASRM-PCD-052',  // Missing PCD prefix
  // ASRM-PC-082 doesn't exist in catalog — add it
  // ASRM-EC-031 doesn't exist — add it
};
// A fix applies only while the old ID is not itself a catalogued document. ASRM-PC-052 has since been
// added to _citations.json (Diagnostic Evaluation of the Infertile Male), and ASRM-PCD-052 is a
// different document (Hereditary Gynecologic Cancers), so remapping it now would corrupt citations.
const shouldRemap = id => Boolean(citIdFixes[id]) && !citIds.has(id);

// Add missing citations to _citations.json
const missingCitations = [
  {
    id: 'ASRM-PC-082',
    title: 'Genetic Considerations Related to Intracytoplasmic Sperm Injection (ICSI)',
    year: 2014,
    category: 'Practice Committee',
    journal: 'Fertil Steril 2014;101:27-35',
    doi: '',
    url: 'https://www.asrm.org/practice-guidance/practice-committee-documents/',
    extractFile: '',
    summary: 'Reviews genetic considerations in ICSI including Y-chromosome microdeletions, karyotype abnormalities, and CFTR testing. Addresses risks of transmitting genetic conditions through ICSI.',
    domains: [6, 8]
  },
  {
    id: 'ASRM-EC-031',
    title: 'Fertility Treatment When the Prognosis Is Very Poor or Futile',
    year: 2019,
    category: 'Ethics Committee',
    journal: 'Fertil Steril 2019;111:659-663',
    doi: '',
    url: 'https://www.asrm.org/practice-guidance/ethics-opinions/',
    extractFile: '',
    summary: 'Earlier version of futility guidance. Defines futile as <1% LBR per cycle and very poor prognosis as 1-5%. Discusses ethical obligations around treatment refusal and shared decision-making.',
    domains: [14]
  }
  // ASRM-EC-012 is deliberately not added here. In the canonical ID namespace it is the telemedicine
  // opinion, which _repair_p1_citations.js defines; an "Abandoned Embryos" entry would be wrong.
];

missingCitations.forEach(mc => {
  if (!citIds.has(mc.id)) {
    citations.push(mc);
    citIds.add(mc.id);
    console.log(`  Added missing citation: ${mc.id} — ${mc.title.slice(0, 50)}`);
    fix('missing citation added');
  }
});

saveJSON('_citations.json', citations);

// Fix ASRM-PC-052 → ASRM-PCD-052 in card files
cardFiles.forEach(file => {
  const cards = loadJSON(file);
  if (!cards) return;
  let fixes = 0;
  cards.forEach(c => {
    (c.back?.citations || []).forEach(cit => {
      if (shouldRemap(cit.id)) {
        cit.id = citIdFixes[cit.id];
        fixes++;
        fix('citation ID format');
      }
    });
  });
  if (fixes) {
    saveJSON(file, cards);
    console.log(`  → ${file}: ${fixes} citation IDs corrected`);
  }
});

// Fix in key numbers
let knFixes = 0;
keyNumbers.forEach(kn => {
  if (shouldRemap(kn.source)) {
    kn.source = citIdFixes[kn.source];
    knFixes++;
    fix('KN citation format');
  }
});
if (knFixes) {
  saveJSON('_key_numbers.json', keyNumbers);
  console.log(`  → _key_numbers.json: ${knFixes} source IDs corrected`);
}

// ═══════════════════════════════════════════════════════════
// 4. INVALID EVIDENCE GRADES
// ═══════════════════════════════════════════════════════════
console.log('\n--- 4. Evidence Grade Fixes ---');

const gradeMap = { 'Strong': 'B', 'Moderate': 'B', 'Low': 'C', 'Weak': 'C' };

cardFiles.forEach(file => {
  const cards = loadJSON(file);
  if (!cards) return;
  let fixes = 0;
  cards.forEach(c => {
    if (c.back?.grade && gradeMap[c.back.grade]) {
      c.back.grade = gradeMap[c.back.grade];
      // Also fix in citations
      (c.back.citations || []).forEach(cit => {
        if (gradeMap[cit.grade]) cit.grade = gradeMap[cit.grade];
      });
      fixes++;
      fix('grade normalized');
    }
  });
  if (fixes) {
    saveJSON(file, cards);
    console.log(`  → ${file}: ${fixes} grades fixed`);
  }
});

// ═══════════════════════════════════════════════════════════
// 5. TOPIC relatedNumbers MAPPING
// ═══════════════════════════════════════════════════════════
console.log('\n--- 5. Topic relatedNumbers Mapping ---');

// Build keyword-to-KN mapping
const knMap = {};
// Manual high-confidence mappings
const manualKnMap = {
  'infertility_time_35': 'KN-002',
  'infertility_time_under35': 'KN-001',
  'progesterone_ovulation': 'KN-003',
  'hirsute_ovulation_rate': 'KN-006',
  'hsg_false_positive_proximal': 'KN-010',
  'hsg_sensitivity_polyps': 'KN-009',
  'shg_ppv': 'KN-008',
};

// Auto-match by keyword overlap
function matchKN(descriptiveName) {
  if (manualKnMap[descriptiveName]) return manualKnMap[descriptiveName];
  const keywords = descriptiveName.toLowerCase().split('_');
  let bestMatch = null, bestScore = 0;
  keyNumbers.forEach(kn => {
    const knText = `${kn.parameter} ${kn.value} ${kn.context} ${kn.tags?.join(' ') || ''}`.toLowerCase();
    let score = 0;
    keywords.forEach(kw => {
      if (kw.length > 2 && knText.includes(kw)) score++;
    });
    if (score > bestScore) { bestScore = score; bestMatch = kn.id; }
  });
  return bestScore >= 2 ? bestMatch : null;
}

let rnMapped = 0, rnUnmapped = 0;
topicFiles.forEach(file => {
  const topics = loadJSON(file);
  if (!topics) return;
  let fileFixes = 0;
  topics.forEach(t => {
    if (!t.relatedNumbers || t.relatedNumbers.length === 0) return;
    const mapped = [];
    t.relatedNumbers.forEach(rn => {
      if (/^KN-\d+$/.test(rn)) { mapped.push(rn); return; } // already correct
      const knId = matchKN(rn);
      if (knId) { mapped.push(knId); rnMapped++; fix('relatedNumber mapped'); }
      else { rnUnmapped++; } // drop unmappable
    });
    if (mapped.length !== t.relatedNumbers.length || mapped.some((m, i) => m !== t.relatedNumbers[i])) {
      t.relatedNumbers = mapped;
      fileFixes++;
    }
  });
  if (fileFixes) {
    saveJSON(file, topics);
    console.log(`  → ${file}: ${fileFixes} topics updated`);
  }
});
console.log(`  Mapped: ${rnMapped}, Unmappable (dropped): ${rnUnmapped}`);

// ═══════════════════════════════════════════════════════════
// 6. TUTORIAL relatedSummaries REMAPPING
// ═══════════════════════════════════════════════════════════
console.log('\n--- 6. Tutorial relatedSummaries Remapping ---');

// Load all topic summaries to build domain→topicIds mapping
const allTopics = [];
topicFiles.forEach(file => {
  const topics = loadJSON(file);
  if (topics) allTopics.push(...topics);
});

// Build citation→topic mapping: which topics cite which ASRM docs
const citToTopics = {};
allTopics.forEach(t => {
  (t.citations || []).forEach(c => {
    const cid = typeof c === 'string' ? extractCitId(c) : (c?.id ? extractCitId(c.id) : null);
    if (cid) {
      if (!citToTopics[cid]) citToTopics[cid] = [];
      citToTopics[cid].push(t.id);
    }
  });
});

// Also build domain→topicIds for fallback matching
const domainTopics = {};
allTopics.forEach(t => {
  if (!domainTopics[t.domain]) domainTopics[t.domain] = [];
  domainTopics[t.domain].push(t.id);
});

const tutFiles = fs.readdirSync(DIR).filter(f => f.match(/^_tut_D.*\.json$/)).sort();

tutFiles.forEach(file => {
  const tutorials = loadJSON(file);
  if (!tutorials) return;
  let fixes = 0;

  tutorials.forEach(tut => {
    if (!tut.relatedSummaries || tut.relatedSummaries.length === 0) return;
    const newRefs = new Set();

    tut.relatedSummaries.forEach(ref => {
      // If already a topic ID, keep it
      if (/^TS-D\d+-\d+$/.test(ref)) { newRefs.add(ref); return; }

      // It's a citation ID — find topic summaries that cite this document
      const citId = extractCitId(ref);
      if (citToTopics[citId]) {
        // Prefer topics in same domain
        const sameDomain = citToTopics[citId].filter(tid => {
          const t = allTopics.find(x => x.id === tid);
          return t && t.domain === tut.domain;
        });
        (sameDomain.length ? sameDomain : citToTopics[citId].slice(0, 2)).forEach(tid => newRefs.add(tid));
      }
    });

    // If no matches found, fall back to domain topics
    if (newRefs.size === 0 && domainTopics[tut.domain]) {
      domainTopics[tut.domain].slice(0, 3).forEach(tid => newRefs.add(tid));
    }

    const newArr = [...newRefs];
    if (JSON.stringify(newArr) !== JSON.stringify(tut.relatedSummaries)) {
      tut.relatedSummaries = newArr;
      fixes++;
      fix('tutorial relatedSummaries');
    }
  });

  // Also fix tutorial citations
  let citFixes = 0;
  tutorials.forEach(tut => {
    if (!tut.citations) return;
    const newCits = tut.citations.map(c => {
      if (typeof c === 'string') {
        const extracted = extractCitId(c);
        if (extracted !== c) { citFixes++; fix('tutorial citation'); }
        return extracted;
      }
      return c;
    });
    tut.citations = newCits;
  });

  saveJSON(file, tutorials);
  console.log(`  → ${file}: ${fixes} relatedSummaries remapped, ${citFixes} citations cleaned`);
});

// ═══════════════════════════════════════════════════════════
// 7. TOPIC CITATION CLEANUP
// ═══════════════════════════════════════════════════════════
console.log('\n--- 7. Topic Citation Cleanup ---');

topicFiles.forEach(file => {
  const topics = loadJSON(file);
  if (!topics) return;
  let fixes = 0;
  topics.forEach(t => {
    if (!t.citations || t.citations.length === 0) return;
    const cleaned = t.citations.map(c => {
      if (typeof c === 'string') {
        const extracted = extractCitId(c);
        if (extracted !== c) { fixes++; fix('topic citation'); }
        return extracted;
      }
      return c;
    });
    t.citations = cleaned;
  });
  if (fixes) {
    saveJSON(file, topics);
    console.log(`  → ${file}: ${fixes} citations cleaned`);
  }
});

// ═══════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════
const changedFiles = flush();
console.log('\n' + '='.repeat(50));
console.log(`Repair operations run: ${totalFixes}`);
if (!changedFiles.length) console.log('No data file needs changes.');
else console.log(`${WRITE ? 'Files changed' : 'Files that would change (run with --write to apply)'}: ${changedFiles.join(', ')}`);
console.log('='.repeat(50));
console.log('\nNext: run node _verify_all.js to check remaining issues');
console.log('Then: node _build_study_guide.js\n');
