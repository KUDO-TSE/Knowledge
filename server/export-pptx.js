// PowerPoint export (16:9, KUDO corporate). Each section becomes one or more slides: text first, then each table
// and each diagram on its own slide, so nothing is squeezed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PptxGenJS from 'pptxgenjs';
import JSZip from 'jszip';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// KUDO Basic Template (Marketing & Product workspace): its slide artwork, Martel titles and Gordita text.
const img = (n) => `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, 'server', 'assets', n)).toString('base64')}`;
const BG_TITLE = img('slide-title.jpg');
const BG_CONTENT = img('slide-content.jpg');
const C = { navy: '11374F', blue: '1B5C84', slate: '4C607B', coral: 'DB6539', ink: '231F20', grey: '5B6B78', line: '9CAAB3', pastel: 'C8E2F3', amberInk: '5E4800' };
const FONT = 'Gordita';
const TITLE_FONT = 'Martel';

const textRuns = (rs, base = {}) => exportRuns(rs).map((r) => ({
  text: r.confirm ? `[${r.text}]` : r.text,
  options: { bold: base.bold || r.bold || r.confirm, italic: r.italic, color: r.confirm ? C.amberInk : base.color || C.ink, fontFace: r.code ? 'Consolas' : FONT, ...(r.link && /^https?:/.test(r.link) ? { hyperlink: { url: r.link } } : {}) },
}));

const lines = (s, per = 95) => Math.max(1, Math.ceil(s.length / per));

