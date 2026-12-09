// PDF export that mirrors KUDO's Document template 2026: the template's own cover and page backgrounds, Plus Jakarta
// Sans, slate headings, pastel tables and callouts, and a contents page with page numbers for long documents.
// One-pagers, checklists and flyers get the KUDO one-pager layout instead: light blue header band with a Martel Bold
// title, light blue footer band with the KUDO logo.
// Plus Jakarta Sans covers Latin, Latin Extended and Vietnamese; for other scripts the app suggests the Word export.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = (n) => path.join(ROOT, 'server', 'assets', n);
const F = (n) => path.join(ROOT, 'server', 'fonts', n);
const COVER = fs.readFileSync(A('doc-cover.jpg'));
const PAGE = fs.readFileSync(A('doc-page.jpg'));
const LOGO = fs.readFileSync(A('kudo-logo-black.png'));
const K = { slate: '#4C607B', body: '#555F6D', ink: '#231F20', blue: '#C8E2F3', pink: '#FBC2C4', yellow: '#FDEEC3', grey: '#9CAAB3', link: '#19697F' };
const LETTER = [612, 792];

export const isOnePager = (spec) => /one-?pager|flyer|checklist|cheat ?sheet|quick (start|guide)|attendee/i.test(`${spec.doc_type} ${spec.title}`);

/** True when every letter in the document is drawable with the bundled fonts. */
export function pdfSupports(spec) {
  const text = [spec.title, spec.subtitle, ...spec.sections.flatMap((s) => [s.heading, s.markdown])].join(' ');
  return !/[Ͱ-ϿЀ-ӿ֐-ࣿ฀-๿ᄀ-ᇿ　-鿿가-힯豈-﫿]/.test(text);
}

