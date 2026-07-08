const fs = require('fs')
let css = fs.readFileSync('src/index.css', 'utf8')

const fixes = [
  // Typography & Colors
  [/color: #fff;/g, 'color: var(--cb-heading);'],
  [/color: rgba\(255, 255, 255, 0\.\d+\);/g, 'color: var(--cb-text-soft);'],
  
  // Specific backgrounds that were dark
  [/\.cb-shell \{\s+width: 100%;\s+max-width: 1400px;\s+background: [^;]+;/g, '.cb-shell {\n  width: 100%;\n  max-width: 1400px;\n  background: var(--cb-glass);'],
  [/\.cb-sidebar \{\s+width: 192px;\s+min-width: 192px;\s+display: flex;\s+flex-direction: column;\s+background: [^;]+;/g, '.cb-sidebar {\n  width: 192px;\n  min-width: 192px;\n  display: flex;\n  flex-direction: column;\n  background: transparent;'],
  [/\.cb-assignments-dark \{\s+background: [^;]+;\s+color: [^;]+;\s+border: [^;]+;/g, '.cb-assignments-dark {\n  background: #fff;\n  color: var(--cb-text);\n  border: 1px solid var(--cb-glass-border);'],
  
  // Borders
  [/border: 1px solid rgba\(255, 255, 255, [^)]+\);/g, 'border: 1px solid var(--cb-glass-border);'],
  [/border-(bottom|top|left|right): 1px solid rgba\(255, 255, 255, [^)]+\);/g, 'border-$1: 1px solid rgba(0, 0, 0, 0.06);'],
  
  // Hover states on glass
  [/background: rgba\(255, 255, 255, 0\.07\);/g, 'background: rgba(0, 0, 0, 0.04);'],
  [/background: rgba\(255, 255, 255, 0\.13\);/g, 'background: rgba(0, 0, 0, 0.08);'],
  [/background: rgba\(255, 255, 255, 0\.16\);/g, 'background: rgba(0, 0, 0, 0.12);'],
  [/background: rgba\(255, 255, 255, 0\.06\);/g, 'background: rgba(0, 0, 0, 0.02);'],
  [/background: rgba\(255, 255, 255, 0\.08\);/g, 'background: rgba(0, 0, 0, 0.03);'],

  // Gradients for text
  [/-webkit-text-fill-color: transparent;/g, ''],
]

for (const [regex, repl] of fixes) {
  css = css.replace(regex, repl)
}

// Restore specific button text colors
css = css.replace(/\.cb-btn--primary \{\s+(.*?)\s+color: var\(--cb-heading\);/gs, '.cb-btn--primary {\n  $1\n  color: #fff;');
css = css.replace(/\.cb-round-btn \{\s+(.*?)\s+color: var\(--cb-heading\);/gs, '.cb-round-btn {\n  $1\n  color: #fff;');
css = css.replace(/\.cb-profile-card__photo \{\s+(.*?)\s+color: var\(--cb-heading\);/gs, '.cb-profile-card__photo {\n  $1\n  color: #fff;');
css = css.replace(/\.cb-avatar \{\s+(.*?)\s+color: var\(--cb-heading\);/gs, '.cb-avatar {\n  $1\n  color: #fff;');


fs.writeFileSync('src/index.css', css)
