// What a document is grounded in, and how the passages are picked.
// 1. KUDO course files (data/courses, data/confirmed-facts.md): the Academy's courses written out, Help Center included.
// 2. The Academy's lesson passages (data/academy.json, refreshed with npm run sync:academy).
// 3. The KUDO Help Center, searched live (public Zendesk API).
// 4. The library: validated internal documents that admins add in the app.
// 5. The files attached to the request.
// Passages are ranked by keyword relevance (BM25), the same simple approach the Academy uses for KUDOG.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { q } from './db.js';

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const HELP_CENTER = process.env.HELP_CENTER_URL || 'https://support.kudoway.com';

const STOP = new Set(('the a an and or of to in on for with is are be it this that what how do does can i my me you your we our at as by from if when '
  + 'which who why will would should there their them they about into than then so not no yes was were has have had just get got use using any some '
  + 'make create build based need want please document doc les des une pour avec dans sur est que qui').split(' '));
export const words = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .match(/[a-z0-9]+/g)?.filter((w) => w.length > 1 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(ings|ing|ies|es|s)$/, '') : w)) || [];

/** Split a long text into passages of about `size` characters, on paragraph boundaries. */
export function split(text, size = 1600) {
  const out = []; let cur = '';
  for (const para of String(text || '').split(/\n\s*\n/)) {
    if (cur && cur.length + para.length > size) { out.push(cur.trim()); cur = ''; }
    if (para.length > size * 1.5) { for (let i = 0; i < para.length; i += size) out.push(para.slice(i, i + size).trim()); continue; }
    cur += `${para}\n\n`;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

let fixed = null;
export function fixedPassages() {
  if (fixed) return fixed;
  const out = [];
  const dir = path.join(DATA, 'courses');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
    const md = fs.readFileSync(path.join(dir, f), 'utf8');
    const course = (md.match(/^#\s+(.+)$/m) || [, f])[1].trim();
    for (const part of md.split(/\n(?=## )/)) {
      const head = (part.match(/^##\s+(.+)$/m) || [, 'Overview'])[1].trim();
      for (const text of split(part, 2200)) out.push({ origin: 'KUDO course', title: `${course}: ${head}`, text });
    }
  }
  // KUDO collateral: guides, specifications and one-pagers from the Marketing & Product workspace and the team.
  const refs = path.join(DATA, 'references');
  for (const f of fs.existsSync(refs) ? fs.readdirSync(refs).filter((x) => x.endsWith('.md')).sort() : []) {
    const md = fs.readFileSync(path.join(refs, f), 'utf8');
    const title = (md.match(/^#\s+(.+)$/m) || [, f])[1].trim();
    split(md.replace(/^#.*\n/, ''), 2000).forEach((text, i) => out.push({ origin: 'KUDO collateral', title: `${title}${i ? ` (part ${i + 1})` : ''}`, text }));
  }
  try {
    const a = JSON.parse(fs.readFileSync(path.join(DATA, 'academy.json'), 'utf8'));
    for (const c of a.chunks) out.push({ origin: 'KUDO Academy lesson', title: c.title, text: c.text });
  } catch { /* the snapshot is optional */ }
  fixed = out;
  return out;
}

export const confirmedFacts = () => fs.readFileSync(path.join(DATA, 'confirmed-facts.md'), 'utf8');
export const brandGuide = () => fs.readFileSync(path.join(DATA, 'brand.md'), 'utf8');

/** BM25 ranking of passages for a set of queries. Returns passages with a score, best first. */
export function rank(passages, queries) {
  const docs = passages.map((p) => words(`${p.title} ${p.title} ${p.text}`));
  const N = docs.length || 1;
  const avg = docs.reduce((s, d) => s + d.length, 0) / N || 1;
  const df = new Map();
  for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) || 0) + 1);
  const terms = [...new Set(queries.flatMap(words))];
  return passages.map((p, i) => {
    const tf = new Map();
    for (const w of docs[i]) tf.set(w, (tf.get(w) || 0) + 1);
    let score = 0;
    for (const t of terms) {
      const f = tf.get(t); if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
      score += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * docs[i].length / avg));
    }
    return { ...p, score };
  }).filter((p) => p.score > 0).sort((a, b) => b.score - a.score);
}

const strip = (html) => String(html || '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/(p|li|h\d|tr|div)>/gi, '\n')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();

/** Search the KUDO Help Center. Never throws: an unreachable Help Center just adds nothing. */
export async function helpCenter(queries, perQuery = 3) {
  const seen = new Set(); const out = [];
  await Promise.all(queries.slice(0, 4).map(async (query) => {
    try {
      const r = await fetch(`${HELP_CENTER}/api/v2/help_center/articles/search.json?per_page=${perQuery}&query=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) return;
      for (const a of (await r.json()).results || []) {
        if (a.draft || seen.has(a.id)) continue;
        seen.add(a.id);
        out.push({ origin: 'KUDO Help Center', title: a.title, url: a.html_url, text: strip(a.body).slice(0, 5000) });
      }
    } catch { /* offline or slow: skip */ }
  }));
  return out;
}

export async function libraryPassages() {
  const rows = (await q('SELECT id,title,kind,text FROM knowledge.library WHERE NOT archived')).rows;
  return rows.flatMap((r) => split(r.text, 1800).map((text, i) => ({ origin: `Library (${r.kind})`, title: `${r.title}${i ? ` (part ${i + 1})` : ''}`, libraryId: r.id, text })));
}

/**
 * Gather the sources for one request: the best passages within a character budget, numbered S1, S2...
 * Attached files are always included first (they are what the user asked about), trimmed to their own budget.
 */
export async function gather({ queries, files = [], budget = 60000 }) {
  const picked = [];
  let used = 0;
  const add = (p, cap) => {
    const text = p.text.length > cap ? `${p.text.slice(0, cap)}\n[...]` : p.text;
    if (used + text.length > budget) return false;
    picked.push({ ...p, text }); used += text.length; return true;
  };
  for (const f of files.filter((x) => x.kind === 'text')) add({ origin: 'Attached file', title: f.name, text: f.text }, 40000);
  const [hc, lib] = await Promise.all([helpCenter(queries), libraryPassages().catch(() => [])]);
  const ranked = rank([...fixedPassages(), ...lib, ...hc], queries);
  const perTitle = new Map();
  for (const p of ranked) {
    if (picked.length >= 28) break;
    // The Academy lessons and the course files often share a title: keep the best passage of each title only.
    // A long library document may give two passages.
    const cap = p.origin.startsWith('Library') ? 2 : 1;
    if ((perTitle.get(p.title.replace(/ \(part \d+\)$/, '')) || 0) >= cap) continue;
    const key = p.title.replace(/ \(part \d+\)$/, '');
    if (add(p, 5000)) perTitle.set(key, (perTitle.get(key) || 0) + 1);
  }
  return picked.map((p, i) => ({ id: `S${i + 1}`, origin: p.origin, title: p.title, url: p.url || null, text: p.text }));
}
