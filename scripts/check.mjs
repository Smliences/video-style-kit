#!/usr/bin/env node
/**
 * Zero-dependency repository check for video-style-kit:
 * 1. Syntax check (`node --check`) on every .js/.mjs file
 * 2. Broken relative import & cross-style isolation check (JS + HTML scenes)
 * 3. Unused named import check (comment & string literal stripped)
 * 4. Core ESM module imports + unit assertions (wrap, seg/ss, pattern cache, slow-mo guard)
 * 5. Barrel entry (`styles/<style>/index.js`) presence & ESM import smoke check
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

// Strip comments and string literals while preserving template `${...}` expressions
function stripCommentsAndStrings(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  const scanTemplate = () => {
    i++; // skip opening `
    out += ' ';
    while (i < n) {
      if (code[i] === '\\') {
        i += 2;
      } else if (code[i] === '`') {
        i++;
        out += ' ';
        return;
      } else if (code[i] === '$' && code[i + 1] === '{') {
        i += 2;
        out += ' ';
        let depth = 1;
        while (i < n && depth > 0) {
          const ch = code[i];
          const next = code[i + 1];
          if (ch === '/' && next === '/') {
            i += 2;
            while (i < n && code[i] !== '\n') i++;
            out += ' ';
          } else if (ch === '/' && next === '*') {
            i += 2;
            while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
            i += 2;
            out += ' ';
          } else if (ch === '\'' || ch === '"') {
            const q = ch;
            i++;
            while (i < n && code[i] !== q) {
              if (code[i] === '\\') i++;
              i++;
            }
            i++;
            out += ' ';
          } else if (ch === '`') {
            scanTemplate();
          } else if (ch === '{') {
            depth++;
            out += ch;
            i++;
          } else if (ch === '}') {
            depth--;
            if (depth > 0) out += ch;
            else out += ' ';
            i++;
          } else {
            out += ch;
            i++;
          }
        }
      } else {
        i++;
      }
    }
  };

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < n && code[i] !== '\n') i++;
      out += ' ';
    } else if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
    } else if (ch === '\'' || ch === '"') {
      const q = ch;
      i++;
      while (i < n && code[i] !== q) {
        if (code[i] === '\\') i++;
        i++;
      }
      i++;
      out += ' ';
    } else if (ch === '`') {
      scanTemplate();
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

const files = walk(root);
const jsFiles = files.filter((f) => /\.(js|mjs)$/.test(f));
const htmlFiles = files.filter((f) => f.endsWith('.html'));

// 1. Syntax check
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (err) {
    fail(`Syntax error in ${path.relative(root, f)}: ${err.stderr?.toString().trim()}`);
  }
}

// 2. Relative imports, style isolation, unused named imports (JS)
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

  const withoutImports = src.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?/gm, '');
  const cleanedBody = stripCommentsAndStrings(withoutImports);
  for (const m of src.matchAll(/^import\s+\{([^}]+)\}\s+from\s+['"][^'"]+['"];?/gm)) {
    for (const raw of m[1].split(',')) {
      const sym = raw.trim().split(/\s+as\s+/).pop().trim();
      if (sym && !new RegExp(`\\b${sym}\\b`).test(cleanedBody)) {
        fail(`Unused import "${sym}" in ${rel}`);
      }
    }
  }
}

// 3. HTML scene local relative import/script/link checks
for (const f of htmlFiles) {
  const rel = path.relative(root, f);
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(?:from\s+|(?:src|href)=)['"](\.[^'"]+)['"]/g)) {
    const ref = m[1].split('?')[0].split('#')[0];
    const target = path.resolve(path.dirname(f), ref);
    if (!fs.existsSync(target)) fail(`Broken HTML ref in ${rel} -> ${ref}`);
  }
}

// 4. Core ESM module direct import & unit assertions
const coreEsmFiles = ['core/math.js', 'core/canvas-dsl.js', 'core/cinema-player.js'];
const coreMods = {};
for (const cf of coreEsmFiles) {
  try {
    coreMods[cf] = await import(pathToFileURL(path.join(root, cf)).href);
    console.log(`OK: ${cf} (${Object.keys(coreMods[cf]).length} exports)`);
  } catch (err) {
    fail(`Failed to import ${cf}: ${err.message}`);
  }
}

if (coreMods['core/math.js'] && coreMods['core/canvas-dsl.js'] && coreMods['core/cinema-player.js']) {
  const { wrap, seg, smooth, getCachedPattern } = coreMods['core/math.js'];
  const { ss } = coreMods['core/canvas-dsl.js'];
  const { videoToWallTime } = coreMods['core/cinema-player.js'];

  if (wrap(-5, 100) !== 95 || wrap(105, 100) !== 5 || wrap(10, 0) !== 0) fail('wrap() failed bounds check');
  if (Number.isNaN(seg(5, 5, 5)) || seg(5, 5, 5) !== 1 || seg(4, 5, 5) !== 0) fail('seg() failed a===b guard');
  if (Math.abs(ss(0.25, 0, 1) - smooth(0.25)) > 1e-12) fail('ss() is not single-pass smoothstep');

  let createCount = 0;
  const fakeCtx = { createPattern: (src, rep) => ({ src, rep, id: ++createCount }) };
  const fakeSrc = {};
  const p1 = getCachedPattern(fakeCtx, fakeSrc, 'repeat');
  const p2 = getCachedPattern(fakeCtx, fakeSrc, 'no-repeat');
  const p3 = getCachedPattern(fakeCtx, fakeSrc, 'repeat');
  if (p1 === p2 || p1 !== p3 || createCount !== 2) fail('getCachedPattern() failed repetition key isolation');

  const wt = videoToWallTime(10, [{ start: 2, end: 5, scale: 0 }, { start: 2, end: 5, scale: -1 }]);
  if (!Number.isFinite(wt) || wt !== 10) fail('videoToWallTime() failed scale<=0 guard');

  const tplSample = stripCommentsAndStrings('const p = `M ${lerp(0, 10, 0.5)},0`; // fakeSym');
  if (!/\blerp\b/.test(tplSample) || /\bfakeSym\b/.test(tplSample)) {
    fail('stripCommentsAndStrings() failed template interpolation preservation check');
  }
}

// 5. Every style pack must have an index.js barrel that resolves cleanly in Node ESM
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
console.log(`\nALL CHECKS PASSED (${jsFiles.length} JS files, ${htmlFiles.length} HTML scenes verified).`);
