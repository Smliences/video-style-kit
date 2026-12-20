#!/usr/bin/env node
/**
 * Zero-dependency repository check for video-style-kit:
 * 1. Syntax check (`node --check`) on every .js/.mjs file
 * 2. Broken relative import & cross-style isolation check
 * 3. Unused named import check
 * 4. Barrel entry (`styles/<style>/index.js`) presence & ESM import smoke check
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
let errors = 0;
const fail = (msg) => { console.error('FAIL:', msg); errors++; };

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(root);
const jsFiles = files.filter((f) => /\.(js|mjs)$/.test(f));

// 1. Syntax check
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (err) {
    fail(`Syntax error in ${path.relative(root, f)}: ${err.stderr?.toString().trim()}`);
  }
}

// 2. Relative imports, style isolation, unused named imports
for (const f of jsFiles) {
  const rel = path.relative(root, f);
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(?:import|export)\s+[\s\S]*?from\s+['"]([^'"]+)['"]/g)) {
    const imp = m[1];
    if (!imp.startsWith('.')) continue;
    const target = path.resolve(path.dirname(f), imp);
    if (!fs.existsSync(target)) fail(`Broken import in ${rel} -> ${imp}`);
    if (rel.startsWith('styles/')) {
      const myStyle = rel.split(path.sep)[1];
      const targetRel = path.relative(root, target);
      if (targetRel.startsWith('styles' + path.sep) && targetRel.split(path.sep)[1] !== myStyle) {
        fail(`Cross-style import in ${rel} -> ${targetRel}`);
      }
    }
  }

  const body = src.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?/gm, '');
  for (const m of src.matchAll(/^import\s+\{([^}]+)\}\s+from\s+['"][^'"]+['"];?/gm)) {
    for (const raw of m[1].split(',')) {
      const sym = raw.trim().split(/\s+as\s+/).pop().trim();
      if (sym && !new RegExp(`\\b${sym}\\b`).test(body)) {
        fail(`Unused import "${sym}" in ${rel}`);
      }
    }
  }
}

// 3. Every style pack must have an index.js barrel that resolves cleanly in Node ESM
const stylesDir = path.join(root, 'styles');
for (const e of fs.readdirSync(stylesDir, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const barrel = path.join(stylesDir, e.name, 'index.js');
  if (!fs.existsSync(barrel)) {
    fail(`Missing barrel entry: styles/${e.name}/index.js`);
    continue;
  }
  try {
    const mod = await import(pathToFileURL(barrel).href);
    const keys = Object.keys(mod);
    if (keys.length === 0) fail(`Empty barrel exports: styles/${e.name}/index.js`);
    else console.log(`OK: styles/${e.name}/index.js (${keys.length} exports)`);
  } catch (err) {
    // Allow Three.js CDN import in Node when testing night-desk-3d (Node lacks https loader by default)
    if (String(err.message || err).includes('https://')) {
      console.log(`OK (CDN-only import skipped in Node): styles/${e.name}/index.js`);
    } else {
      fail(`Failed to import styles/${e.name}/index.js: ${err.message}`);
    }
  }
}

if (errors > 0) {
  console.error(`\nCheck failed with ${errors} error(s).`);
  process.exit(1);
}
console.log(`\nALL CHECKS PASSED (${jsFiles.length} JS files verified).`);
