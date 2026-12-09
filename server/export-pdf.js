// PDF export, in the same KUDO corporate style as the Word file. Nunito covers Latin, Cyrillic and Vietnamese;
// for scripts it doesn't cover (Arabic, Hebrew, Chinese, Japanese, Korean...) the app suggests the Word export.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages, BRAND } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOGO = fs.readFileSync(path.join(ROOT, 'public', 'kudo-logo-navy.png'));
const F = (n) => path.join(ROOT, 'server', 'fonts', n);
const INK = '#222B33';
const M = { top: 78, bottom: 70, left: 64, right: 64 };

/** True when every letter in the document is drawable with Nunito. */
export function pdfSupports(spec) {
  const text = [spec.title, spec.subtitle, ...spec.sections.flatMap((s) => [s.heading, s.markdown])].join(' ');
  return !/[֐-ࣿ฀-๿ᄀ-ᇿ　-鿿가-힯豈-﫿]/.test(text);
}

export async function toPdf(spec) {
  const images = await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 });
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: M, bufferPages: true, info: { Title: spec.title, Creator: 'KUDO Knowledge' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    doc.registerFont('R', F('Nunito-Regular.ttf')); doc.registerFont('B', F('Nunito-Bold.ttf')); doc.registerFont('X', F('Nunito-ExtraBold.ttf'));
    const W = doc.page.width - M.left - M.right;
    const bottom = () => doc.page.height - M.bottom;
    const ensure = (h) => { if (doc.y + h > bottom()) doc.addPage(); };

    const write = (rs, { x = M.left, width = W, size = 10.5, color = INK, bold = false, gap = 6, align = 'left' } = {}) => {
      const list = exportRuns(rs);
      if (!list.length) return;
      doc.x = x;
      list.forEach((r, i) => {
        const last = i === list.length - 1;
        const font = r.code ? 'Courier' : (bold || r.bold || r.confirm ? 'B' : 'R');
        doc.font(font).fontSize(size).fillColor(r.confirm ? '#8A5A00' : r.link ? BRAND.blue : color);
        const text = r.confirm ? `[${r.text}]` : r.text;
        const opts = { width, continued: !last, lineGap: 2.5, align, link: r.link && /^https?:/.test(r.link) ? r.link : null, underline: !!r.link };
        // Continuation runs must not pass x/y: pdfkit would start a new line.
        if (i === 0) doc.text(text, x, doc.y, opts); else doc.text(text, opts);
      });
      doc.moveDown(gap / (size * 1.2));
      doc.x = M.left;
    };
    const heightOf = (rs, width, size = 10.5, bold = false) => {
      doc.font(bold ? 'B' : 'R').fontSize(size);
      return doc.heightOfString(exportRuns(rs).map((r) => (r.confirm ? `[${r.text}]` : r.text)).join('') || ' ', { width, lineGap: 2.5 });
    };

    const table = (b) => {
      const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
      const cw = W / cols; const pad = 5; const size = 9;
      const rowH = (row, bold) => Math.max(...Array.from({ length: cols }, (_, i) => heightOf(row[i] || [], cw - pad * 2, size, bold))) + pad * 2;
      const drawRow = (row, head) => {
        const h = rowH(row, head);
        if (doc.y + h > bottom()) { doc.addPage(); if (!head) drawRow(b.header, true); }
        const y = doc.y;
        for (let i = 0; i < cols; i++) {
          doc.rect(M.left + i * cw, y, cw, h).lineWidth(0.6).fillAndStroke(head ? BRAND.navy : '#FFFFFF', BRAND.line);
          doc.y = y + pad;
          write(row[i] || [], { x: M.left + i * cw + pad, width: cw - pad * 2, size, color: head ? '#FFFFFF' : INK, bold: head, gap: 0 });
        }
        doc.y = y + h;
      };
      drawRow(b.header, true);
      for (const r of b.rows) drawRow(r, false);
      doc.moveDown(0.8);
    };

    const render = (blocks, indent = 0) => {
      for (const b of blocks) {
        if (b.type === 'heading') { ensure(40); doc.moveDown(0.3); write(b.runs, { size: 12, color: BRAND.blue, bold: true, gap: 4 }); } else if (b.type === 'para') { ensure(30); write(b.runs, { x: M.left + indent, width: W - indent }); } else if (b.type === 'list') {
          for (const it of b.items) {
            const lx = M.left + indent + it.level * 16; ensure(24);
            const y = doc.y;
            doc.font('B').fontSize(10.5).fillColor(BRAND.blue).text(it.ordered ? `${it.n}.` : '•', lx, y, { width: 18 });
            doc.y = y;
            write(it.runs, { x: lx + 18, width: W - indent - it.level * 16 - 18, gap: 3 });
          }
          doc.moveDown(0.3);
        } else if (b.type === 'table') { ensure(60); table(b); } else if (b.type === 'callout') {
          const warn = b.variant === 'warning';
          const label = { note: 'Note: ', tip: 'Tip: ', warning: 'Warning: ' }[b.variant] || 'Note: ';
          const inner = b.blocks.filter((x) => x.type === 'para');
          const first = inner.length ? [{ text: label, bold: true }, ...inner[0].runs] : [{ text: label, bold: true }];
          const paras = [first, ...inner.slice(1).map((x) => x.runs)];
          const h = paras.reduce((s, p) => s + heightOf(p, W - 30) + 4, 0) + 16;
          ensure(h);
          const y = doc.y;
          doc.rect(M.left, y, W, h).fill(warn ? '#FBE6DC' : BRAND.tint);
          doc.rect(M.left, y, 4, h).fill(warn ? BRAND.coral : BRAND.sky);
          doc.y = y + 8;
          for (const p of paras) write(p, { x: M.left + 16, width: W - 30, gap: 4 });
          doc.y = y + h + 8;
        } else if (b.type === 'diagram') {
          const { png, width, height } = images.get(b.raw);
          let w = W; let h = (height / width) * w;
          const maxH = (doc.page.height - M.top - M.bottom) * 0.62;
          if (h > maxH) { h = maxH; w = (width / height) * h; }
          ensure(h + 10);
          doc.image(png, M.left + (W - w) / 2, doc.y, { width: w, height: h });
          doc.y += h + 12;
        } else if (b.type === 'code') { ensure(30); doc.font('Courier').fontSize(9).fillColor(INK).text(b.text, M.left + 8, doc.y, { width: W - 16 }); doc.moveDown(0.6); }
      }
    };

    // Title block
    doc.font('X').fontSize(24).fillColor(BRAND.navy).text(spec.title, M.left, M.top + 6, { width: W });
    if (spec.subtitle) doc.moveDown(0.2).font('R').fontSize(13).fillColor('#5B6B78').text(spec.subtitle, { width: W });
    doc.moveDown(0.4).font('R').fontSize(9).fillColor('#5B6B78')
      .text(`${spec.doc_type || 'Document'}  |  ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, { width: W });
    doc.moveTo(M.left, doc.y + 6).lineTo(M.left + W, doc.y + 6).lineWidth(1.5).stroke(BRAND.sky);
    doc.y += 18;

    for (const s of spec.sections) {
      // Keep a heading with what follows: a diagram first needs its own height on the page.
      const first = toBlocks(s.markdown)[0];
      ensure(first?.type === 'diagram' ? (doc.page.height - M.top - M.bottom) * 0.62 + 60 : 70);
      doc.moveDown(0.5);
      doc.font('X').fontSize(15).fillColor(BRAND.navy).text(s.heading, M.left, doc.y, { width: W });
      doc.moveDown(0.35);
      render(toBlocks(s.markdown));
    }

    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      doc.page.margins.bottom = 0; // writing in the footer must not open a new page
      doc.image(LOGO, doc.page.width - M.right - 64, 30, { width: 64 });
      const fy = doc.page.height - 44;
      doc.moveTo(M.left, fy - 8).lineTo(doc.page.width - M.right, fy - 8).lineWidth(0.5).stroke(BRAND.line);
      doc.font('R').fontSize(8).fillColor('#5B6B78').text('Generated with KUDO Knowledge', M.left, fy, { width: W / 2, lineBreak: false });
      doc.text(`Page ${i + 1} of ${range.count}`, M.left + W / 2, fy, { width: W / 2, align: 'right', lineBreak: false });
    }
    doc.end();
  });
}
