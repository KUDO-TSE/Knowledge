// PowerPoint export (16:9, KUDO corporate). Each section becomes one or more slides: text first, then each table
// and each diagram on its own slide, so nothing is squeezed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PptxGenJS from 'pptxgenjs';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOGO_NAVY = `data:image/png;base64,${fs.readFileSync(path.join(ROOT, 'public', 'kudo-logo-navy.png')).toString('base64')}`;
const LOGO_WHITE = `data:image/png;base64,${fs.readFileSync(path.join(ROOT, 'public', 'kudo-logo.png')).toString('base64')}`;
const C = { navy: '11374F', blue: '1B5C84', sky: '48A1D8', coral: 'DB6539', ink: '222B33', grey: '5B6B78', line: 'C9D3DB', tint: 'F3F8FC', amberInk: '8A5A00' };
const FONT = 'Arial';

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
  pptx.defineSlideMaster({
    title: 'CONTENT', background: { color: 'FFFFFF' },
    objects: [
      { rect: { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: C.navy } } },
      { image: { x: 11.75, y: 0.38, w: 1.0, h: 0.3, data: LOGO_NAVY } },
      { line: { x: 0.6, y: 7.0, w: 12.13, h: 0, line: { color: C.line, width: 0.75 } } },
      { text: { text: 'Generated with KUDO Knowledge', options: { x: 0.6, y: 7.05, w: 6, h: 0.3, fontFace: FONT, fontSize: 9, color: C.grey, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.05, w: 0.6, h: 0.3, fontFace: FONT, fontSize: 9, color: C.grey, align: 'right' },
  });

  const cover = pptx.addSlide();
  cover.background = { color: C.navy };
  cover.addImage({ data: LOGO_WHITE, x: 0.8, y: 0.8, w: 1.6, h: 0.475 });
  cover.addShape(pptx.ShapeType.rect, { x: 0.8, y: 3.05, w: 0.9, h: 0.08, fill: { color: C.sky }, line: { color: C.sky } });
  cover.addText(spec.title, { x: 0.8, y: 3.3, w: 11.5, h: 1.6, fontFace: FONT, fontSize: 38, bold: true, color: 'FFFFFF', valign: 'top', margin: 0, fit: 'shrink' });
  if (spec.subtitle) cover.addText(spec.subtitle, { x: 0.8, y: 4.95, w: 11.5, h: 0.6, fontFace: FONT, fontSize: 18, color: 'CFE3F1', margin: 0 });
  cover.addText(`${spec.doc_type || 'Document'}  |  ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, { x: 0.8, y: 6.6, w: 11.5, h: 0.4, fontFace: FONT, fontSize: 12, color: 'CFE3F1', margin: 0 });

  const newSlide = (title) => {
    const s = pptx.addSlide({ masterName: 'CONTENT' });
    s.addText(title, { x: 0.6, y: 0.35, w: 10.9, h: 0.75, fontFace: FONT, fontSize: 26, bold: true, color: C.navy, margin: 0, valign: 'middle', fit: 'shrink' });
    return s;
  };

  for (const sec of spec.sections) {
    const blocks = toBlocks(sec.markdown);
    const text = []; const objects = [];
    for (const b of blocks) {
      if (b.type === 'table' || b.type === 'diagram') { objects.push(b); continue; }
      if (b.type === 'heading') text.push({ runs: textRuns(b.runs, { bold: true, color: C.blue }), opts: { paraSpaceBefore: 6 }, n: lines(b.runs.map((r) => r.text).join('')) });
      else if (b.type === 'para') text.push({ runs: textRuns(b.runs), opts: {}, n: lines(b.runs.map((r) => r.text).join('')) });
      else if (b.type === 'list') for (const it of b.items) text.push({ runs: textRuns(it.runs), opts: { bullet: it.ordered ? { type: 'number' } : true, indentLevel: it.level }, n: lines(it.runs.map((r) => r.text).join(''), 88) });
      else if (b.type === 'callout') for (const x of b.blocks.filter((y) => y.type === 'para')) text.push({ runs: [{ text: `${b.variant === 'warning' ? 'Warning' : b.variant === 'tip' ? 'Tip' : 'Note'}: `, options: { bold: true, color: b.variant === 'warning' ? C.coral : C.blue, fontFace: FONT } }, ...textRuns(x.runs)], opts: {}, n: lines(x.runs.map((r) => r.text).join('')) });
      else if (b.type === 'code') text.push({ runs: [{ text: b.text, options: { fontFace: 'Consolas', color: C.ink } }], opts: {}, n: b.text.split('\n').length });
    }
    // Text slides: about 14 lines each.
    const pages = []; let cur = []; let n = 0;
    for (const t of text) { if (n + t.n > 14 && cur.length) { pages.push(cur); cur = []; n = 0; } cur.push(t); n += t.n; }
    if (cur.length) pages.push(cur);
    pages.forEach((pg, i) => {
      const s = newSlide(i ? `${sec.heading} (continued)` : sec.heading);
      const arr = [];
      pg.forEach((t, k) => t.runs.forEach((r, j) => arr.push({ text: r.text, options: { ...r.options, ...t.opts, breakLine: j === t.runs.length - 1 && k < pg.length - 1, paraSpaceAfter: j === t.runs.length - 1 ? 6 : undefined } })));
      s.addText(arr, { x: 0.6, y: 1.3, w: 12.1, h: 5.5, fontFace: FONT, fontSize: 16, color: C.ink, valign: 'top', margin: 0, fit: 'shrink' });
    });
    for (const o of objects) {
      if (o.type === 'diagram') {
        const s = newSlide(sec.heading);
        const { png, width, height } = images.get(o.raw);
        let w = 12.1; let h = (height / width) * w;
        if (h > 5.5) { h = 5.5; w = (width / height) * h; }
        s.addImage({ data: `data:image/png;base64,${png.toString('base64')}`, x: 0.6 + (12.1 - w) / 2, y: 1.3, w, h });
      } else {
        const cols = Math.max(o.header.length, ...o.rows.map((r) => r.length));
        const rowsPer = 7;
        for (let i = 0; i < Math.max(1, o.rows.length); i += rowsPer) {
          const s = newSlide(i ? `${sec.heading} (continued)` : sec.heading);
          const head = Array.from({ length: cols }, (_, c) => ({ text: textRuns(o.header[c] || []).map((r) => r.text).join(''), options: { bold: true, color: 'FFFFFF', fill: { color: C.navy } } }));
          const body = o.rows.slice(i, i + rowsPer).map((r) => Array.from({ length: cols }, (_, c) => ({ text: textRuns(r[c] || []) })));
          s.addTable([head, ...body], { x: 0.6, y: 1.3, w: 12.1, colW: Array(cols).fill(12.1 / cols), fontFace: FONT, fontSize: 12, color: C.ink, border: { type: 'solid', pt: 0.75, color: C.line }, valign: 'middle', margin: 0.06, autoPage: false });
        }
      }
    }
    if (!pages.length && !objects.length) newSlide(sec.heading);
  }
  return pptx.write({ outputType: 'nodebuffer' });
}
