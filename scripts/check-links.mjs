import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const checked = new Set();

function walk(directory) {
  fs.readdirSync(directory, { withFileTypes: true }).forEach((entry) => {
    if (entry.name === 'node_modules' || entry.name === '.git') return;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) check(full);
  });
}

function check(file) {
  const html = fs.readFileSync(file, 'utf8');
  const pattern = /(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(html))) {
    const raw = match[1];
    if (!raw || raw.startsWith('#') || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = clean.startsWith('/')
      ? path.join(ROOT, clean)
      : path.resolve(path.dirname(file), clean);
    const resolved = fs.existsSync(target) && fs.statSync(target).isDirectory()
      ? path.join(target, 'index.html')
      : target;
    const key = `${file} -> ${raw}`;
    if (checked.has(key)) continue;
    checked.add(key);
    if (!fs.existsSync(resolved)) problems.push(key);
  }
}

walk(ROOT);

if (problems.length) {
  console.error(`Broken references: ${problems.length}`);
  problems.forEach((problem) => console.error('  ' + problem));
  process.exit(1);
}
console.log(`All ${checked.size} local references resolve.`);