export async function toPptx(spec) {
  const images = await diagramImages(spec, toBlocks, { aspect: 2.2, width: 2400 });
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  pptx.title = spec.title;
  pptx.defineSlideMaster({ title: 'CONTENT', background: { data: BG_CONTENT } });

  const cover = pptx.addSlide();
  cover.background = { data: BG_TITLE };
  cover.addText(spec.title, { x: 0.75, y: 2.2, w: 6.4, h: 2.0, fontFace: TITLE_FONT, fontSize: 34, bold: true, color: C.ink, valign: 'bottom', margin: 0, fit: 'shrink' });
  if (spec.subtitle) cover.addText(spec.subtitle, { x: 0.75, y: 4.3, w: 6.4, h: 0.7, fontFace: FONT, fontSize: 16, color: C.slate, valign: 'top', margin: 0, fit: 'shrink' });
  cover.addText(`${spec.doc_type || 'Document'}  |  ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, { x: 0.75, y: 5.1, w: 6.4, h: 0.4, fontFace: FONT, fontSize: 11, color: C.slate, margin: 0 });

  const newSlide = (title) => {
    const s = pptx.addSlide({ masterName: 'CONTENT' });
    s.addText(title, { x: 0.6, y: 0.35, w: 12.1, h: 0.8, fontFace: TITLE_FONT, fontSize: 26, bold: true, color: C.ink, margin: 0, valign: 'middle', fit: 'shrink' });
    return s;
  };

  for (const sec of spec.sections) {
    const blocks = toBlocks(sec.markdown);
    const text = []; const objects = [];
    for (const b of blocks) {
      if (b.type === 'table' || b.type === 'diagram') { objects.push(b); continue; }
      if (b.type === 'heading') text.push({ runs: textRuns(b.runs, { bold: true, color: C.slate }), opts: { paraSpaceBefore: 6 }, n: lines(b.runs.map((r) => r.text).join('')) });
      else if (b.type === 'para') text.push({ runs: textRuns(b.runs), opts: {}, n: lines(b.runs.map((r) => r.text).join('')) });
      else if (b.type === 'list') for (const it of b.items) text.push({ runs: textRuns(it.runs), opts: { bullet: it.ordered ? { type: 'number' } : true, indentLevel: it.level }, n: lines(it.runs.map((r) => r.text).join(''), 88) });
      else if (b.type === 'callout') for (const x of b.blocks.filter((y) => y.type === 'para')) text.push({ runs: [{ text: `${b.variant === 'warning' ? 'Warning' : b.variant === 'tip' ? 'Tip' : 'Note'}: `, options: { bold: true, color: b.variant === 'warning' ? C.coral : C.slate, fontFace: FONT } }, ...textRuns(x.runs)], opts: {}, n: lines(x.runs.map((r) => r.text).join('')) });
      else if (b.type === 'code') text.push({ runs: [{ text: b.text, options: { fontFace: 'Consolas', color: C.ink } }], opts: {}, n: b.text.split('\n').length });
    }
    // Text slides: about 14 lines each.
    const pages = []; let cur = []; let n = 0;
    for (const t of text) { if (n + t.n > 14 && cur.length) { pages.push(cur); cur = []; n = 0; } cur.push(t); n += t.n; }
    if (cur.length) pages.push(cur);
    pages.forEach((pg, i) => {
      const s = newSlide(i ? `${sec.heading} (continued)` : sec.heading);
      const arr = [];
      // Paragraph options (bullet, spacing) go on the first run of a paragraph only: pptxgenjs writes them as paragraph
      // properties wherever it finds them, and properties in the middle of a paragraph break the bullets.
      pg.forEach((t, k) => t.runs.forEach((r, j) => arr.push({ text: r.text, options: { ...r.options, ...(j === 0 ? { ...t.opts, paraSpaceAfter: 6 } : {}), ...(j === t.runs.length - 1 && k < pg.length - 1 ? { breakLine: true } : {}) } })));
      s.addText(arr, { x: 0.6, y: 1.35, w: 12.1, h: 5.3, fontFace: FONT, fontSize: 16, color: C.ink, valign: 'top', margin: 0, fit: 'shrink' });
    });
    for (const o of objects) {
      if (o.type === 'diagram') {
        const s = newSlide(sec.heading);
        const { png, width, height } = images.get(o.raw);
        let w = 12.1; let h = (height / width) * w;
        if (h > 5.25) { h = 5.25; w = (width / height) * h; }
        s.addImage({ data: `data:image/png;base64,${png.toString('base64')}`, x: 0.6 + (12.1 - w) / 2, y: 1.3, w, h });
      } else {
        const cols = Math.max(o.header.length, ...o.rows.map((r) => r.length));
        const rowsPer = 7;
        for (let i = 0; i < Math.max(1, o.rows.length); i += rowsPer) {
          const s = newSlide(i ? `${sec.heading} (continued)` : sec.heading);
          const head = Array.from({ length: cols }, (_, c) => ({ text: textRuns(o.header[c] || []).map((r) => r.text).join(''), options: { bold: true, color: C.slate, fill: { color: C.pastel } } }));
          const body = o.rows.slice(i, i + rowsPer).map((r) => Array.from({ length: cols }, (_, c) => ({ text: textRuns(r[c] || []) })));
          s.addTable([head, ...body], { x: 0.6, y: 1.3, w: 12.1, colW: Array(cols).fill(12.1 / cols), fontFace: FONT, fontSize: 12, color: C.ink, border: { type: 'solid', pt: 0.75, color: C.line }, valign: 'middle', margin: 0.06, autoPage: false });
        }
      }
    }
    if (!pages.length && !objects.length) newSlide(sec.heading);
  }
  return fixParagraphs(await pptx.write({ outputType: 'nodebuffer' }));
}

// pptxgenjs writes paragraph properties before every run, not only at the start of the paragraph. PowerPoint reads
// the first one and LibreOffice drops the bullet: keep only the first <a:pPr> of each paragraph.
async function fixParagraphs(buf) {
  const zip = await JSZip.loadAsync(buf);
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async('string');
    zip.file(name, xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (whole, inner) => {
      let seen = false;
      return `<a:p>${inner.replace(/<a:pPr\b[^>]*\/>|<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/g, (pp) => { if (seen) return ''; seen = true; return pp; })}</a:p>`;
    }));
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