export async function toPdf(spec) {
  const images = await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 });
  const one = isOnePager(spec);
  return new Promise((resolve, reject) => {
    const M = one ? { top: 146, bottom: 64, left: 46, right: 46 } : { top: 56, bottom: 62, left: 46, right: 46 };
    const doc = new PDFDocument({ size: LETTER, margins: M, bufferPages: true, autoFirstPage: false, info: { Title: spec.title, Author: 'KUDO', Creator: 'KUDO Knowledge' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    doc.registerFont('R', F('PJS-Regular.ttf')); doc.registerFont('S', F('PJS-SemiBold.ttf')); doc.registerFont('B', F('PJS-Bold.ttf'));
    doc.registerFont('X', F('PJS-ExtraBold.ttf')); doc.registerFont('T', F('Martel-Bold.ttf'));
    const W = LETTER[0] - M.left - M.right;
    const bottom = () => doc.page.height - M.bottom;

    let cover = true;
    // Backgrounds are drawn when a page opens, so they sit under the text.
    doc.on('pageAdded', () => {
      if (one) return;
      doc.image(cover ? COVER : PAGE, 0, 0, { width: LETTER[0], height: LETTER[1] });
      cover = false;
    });
    const newPage = () => { doc.addPage(); doc.x = M.left; doc.y = M.top; };
    const ensure = (h) => { if (doc.y + h > bottom()) newPage(); };

    const write = (rs, { x = M.left, width = W, size = 10.5, color = K.body, bold = false, gap = 6, align = 'left', font } = {}) => {
      const list = exportRuns(rs);
      if (!list.length) return;
      list.forEach((r, i) => {
        const last = i === list.length - 1;
        doc.font(font || (r.code ? 'Courier' : (bold || r.bold ? 'B' : r.confirm ? 'S' : 'R'))).fontSize(size)
          .fillColor(r.confirm ? '#5E4800' : r.link ? K.link : (r.bold && !bold ? K.ink : color));
        const text = r.confirm ? `[${r.text}]` : r.text;
        const opts = { width, continued: !last, lineGap: 3, align, link: r.link && /^https?:/.test(r.link) ? r.link : null, underline: !!r.link };
        // Continuation runs must not pass x/y: pdfkit would start a new line.
        if (i === 0) doc.text(text, x, doc.y, opts); else doc.text(text, opts);
      });
      doc.moveDown(gap / (size * 1.25));
      doc.x = M.left;
    };
    const heightOf = (rs, width, size = 10.5, bold = false) => {
      doc.font(bold ? 'B' : 'R').fontSize(size);
      return doc.heightOfString(exportRuns(rs).map((r) => (r.confirm ? `[${r.text}]` : r.text)).join('') || ' ', { width, lineGap: 3 });
    };

    const table = (b) => {
      const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
      const cw = W / cols; const pad = 6; const size = 9;
      const rowH = (row, head) => Math.max(...Array.from({ length: cols }, (_, i) => heightOf(row[i] || [], cw - pad * 2, size, head))) + pad * 2;
      const drawRow = (row, head) => {
        const h = rowH(row, head);
        if (doc.y + h > bottom()) { newPage(); if (!head) drawRow(b.header, true); }
        const y = doc.y;
        for (let i = 0; i < cols; i++) {
          doc.rect(M.left + i * cw, y, cw, h).lineWidth(0.6).fillAndStroke(head ? K.blue : '#FFFFFF', K.grey);
          doc.y = y + pad;
          write(row[i] || [], { x: M.left + i * cw + pad, width: cw - pad * 2, size, color: head ? K.slate : K.body, bold: head, gap: 0 });
        }
        doc.y = y + h;
      };
      drawRow(b.header, true);
      for (const r of b.rows) drawRow(r, false);
      doc.moveDown(0.8);
    };

    const render = (blocks) => {
      for (const b of blocks) {
        if (b.type === 'heading') { ensure(48); doc.moveDown(0.35); write(b.runs, { size: 12.5, color: K.slate, font: 'S', gap: 4 }); } else if (b.type === 'para') { ensure(28); write(b.runs); } else if (b.type === 'list') {
          for (const it of b.items) {
            const lx = M.left + it.level * 16; ensure(22);
            const y = doc.y;
            if (!it.task) doc.font('B').fontSize(10.5).fillColor(K.slate).text(it.ordered ? `${it.n}.` : '•', lx, y, { width: 18 });
            doc.y = y;
            write(it.runs, { x: lx + (it.task ? 0 : 18), width: W - it.level * 16 - (it.task ? 0 : 18), gap: 3 });
          }
          doc.moveDown(0.3);
        } else if (b.type === 'table') { ensure(64); table(b); } else if (b.type === 'callout') {
          const fill = b.variant === 'warning' ? K.pink : b.variant === 'tip' ? K.yellow : K.blue;
          const label = { note: 'Note: ', tip: 'Tip: ', warning: 'Warning: ' }[b.variant] || 'Note: ';
          const inner = b.blocks.filter((x) => x.type === 'para');
          const paras = [[{ text: label, bold: true }, ...(inner[0]?.runs || [])], ...inner.slice(1).map((x) => x.runs)];
          const h = paras.reduce((s, p) => s + heightOf(p, W - 32) + 4, 0) + 18;
          ensure(h);
          const y = doc.y;
          doc.roundedRect(M.left, y, W, h, 8).fill(fill);
          doc.rect(M.left, y + 6, 3, h - 12).fill(K.ink);
          doc.y = y + 9;
          for (const p of paras) write(p, { x: M.left + 18, width: W - 32, gap: 4, color: K.ink });
          doc.y = y + h + 10;
        } else if (b.type === 'diagram') {
          const { png, width, height } = images.get(b.raw);
          let w = W; let h = (height / width) * w;
          const maxH = (LETTER[1] - M.top - M.bottom) * 0.7;
          if (h > maxH) { h = maxH; w = (width / height) * h; }
          ensure(h + 10);
          doc.image(png, M.left + (W - w) / 2, doc.y, { width: w, height: h });
          doc.y += h + 14;
        } else if (b.type === 'code') { ensure(28); doc.font('Courier').fontSize(9).fillColor(K.ink).text(b.text, M.left + 8, doc.y, { width: W - 16 }); doc.moveDown(0.6); }
      }
    };

    const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const headings = [];
    let tocPage = null;
    if (one) {
      doc.addPage();
      // One-pager header band: eyebrow, Martel Bold title, subtitle.
      doc.rect(0, 0, LETTER[0], 124).fill(K.blue);
      doc.font('S').fontSize(9).fillColor(K.slate).text(`KUDO ${spec.doc_type || ''}`.trim(), M.left, 22, { width: W - 90 });
      doc.font('T').fontSize(18).fillColor(K.ink).text(spec.title, M.left, 34, { width: W - 90, height: 66, ellipsis: true, lineGap: -4 });
      if (spec.subtitle) doc.font('R').fontSize(10).fillColor(K.slate).text(spec.subtitle, M.left, 100, { width: W - 90, height: 16, ellipsis: true });
      doc.image(LOGO, LETTER[0] - M.right - 74, 24, { width: 74 });
      doc.x = M.left; doc.y = M.top;
    } else {
      // Cover: the template's own artwork, with the title and subtitle inside its light blue panel.
      doc.addPage();
      doc.font('R').fontSize(32).fillColor(K.slate).text(spec.title, 56, 230, { width: 470, lineGap: -2 });
      if (spec.subtitle) doc.moveDown(0.3).font('R').fontSize(14).fillColor('#6B7280').text(spec.subtitle, 56, doc.y, { width: 470 });
      doc.moveDown(0.6).font('R').fontSize(10).fillColor('#6B7280').text(`${spec.doc_type || 'Document'}  |  ${date}`, 56, doc.y, { width: 470 });
      if (spec.sections.length >= 6) { newPage(); tocPage = doc.bufferedPageRange().count - 1; }
      newPage();
    }

    spec.sections.forEach((s, i) => {
      const first = toBlocks(s.markdown)[0];
      ensure(first?.type === 'diagram' ? (LETTER[1] - M.top - M.bottom) * 0.7 + 60 : 80);
      if (i) doc.moveDown(0.6);
      headings.push({ text: s.heading, page: doc.bufferedPageRange().count });
      doc.font(one ? 'X' : 'R').fontSize(one ? 14 : 19).fillColor(one ? K.ink : K.slate).text(s.heading, M.left, doc.y, { width: W });
      doc.moveDown(0.3);
      render(toBlocks(s.markdown));
    });

    // Contents page with real page numbers, now that they are known.
    if (tocPage != null) {
      doc.switchToPage(tocPage);
      doc.font('R').fontSize(19).fillColor(K.slate).text('Contents', M.left, M.top, { width: W });
      doc.moveDown(0.8);
      for (const h of headings) {
        const y = doc.y;
        doc.font('R').fontSize(11).fillColor(K.body).text(h.text, M.left, y, { width: W - 40, lineBreak: false, ellipsis: true });
        doc.text(String(h.page), M.left + W - 40, y, { width: 40, align: 'right', lineBreak: false });
        doc.moveTo(M.left, y + 17).lineTo(M.left + W, y + 17).lineWidth(0.4).stroke('#E5E7EB');
        doc.y = y + 24;
      }
    }

    // Footers: page numbers on template pages (the artwork carries the logo), the one-pager footer band otherwise.
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      doc.page.margins.bottom = 0; // writing in the footer must not open a new page
      if (one) {
        doc.rect(0, LETTER[1] - 40, LETTER[0], 40).fill(K.blue);
        doc.image(LOGO, M.left, LETTER[1] - 28, { width: 52 });
        doc.font('S').fontSize(8.5).fillColor(K.ink).text(`kudo.ai${range.count > 1 ? `   |   ${i + 1} / ${range.count}` : ''}`, M.left, LETTER[1] - 25, { width: W, align: 'right', lineBreak: false });
      } else if (i > 0) {
        doc.font('R').fontSize(8).fillColor('#9CA3AF').text(String(i + 1), LETTER[0] / 2 - 20, LETTER[1] - 34, { width: 40, align: 'center', lineBreak: false });
      }
    }
    doc.end();
  });
}
