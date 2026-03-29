#!/usr/bin/env node
/**
 * Fix D03 topic summaries: extract Know Cold and Board Traps from section text
 * into structured knowCold[] and boardTraps[] arrays.
 *
 * The D03 agent embedded these as ### subsections in the text content rather than
 * populating the structured fields. This script parses them out.
 */

const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '_ts_D03_all.json');
const topics = JSON.parse(fs.readFileSync(FILE, 'utf8'));

let totalKC = 0, totalBT = 0, topicsFixed = 0;

topics.forEach(topic => {
  let knowColdItems = [];
  let boardTrapItems = [];

  topic.sections.forEach(section => {
    if (!section.content) return;

    let content = section.content;
    let modified = false;

    // Extract ### Know Cold section
    const kcMatch = content.match(/### Know Cold\s*\n([\s\S]*?)(?=###|$)/);
    if (kcMatch) {
      const kcBlock = kcMatch[1].trim();
      // Parse numbered items: "1. item text"
      const items = kcBlock.split(/\n/).filter(l => /^\d+\./.test(l.trim()));
      items.forEach(item => {
        const text = item.replace(/^\d+\.\s*/, '').trim();
        if (text) knowColdItems.push(text);
      });
      // Remove the ### Know Cold section from content
      content = content.replace(/### Know Cold\s*\n[\s\S]*?(?=###|$)/, '').trim();
      modified = true;
    }

    // Extract ### Board Traps section
    const btMatch = content.match(/### Board Traps\s*\n([\s\S]*?)(?=###|$)/);
    if (btMatch) {
      const btBlock = btMatch[1].trim();
      const items = btBlock.split(/\n/).filter(l => /^\d+\./.test(l.trim()));
      items.forEach(item => {
        const text = item.replace(/^\d+\.\s*/, '').trim();
        if (text) {
          // Try to split into trap/truth pair
          // Common patterns: "Doing X -- Y", "Doing X; correct is Y", "X -- truth: Y"
          let trap, truth;

          // Pattern 1: " -- " separator
          const dashSplit = text.split(/ -- /);
          if (dashSplit.length >= 2) {
            trap = dashSplit[0].trim();
            truth = dashSplit.slice(1).join(' -- ').trim();
          }
          // Pattern 2: "; " with "the correct/current/actual" after
          else if (/;\s*(the |it |this )/.test(text)) {
            const idx = text.search(/;\s*(the |it |this )/);
            trap = text.substring(0, idx).trim();
            truth = text.substring(idx + 1).trim();
          }
          // Fallback: use the whole text as trap, generate truth from context
          else {
            trap = text;
            truth = '';
          }

          boardTrapItems.push({ trap, truth });
        }
      });
      content = content.replace(/### Board Traps\s*\n[\s\S]*?(?=###|$)/, '').trim();
      modified = true;
    }

    // Also extract ### Comparison Table markers (leave in content but clean up)

    if (modified) {
      // Clean up any trailing whitespace or empty lines at end
      section.content = content.replace(/\n{3,}/g, '\n\n').trim();
    }
  });

  // Only update if we found items and the arrays are currently empty
  if (knowColdItems.length > 0 && (!topic.knowCold || topic.knowCold.length === 0)) {
    topic.knowCold = knowColdItems;
    totalKC += knowColdItems.length;
  }

  if (boardTrapItems.length > 0 && (!topic.boardTraps || topic.boardTraps.length === 0)) {
    topic.boardTraps = boardTrapItems;
    totalBT += boardTrapItems.length;
  }

  if (knowColdItems.length > 0 || boardTrapItems.length > 0) {
    topicsFixed++;
  }
});

// Write back
fs.writeFileSync(FILE, JSON.stringify(topics, null, 2));

console.log(`Fixed ${topicsFixed}/13 D03 topics`);
console.log(`Extracted ${totalKC} Know Cold items`);
console.log(`Extracted ${totalBT} Board Trap items`);

// Validation: check each topic
topics.forEach(t => {
  const kc = t.knowCold ? t.knowCold.length : 0;
  const bt = t.boardTraps ? t.boardTraps.length : 0;
  const status = (kc > 0 && bt > 0) ? '✓' : '✗ MISSING';
  console.log(`  ${t.id}: ${kc} KC, ${bt} BT ${status}`);
});
