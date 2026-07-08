const fs = require('fs');

let code = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

// Revert BentoCardWrapper opening tags
code = code.replace(/<BentoCardWrapper className="cb-card([^"]*)">/g, '<div className="cb-card$1">');

// Revert BentoCardWrapper closing tags
code = code.replace(/<\/BentoCardWrapper>/g, '</div>');

// Revert GlobalSpotlight
code = code.replace(/<GlobalSpotlight gridRef=\{gridRef\} \/>\s*/g, '');

// Revert gridRef wrapper
code = code.replace(/<div className="cb-grid-dashboard bento-section" ref=\{gridRef\}>/g, '<div className="cb-grid-dashboard">');

// Revert imports (roughly)
code = code.replace(/import \{ GlobalSpotlight, BentoCardWrapper \} from '\.\.\/components\/MagicBento';\r?\nimport \{ useRef \} from 'react';/, '');
code = code.replace(/const gridRef = useRef<HTMLDivElement>\(null\)/, '');

fs.writeFileSync('src/pages/Dashboard.tsx', code);
console.log('Reverted');
