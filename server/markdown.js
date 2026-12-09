// A section's Markdown -> simple blocks that every renderer shares (preview, Word, PDF, PowerPoint).
// Runs carry the inline style. [[To confirm: ...]] becomes a run with confirm:true. [S#] source markers are kept
// as runs with source:'S#' for the preview and dropped by the exporters.
import { Lexer } from 'marked';

const OPEN = '⟦'; const CLOSE = '⟧';
const SRC_OPEN = '⦃'; const SRC_CLOSE = '⦄';

function pre(md) {
  return String(md || '')
    .replace(/\[\[\s*To confirm\s*:?\s*([\s\S]*?)\]\]/gi, (_, x) => `${OPEN}${x.trim()}${CLOSE}`)
    .replace(/\[\[([\s\S]*?)\]\]/g, (_, x) => `${OPEN}${x.trim()}${CLOSE}`)
    .replace(/\[(S\d+(?:\s*,\s*S\d+)*)\]/g, (_, x) => x.split(/\s*,\s*/).map((s) => `${SRC_OPEN}${s}${SRC_CLOSE}`).join(''));
}

function splitMarks(text, style) {
  const out = [];
  const re = new RegExp(`${OPEN}([^${CLOSE}]*)${CLOSE}|${SRC_OPEN}(S\\d+)${SRC_CLOSE}`, 'g');
  let last = 0; let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ ...style, text: text.slice(last, m.index) });
    if (m[1] != null) out.push({ ...style, text: `To confirm: ${m[1]}`, confirm: true });
    else out.push({ text: m[2], source: m[2] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ ...style, text: text.slice(last) });
  return out;
}

const decode = (s) => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function inline(tokens = [], style = {}) {
  const out = [];
  for (const t of tokens) {
    if (t.type === 'strong') out.push(...inline(t.tokens, { ...style, bold: true }));
    else if (t.type === 'em') out.push(...inline(t.tokens, { ...style, italic: true }));
    else if (t.type === 'del') out.push(...inline(t.tokens, style));
    else if (t.type === 'codespan') out.push(...splitMarks(decode(t.text), { ...style, code: true }));
    else if (t.type === 'link') out.push(...inline(t.tokens, { ...style, link: t.href }));
    else if (t.type === 'br') out.push({ ...style, text: '\n' });
    else if (t.tokens) out.push(...inline(t.tokens, style));
    else out.push(...splitMarks(decode(t.text ?? t.raw ?? ''), style));
  }
  return merge(out);
}
function merge(runs) {
  const out = [];
  for (const r of runs) {
    const p = out[out.length - 1];
    if (p && !r.source && !p.source && !!p.bold === !!r.bold && !!p.italic === !!r.italic && !!p.code === !!r.code && !!p.confirm === !!r.confirm && p.link === r.link && !r.confirm) p.text += r.text;
    else if (r.text) out.push({ ...r });
  }
  return out;
}

function listItems(t, level, ordered, out) {
  t.items.forEach((it, i) => {
    const textTokens = []; const nested = [];
    for (const c of it.tokens) if (c.type !== 'checkbox') (c.type === 'list' ? nested : textTokens).push(c);
    const runs = inline(textTokens.flatMap((c) => (c.type === 'text' || c.type === 'paragraph' ? (c.tokens || [c]) : [c])).filter((c) => c.type !== 'checkbox'));
    if (it.task && runs[0]) runs[0].text = runs[0].text.replace(/^\[[ xX]\]\s*/, '');
    if (it.task) runs.unshift({ text: it.checked ? '\u2611 ' : '\u2610 ' });
    out.push({ runs, level, n: (Number(t.start) || 1) + i, ordered, task: !!it.task });
    for (const n of nested) listItems(n, level + 1, n.ordered, out);
  });
}

// A paragraph made only of pictures (and spaces) is a picture block: ![Caption](kudo:id) on its own line.
const isPicture = (t) => t.tokens?.some((k) => k.type === 'image') && t.tokens.every((k) => k.type === 'image' || (k.type === 'text' && !k.text.trim()) || k.type === 'br');

export function toBlocks(md) {
  const out = [];
  const walk = (tokens) => {
    for (const t of tokens) {
      if (t.type === 'space' || t.type === 'hr') continue;
      if (t.type === 'heading') out.push({ type: 'heading', level: t.depth, runs: inline(t.tokens) });
      else if (t.type === 'paragraph' && isPicture(t)) for (const x of t.tokens.filter((k) => k.type === 'image')) out.push({ type: 'image', ref: x.href, caption: decode(x.text || x.title || '').replace(/[⟦⟧⦃⦄]/g, '').trim() });
      else if (t.type === 'paragraph') out.push({ type: 'para', runs: inline(t.tokens) });
      else if (t.type === 'text') out.push({ type: 'para', runs: inline(t.tokens || [t]) });
      else if (t.type === 'list') { const items = []; listItems(t, 0, t.ordered, items); out.push({ type: 'list', ordered: t.ordered, items }); }
      else if (t.type === 'table') out.push({ type: 'table', header: t.header.map((c) => inline(c.tokens)), rows: t.rows.map((r) => r.map((c) => inline(c.tokens))) });
      else if (t.type === 'blockquote') {
        const inner = toBlocks(t.text.replace(/⟦/g, '[[To confirm: ').replace(/⟧/g, ']]'));
        const first = inner[0]?.runs?.[0]?.text || '';
        const m = first.match(/^(Note|Tip|Warning|Important)\s*:?\s*/i);
        let variant = 'note';
        if (m) { variant = m[1].toLowerCase() === 'warning' || m[1].toLowerCase() === 'important' ? 'warning' : m[1].toLowerCase(); inner[0].runs[0].text = first.slice(m[0].length).trimStart(); if (!inner[0].runs[0].text) inner[0].runs.shift(); if (inner[0].runs[0]) inner[0].runs[0].text = inner[0].runs[0].text.trimStart(); }
        out.push({ type: 'callout', variant, blocks: inner });
      } else if (t.type === 'code') {
        if (/^diagram/i.test(t.lang || '')) out.push({ type: 'diagram', raw: t.text });
        else out.push({ type: 'code', text: t.text });
      } else if (t.type === 'html') out.push({ type: 'para', runs: [{ text: t.text.replace(/<[^>]+>/g, '') }] });
    }
  };
  walk(new Lexer({ gfm: true }).lex(pre(md)));
  return out;
}

/** Plain text of runs, without source markers (exports). */
export const plain = (runs) => (runs || []).filter((r) => !r.source).map((r) => r.text).join('').replace(/[ \t]+\n/g, '\n').trim();

/** Count the [[To confirm]] items left in a document. */
export const confirmCount = (spec) => (spec?.sections || []).reduce((n, s) => n + (String(s.markdown).match(/\[\[[\s\S]*?\]\]/g) || []).length, 0);

/** Runs for an exported file: source markers removed, and the space left before them tidied. */
export function exportRuns(runs) {
  const out = [];
  for (const r of runs || []) {
    if (r.source) { const p = out[out.length - 1]; if (p) p.text = p.text.replace(/[ \t]+$/, ''); continue; }
    out.push({ ...r });
  }
  return out.filter((r) => r.text);
}

/** Title or subtitle text for an export: [[To confirm: x]] becomes [x], source markers go. */
export const bare = (t) => (t == null ? t : String(t).replace(/\[\[\s*(?:To confirm\s*:?\s*)?([\s\S]*?)\]\]/gi, '[$1]').replace(/\s*\[S\d+(?:\s*,\s*S\d+)*\]/g, ''));
