import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const targets = ['app', 'components', 'lib', 'styles'];
const exts = new Set(['.ts', '.tsx', '.js', '.jsx', '.css']);
const ignore = /node_modules|\.next|dist|generated/;

const patterns = [
  /#[0-9a-fA-F]{3,8}\b/,
  /\brgba?\s*\(/,
  /\bhsla?\s*\(/,
  /\b(?:red|blue|green|yellow|orange|purple|pink|black|white|gray|grey)\b/i,
  /bg-\[[#]/,
  /text-\[[#]/,
  /border-\[[#]/,
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (ignore.test(p)) continue;
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (exts.has(name.slice(name.lastIndexOf('.')))) out.push(p);
  }
  return out;
}

let findings = 0;
for (const t of targets) {
  for (const file of walk(join(root, t))) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      // skip comments
      if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
      for (const re of patterns) {
        if (re.test(line)) {
          // allow token references and css variables
          if (line.includes('var(--') || line.includes('designTokens') || line.includes('design-tokens')) return;
          findings++;
          console.log(`${relative(root, file)}:${i + 1}: ${line.trim().slice(0, 120)}`);
          break;
        }
      }
    });
  }
}
console.log(`\nHard-coded color findings: ${findings} (informational; review manually)`);
// Detector is informational only; do not fail CI on noisy matches.