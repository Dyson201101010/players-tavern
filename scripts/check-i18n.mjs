// Checks that every built-in language has the same structure as the Traditional Chinese reference,
// and that news.json / rules-updates.json are well formed. Exit code 1 = errors found.
import { readFileSync, readdirSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';

const REF = 'zh';
const LANGS = ['zh', 'en', 'ja', 'ko', 'fr', 'es', 'pt'];
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
const load = (f) => JSON.parse(readFileSync(f, 'utf8'));
const placeholders = (s) => (String(s).match(/\{[a-z]+\}/gi) || []).sort().join(',');
const tags = (s) => (String(s).match(/<\/?[a-z]+[^>]*>/gi) || []).map((t) => t.replace(/\s.*>/, '>')).sort().join('');

function walk(ref, cur, path, lang) {
  if (cur === undefined) return err(`[${lang}] missing: ${path}`);
  if (Array.isArray(ref)) {
    if (!Array.isArray(cur)) return err(`[${lang}] ${path} should be a list`);
    if (ref.length !== cur.length) err(`[${lang}] ${path}: ${cur.length} items, expected ${ref.length}`);
    ref.forEach((r, i) => i < cur.length && walk(r, cur[i], `${path}[${i}]`, lang));
  } else if (ref && typeof ref === 'object') {
    if (!cur || typeof cur !== 'object') return err(`[${lang}] ${path} should be an object`);
    for (const k of Object.keys(ref)) walk(ref[k], cur[k], `${path}.${k}`, lang);
    for (const k of Object.keys(cur)) if (!(k in ref)) warn(`[${lang}] extra key: ${path}.${k}`);
  } else if (typeof ref === 'string') {
    if (typeof cur !== 'string') return err(`[${lang}] ${path} should be text`);
    if (!cur.trim()) err(`[${lang}] empty text: ${path}`);
    if (placeholders(ref) !== placeholders(cur)) err(`[${lang}] placeholders differ at ${path}: "${placeholders(cur)}" vs "${placeholders(ref)}"`);
    if (tags(ref) !== tags(cur)) err(`[${lang}] HTML tags differ at ${path}`);
  }
}

const data = {};
for (const l of LANGS) {
  const f = `i18n/${l}.json`;
  if (!existsSync(f)) { err(`missing file ${f}`); continue; }
  try { data[l] = load(f); } catch (e) { err(`${f} is not valid JSON: ${e.message}`); }
}
if (data[REF]) for (const l of LANGS.filter((x) => x !== REF && data[x])) {
  walk(data[REF].T, data[l].T, 'T', l);
  walk(data[REF].RU, data[l].RU, 'RU', l);
}

// number of background styles in app.js must match the number of translated names
try {
  const app = readFileSync('assets/app.js', 'utf8');
  const n = (app.match(/\["[a-z]+","#[0-9a-fA-F]{3,6}","#[0-9a-fA-F]{3,6}","#[0-9a-fA-F]{3,6}"\]/g) || []).length;
  for (const l of Object.keys(data)) if (data[l].T.themes.length !== n) err(`[${l}] ${data[l].T.themes.length} theme names, but app.js has ${n} themes`);
} catch (e) { warn('could not read assets/app.js: ' + e.message); }

// announcements
const DATE = /^\d{4}-\d{2}-\d{2}$/;
try {
  const news = load('news.json'), ids = new Set();
  if (!Array.isArray(news)) err('news.json must be a list');
  else news.forEach((n, i) => {
    const w = `news.json #${i + 1}${n && n.id ? ` (${n.id})` : ''}`;
    if (!n.id || !/^[\w-]+$/.test(n.id)) err(`${w}: id is required and may only contain letters, digits, - and _`);
    if (ids.has(n.id)) err(`${w}: duplicate id`); ids.add(n.id);
    if (!DATE.test(n.d || '')) err(`${w}: date must look like 2026-12-31`);
    if (!n.t || !n.t.zh || !n.b || !n.b.zh) err(`${w}: Traditional Chinese title and body are required`);
    const miss = LANGS.filter((l) => !(n.t && n.t[l]) || !(n.b && n.b[l]));
    if (miss.length) warn(`${w}: no translation for ${miss.join(', ')} (the site falls back to English / Chinese)`);
  });
} catch (e) { err('news.json: ' + e.message); }

// rules changelog
try {
  const up = load('rules-updates.json');
  if (!Array.isArray(up)) err('rules-updates.json must be a list');
  else up.forEach((u, i) => {
    const w = `rules-updates.json #${i + 1}`;
    if (!u.v) err(`${w}: version (v) is required`);
    if (!DATE.test(u.d || '')) err(`${w}: date must look like 2026-05-04`);
    if (!u.t || !Array.isArray(u.t.zh) || !u.t.zh.length) err(`${w}: Traditional Chinese bullet list is required`);
    (u.ch || []).forEach((c) => { if (!(c >= 1 && c <= 5)) err(`${w}: chapter ${c} is out of range 1-5`); });
  });
} catch (e) { err('rules-updates.json: ' + e.message); }

errors.forEach((m) => console.log('ERROR  ' + m));
warnings.forEach((m) => console.log('WARN   ' + m));
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s)`);
const md = ['## 🌐 多語言完整性檢查 / i18n check', '',
  errors.length ? `❌ **${errors.length} 個錯誤**` : '✅ 沒有錯誤', '',
  ...errors.map((m) => '- ❌ ' + m), ...warnings.map((m) => '- ⚠️ ' + m)].join('\n');
writeFileSync('report.md', md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
process.exit(errors.length ? 1 : 0);
