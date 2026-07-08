const fs = require('fs');

let file = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

// 1. Update imports
file = file.replace(
  "import MagicBento from '../components/MagicBento'",
  "import { GlobalSpotlight, BentoCardWrapper } from '../components/MagicBento';\nimport { useRef } from 'react';"
);
// Also need to be careful if useRef is already imported.
// It is imported on line 1: import { useMemo, useState, useEffect } from 'react'
if (!file.includes('useRef')) {
  file = file.replace("import { useMemo, useState, useEffect } from 'react'", "import { useMemo, useState, useEffect, useRef } from 'react'");
}

// 2. Add gridRef to component
if (!file.includes('const gridRef = useRef<HTMLDivElement>(null)')) {
  file = file.replace("const navigate = useNavigate()", "const navigate = useNavigate()\n  const gridRef = useRef<HTMLDivElement>(null)");
}

// 3. Wrap grid with BentoCardGrid equivalent and GlobalSpotlight
file = file.replace(
  '<div className="cb-grid-dashboard">',
  `<GlobalSpotlight gridRef={gridRef} />\n      <div className="cb-grid-dashboard bento-section" ref={gridRef}>`
);

// 4. Replace <div className="cb-card ..."> with <BentoCardWrapper ...>
file = file.replace(/<div className="cb-card([^"]*)">/g, '<BentoCardWrapper className="cb-card$1">');

// 5. Replace closing </div> for cards with </BentoCardWrapper>
// Wait, simple replace won't work perfectly for closing tags because there are other nested divs.
// Instead of replacing all cb-cards automatically (since I can't easily match closing tags without an AST), 
// I'll manually replace the exact string blocks of the opening/closing tags.

// Wait, actually I can just use a babel script, but since we only have standard files, let me just do manual replacements for the known cards.

// Let me use a custom script to match opening tags and their corresponding closing tags!
function replaceTags(code) {
  let output = '';
  let i = 0;
  
  while (i < code.length) {
    const startIdx = code.indexOf('<div className="cb-card', i);
    if (startIdx === -1) {
      output += code.substring(i);
      break;
    }
    
    // Find the end of the opening tag
    const endOfOpeningTag = code.indexOf('>', startIdx) + 1;
    const openingTag = code.substring(startIdx, endOfOpeningTag);
    
    // Replace opening tag
    output += code.substring(i, startIdx);
    output += openingTag.replace('<div', '<BentoCardWrapper');
    
    // Now find the matching closing tag
    let depth = 1;
    let curr = endOfOpeningTag;
    while (depth > 0 && curr < code.length) {
      const nextOpen = code.indexOf('<div', curr);
      const nextClose = code.indexOf('</div', curr);
      
      if (nextClose === -1) break; // Error
      
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth++;
        curr = nextOpen + 4;
      } else {
        depth--;
        if (depth === 0) {
          // Found matching close
          output += code.substring(endOfOpeningTag, nextClose);
          output += '</BentoCardWrapper>';
          curr = nextClose + 6; // length of </div>
        } else {
          curr = nextClose + 6;
        }
      }
    }
    i = curr;
  }
  return output;
}

let modifiedFile = replaceTags(file);

// Remove the old MagicBento demo at the bottom
modifiedFile = modifiedFile.replace(/<section style=\{\{ marginTop: '24px' \}\}>[\s\S]*?<\/section>/, '');

fs.writeFileSync('src/pages/Dashboard.tsx', modifiedFile);
console.log('Dashboard updated with Bento wrappers.');
