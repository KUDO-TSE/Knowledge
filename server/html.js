// Section Markdown -> preview HTML. Everything is escaped here; nothing written by Claude reaches the page raw.
import { toBlocks } from './markdown.js';
import { diagramSvg } from './diagram.js';
import { imageUrl, CATALOG } from './images.js';

const KIND = new Map(CATALOG.map((c) => [`kudo:${c.id}`, c.kind]));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function runs(rs) {
  return (rs || []).map((r) => {
    if (r.source) return `<button type="button" class="src" data-src="${esc(r.source)}" title="Source ${esc(r.source)}">${esc(r.source.slice(1))}</button>`;
    let t = esc(r.text).replace(/\n/g, '<br>');
    if (r.code) t = `<code>${t}</code>`;
    if (r.bold) t = `<strong>${t}</strong>`;
    if (r.italic) t = `<em>${t}</em>`;
    if (r.link && /^https?:\/\//.test(r.link)) t = `<a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
    if (r.confirm) t = `<mark class="confirm">${t}</mark>`;
    return t;
  }).join('');
}

function list(items) {
  let html = ''; const stack = [];
  for (const it of items) {
    while (stack.length > it.level + 1) html += `</li></${stack.pop()}>`;
    if (stack.length === it.level + 1) html += '</li>';
    while (stack.length < it.level + 1) { const tag = it.ordered ? 'ol' : 'ul'; stack.push(tag); html += `<${tag}>`; }
    html += `<li>${runs(it.runs)}`;
  }
  while (stack.length) html += `</li></${stack.pop()}>`;
  return html;
}

export async function blocksHtml(blocks, ctx = {}) {
  let diagram = 0;
  const parts = await Promise.all(blocks.map(async (b) => {
    if (b.type === 'heading') return `<h4>${runs(b.runs)}</h4>`;
    if (b.type === 'para') return `<p>${runs(b.runs)}</p>`;
    if (b.type === 'list') return list(b.items);
    if (b.type === 'table') return `<div class="table-wrap"><table><thead><tr>${b.header.map((c) => `<th>${runs(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${runs(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (b.type === 'callout') return `<aside class="callout ${b.variant}"><span class="callout-label">${{ note: 'Note', tip: 'Tip', warning: 'Warning' }[b.variant] || 'Note'}</span>${await blocksHtml(b.blocks, ctx)}</aside>`;
    if (b.type === 'image') {
      const url = imageUrl(b.ref, ctx.docId);
      if (!url) return `<p class="missing-picture">Picture not found: ${esc(b.ref)}</p>`;
      return `<figure class="picture ${esc(KIND.get(b.ref) || 'photo')}"><img src="${esc(url)}" alt="${esc(b.caption)}" loading="lazy">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`;
    }
    if (b.type === 'diagram') return `<figure class="diagram" data-diagram="${diagram++}">${await diagramSvg(b.raw, { aspect: 1.4 })}</figure>`;
    if (b.type === 'code') return `<pre><code>${esc(b.text)}</code></pre>`;
    return '';
  }));
  return parts.join('\n');
}

export const sectionHtml = async (md, ctx) => blocksHtml(toBlocks(md), ctx);
