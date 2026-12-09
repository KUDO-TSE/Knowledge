// PDF export in the look of KUDO's collateral (Hybrid Meetings, Mobile Link, Security Features Overview, On-site
// Technical Specifications): white pages, a light blue header band with a small "KUDO ..." line and a Martel Bold
// title, Martel section headings, Plus Jakarta Sans text, small round bullets, grey note boxes with an icon, photos in
// black rounded frames with a coloured offset, and a light blue footer band with the KUDO logo.
// Long documents open on the KUDO cover (light blue top, KUDO pattern, yellow www.kudo.ai pill).
// Plus Jakarta Sans covers Latin, Latin Extended and Vietnamese; for other scripts the app suggests the Word export.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { toBlocks, exportRuns, bare } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = (n) => path.join(ROOT, 'server', 'assets', n);
const F = (n) => path.join(ROOT, 'server', 'fonts', n);
const LOGO = fs.readFileSync(A('kudo-logo-black.png'));
const PATTERN = fs.readFileSync(A('pattern.png'));
export const K = { ink: '#231F20', blue: '#C8E2F3', pale: '#F0F9FF', pink: '#FBC2C4', yellow: '#F8C63F', cream: '#FDEEC3', grey: '#B7C3CB', line: '#D9DEE2', note: '#FAFBFB', muted: '#5B6670', link: '#19697F' };
const OFFSETS = [K.blue, K.pink, K.cream];
const LETTER = [612, 792];
const FOOT = 46; // footer band height

export const isOnePager = (spec) => /one-?pager|flyer|checklist|cheat ?sheet|quick (start|guide)|attendee|spec(ification)? sheet|technical spec/i.test(`${spec.doc_type} ${spec.title}`) && spec.sections.length <= 9;
export const hasCover = (spec) => !isOnePager(spec) && (spec.sections.length >= 6 || /proposal|rfp|tender|implementation|report|white ?paper|playbook/i.test(`${spec.doc_type} ${spec.title}`));

/** True when every letter in the document is drawable with the bundled fonts. */
export function pdfSupports(spec) {
  const text = [spec.title, spec.subtitle, ...spec.sections.flatMap((s) => [s.heading, s.markdown])].join(' ');
  return !/[Ͱ-ϿЀ-ӿ֐-ࣿ฀-๿ᄀ-ᇿ　-鿿가-힯豈-﫿]/.test(text);
}

const fit = (img, maxW, maxH) => { let w = maxW; let h = (img.height / img.width) * w; if (h > maxH) { h = maxH; w = (img.width / img.height) * h; } return { w, h }; };

export async function toPdf(spec0, ctx = {}) {
  const spec = { ...spec0, title: bare(spec0.title), subtitle: bare(spec0.subtitle), sections: spec0.sections.map((x) => ({ ...x, heading: bare(x.heading) })) };
  const resolve = ctx.image || (() => null);
  const diagrams = await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 });
  const one = isOnePager(spec);
  const cover = hasCover(spec);
  return new Promise((done, reject) => {
    const M = { top: 50, bottom: FOOT + 26, left: 44, right: 44 };
    const doc = new PDFDocument({ size: LETTER, margins: M, bufferPages: true, autoFirstPage: false, info: { Title: spec.title, Author: 'KUDO', Creator: 'KUDO Knowledge' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c)); doc.on('end', () => done(Buffer.concat(chunks))); doc.on('error', reject);
    doc.registerFont('R', F('PJS-Regular.ttf')); doc.registerFont('S', F('PJS-SemiBold.ttf')); doc.registerFont('B', F('PJS-Bold.ttf'));
    doc.registerFont('X', F('PJS-ExtraBold.ttf')); doc.registerFont('T', F('Martel-Bold.ttf'));
    const W = LETTER[0] - M.left - M.right;
    const usable = LETTER[1] - M.top - M.bottom;
    const bottom = () => LETTER[1] - M.bottom;
    const newPage = () => { doc.addPage(); doc.x = M.left; doc.y = M.top; };
    const ensure = (h) => { if (doc.y + h > bottom()) newPage(); };
    let shot = 0;

    // ---------- text ----------
    const write = (rs, { x = M.left, width = W, size = 10, color = K.ink, bold = false, gap = 5, align = 'left', font } = {}) => {
      const list = exportRuns(rs);
      if (!list.length) return;
      list.forEach((r, i) => {
        const last = i === list.length - 1;
        doc.font(font || (r.code ? 'Courier' : (bold || r.bold ? 'B' : r.confirm ? 'S' : 'R'))).fontSize(size)
          .fillColor(r.confirm ? '#5E4800' : r.link ? K.link : color);
        const text = r.confirm ? `[${r.text}]` : r.text;
        const opts = { width, continued: !last, lineGap: 2.6, align, link: r.link && /^https?:/.test(r.link) ? r.link : null, underline: !!r.link };
        if (r.confirm) opts.highlight = false;
        // Continuation runs must not pass x/y: pdfkit would start a new line.
        if (i === 0) doc.text(text, x, doc.y, opts); else doc.text(text, opts);
      });
      doc.moveDown(gap / (size * 1.25));
      doc.x = M.left;
    };
    const textOf = (rs) => exportRuns(rs).map((r) => (r.confirm ? `[${r.text}]` : r.text)).join('') || ' ';
    const heightOf = (rs, width, size = 10, font = 'R') => doc.font(font).fontSize(size).heightOfString(textOf(rs), { width, lineGap: 2.6 });
    const stripBox = (runs) => {
      const r = runs.map((x) => ({ ...x }));
      const m = r[0]?.text?.match(/^([☐☑])\s*/);
      if (m) r[0].text = r[0].text.slice(m[0].length);
      return { runs: r, box: m ? (m[1] === '☑' ? 'checked' : 'empty') : null };
    };

    // ---------- blocks ----------
    const list = (b, col) => {
      for (const it of b.items) {
        const { runs, box } = stripBox(it.runs);
        const ind = it.level * 14; const lx = col.x + ind; const tx = lx + (box ? 17 : it.ordered ? 17 : 12);
        const tw = col.w - (tx - col.x);
        ensure(Math.min(heightOf(runs, tw), 60) + 4);
        const y = doc.y;
        if (box) {
          doc.roundedRect(lx + 1, y + 1.5, 9, 9, 1.5).lineWidth(0.9).stroke(K.ink);
          if (box === 'checked') doc.moveTo(lx + 3, y + 6).lineTo(lx + 5.2, y + 8.5).lineTo(lx + 9, y + 3.5).lineWidth(1.2).stroke(K.ink);
        } else if (it.ordered) doc.font('S').fontSize(10).fillColor(K.ink).text(`${it.n}.`, lx, y, { width: 16, lineBreak: false });
        else doc.circle(lx + 3, y + 6.6, it.level ? 1.6 : 2.1).lineWidth(0.8).stroke(K.ink);
        doc.y = y;
        write(runs, { x: tx, width: tw, gap: 2.5 });
      }
      doc.moveDown(0.35);
    };

    const table = (b, col) => {
      const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
      const cw = col.w / cols; const pad = 6; const size = 8.8;
      const rowH = (row, head) => Math.max(...Array.from({ length: cols }, (_, i) => heightOf(row[i] || [], cw - pad * 2, size, head ? 'B' : 'R'))) + pad * 2;
      const drawRow = (row, head) => {
        const h = rowH(row, head);
        if (doc.y + h > bottom()) { newPage(); if (!head) drawRow(b.header, true); }
        const y = doc.y;
        for (let i = 0; i < cols; i++) {
          doc.rect(col.x + i * cw, y, cw, h).lineWidth(0.5).fillAndStroke(head ? K.blue : '#FFFFFF', K.grey);
          doc.y = y + pad;
          write(row[i] || [], { x: col.x + i * cw + pad, width: cw - pad * 2, size, bold: head, gap: 0 });
        }
        doc.y = y + h;
      };
      drawRow(b.header, true);
      for (const r of b.rows) drawRow(r, false);
      doc.moveDown(0.8);
    };

    const callout = (b, col) => {
      const label = { note: 'Note:', tip: 'Tip:', warning: 'Important:' }[b.variant] || 'Note:';
      const icon = { note: [K.blue, 'i'], tip: [K.yellow, 'i'], warning: [K.pink, '!'] }[b.variant] || [K.blue, 'i'];
      const inner = b.blocks.filter((x) => x.type === 'para' || x.type === 'list');
      const tw = col.w - 30;
      const parts = inner.flatMap((x) => (x.type === 'para' ? [{ runs: x.runs }] : x.items.map((it) => ({ runs: it.runs, bullet: true }))));
      const h = 34 + parts.reduce((s, p) => s + heightOf(p.runs, p.bullet ? tw - 12 : tw) + 4, 0) + 8;
      ensure(h + 8);
      const y = doc.y;
      doc.roundedRect(col.x + 2, y + 2, col.w, h, 12).fill('#E9EDF0');
      doc.roundedRect(col.x, y, col.w, h, 12).lineWidth(0.6).fillAndStroke(K.note, '#CFD6DC');
      doc.circle(col.x + 22, y + 19, 8).lineWidth(0.9).fillAndStroke(icon[0], K.ink);
      doc.font('X').fontSize(10).fillColor(K.ink).text(icon[1], col.x + 14, y + 13.5, { width: 16, align: 'center', lineBreak: false });
      doc.font('X').fontSize(11.5).text(label, col.x + 36, y + 12, { lineBreak: false });
      doc.y = y + 34;
      for (const p of parts) {
        if (p.bullet) { const yy = doc.y; doc.circle(col.x + 19, yy + 6.6, 2).lineWidth(0.8).stroke(K.ink); doc.y = yy; write(p.runs, { x: col.x + 26, width: tw - 12, gap: 3 }); } else write(p.runs, { x: col.x + 15, width: tw, gap: 4 });
      }
      doc.y = y + h + 12;
    };

    // A picture, framed like KUDO's collateral. Returns its drawn height.
    const picture = (img, x, y, w, h, caption) => {
      if (img.transparent || img.kind === 'diagram') {
        doc.image(img.data, x, y, { width: w, height: h });
      } else if (img.kind === 'screenshot') {
        doc.rect(x + 3, y + 3, w, h).fill('#E3E8EC');
        doc.image(img.data, x, y, { width: w, height: h });
        doc.rect(x, y, w, h).lineWidth(0.6).stroke(K.grey);
      } else {
        doc.roundedRect(x + 6, y + 6, w, h, 12).lineWidth(1.1).fillAndStroke(OFFSETS[shot++ % OFFSETS.length], K.ink);
        doc.save(); doc.roundedRect(x, y, w, h, 12).clip(); doc.image(img.data, x, y, { width: w, height: h }); doc.restore();
        doc.roundedRect(x, y, w, h, 12).lineWidth(1.1).stroke(K.ink);
      }
      let used = h + (img.transparent || img.kind === 'diagram' ? 4 : 10);
      if (caption) {
        doc.font('R').fontSize(8.3).fillColor(K.muted).text(caption, x, y + used, { width: Math.max(w, 160), align: w > 200 ? 'center' : 'left', height: 40, ellipsis: true });
        used = doc.y - y;
      }
      return used;
    };
    const maxH = (img) => usable * ({ diagram: 0.66, screenshot: 0.42, product: 0.4, portrait: 0.24, illustration: 0.3 }[img.kind] || 0.36);

    const render = (blocks, col = { x: M.left, w: W }) => {
      for (let k = 0; k < blocks.length; k++) {
        const b = blocks[k];
        if (b.type === 'heading') { ensure(48); doc.moveDown(0.3); write(b.runs, { x: col.x, width: col.w, size: b.level <= 3 ? 11.5 : 10.5, font: b.level <= 3 ? 'X' : 'B', gap: 3 }); } else if (b.type === 'para') { ensure(26); write(b.runs, { x: col.x, width: col.w }); } else if (b.type === 'list') list(b, col);
        else if (b.type === 'table') { ensure(64); table(b, col); } else if (b.type === 'callout') callout(b, col);
        else if (b.type === 'image') {
          const img = resolve(b.ref); if (!img) continue;
          const next = blocks[k + 1];
          if (next?.type === 'list' && img.kind !== 'diagram' && col.w > 300) {
            // Picture on the left, the list on the right (KUDO one-pager "Key features" layout).
            const iw = col.w * 0.46; const lw = col.w - iw - 22;
            let cap = Math.min(maxH(img), 240);
            const avail = bottom() - doc.y - 20;
            if (one && avail > 110 && avail < cap + 46) cap = avail - 46; // one-pagers shrink the picture to stay on the page
            const size = fit(img, iw, cap);
            const listH = next.items.reduce((sum, it) => sum + heightOf(stripBox(it.runs).runs, lw - 14) + 3, 0);
            const capH = b.caption ? doc.font('R').fontSize(8.3).heightOfString(b.caption, { width: Math.max(size.w, 160) }) + 2 : 0;
            const leftH = size.h + 10 + capH;
            ensure(Math.max(leftH, Math.min(listH, usable * 0.5)) + 6);
            const y = doc.y;
            picture(img, col.x, y, size.w, size.h, b.caption);
            doc.y = y + Math.max(0, (leftH - listH) / 2 - 4);
            const lx = col.x + Math.min(iw, Math.max(size.w, 160)) + 26; // a narrow picture pulls the list closer
            list(next, { x: lx, w: col.x + col.w - lx });
            doc.y = Math.max(doc.y, y + leftH) + 10;
            k++;
          } else {
            const size = fit(img, col.w * (img.kind === 'portrait' ? 0.45 : 1), maxH(img));
            ensure(size.h + (b.caption ? 12 + doc.font('R').fontSize(8.3).heightOfString(b.caption, { width: Math.max(size.w, 160) }) : 12));
            const y = doc.y;
            doc.y = y + picture(img, col.x + (col.w - size.w) / 2, y, size.w, size.h, b.caption) + 10;
          }
        } else if (b.type === 'diagram') {
          const img = diagrams.get(b.raw);
          const { w, h } = fit(img, col.w, usable * 0.7);
          ensure(h + 10);
          doc.image(img.png, col.x + (col.w - w) / 2, doc.y, { width: w, height: h });
          doc.y += h + 14;
        } else if (b.type === 'code') {
          const h = doc.font('Courier').fontSize(8.8).heightOfString(b.text, { width: col.w - 20 }) + 14;
          ensure(Math.min(h, 120));
          const y = doc.y; doc.roundedRect(col.x, y, col.w, h, 6).fill('#F3F5F7');
          doc.font('Courier').fontSize(8.8).fillColor(K.ink).text(b.text, col.x + 10, y + 7, { width: col.w - 20 }); doc.y = Math.max(doc.y, y + h) + 8;
        }
      }
    };

    // Rough height of a section in a column, to put two short ones side by side (one-pagers).
    const estimate = (heading, blocks, w) => {
      let h = doc.font('T').fontSize(15).heightOfString(heading, { width: w }) + 8;
      for (const b of blocks) {
        if (b.type === 'para') h += heightOf(b.runs, w) + 5;
        else if (b.type === 'heading') h += 22;
        else if (b.type === 'list') h += b.items.reduce((s, it) => s + heightOf(stripBox(it.runs).runs, w - 14) + 3, 0) + 6;
        else if (b.type === 'callout') h += 46 + b.blocks.reduce((s, x) => s + (x.runs ? heightOf(x.runs, w - 30) + 4 : (x.items || []).reduce((t, it) => t + heightOf(it.runs, w - 42) + 4, 0)), 0);
        else return Infinity;
      }
      return h;
    };

    // ---------- first page ----------
    const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const headings = [];
    let tocPage = null;
    const headerBand = () => {
      // Light blue band with "KUDO <type>" and the Martel title, a black rule under it (KUDO Security, Mobile Link).
      let size = 27; doc.font('T');
      while (size > 18 && doc.fontSize(size).heightOfString(spec.title, { width: W, lineGap: -3 }) > size * 2.6) size -= 1;
      const th = doc.fontSize(size).heightOfString(spec.title, { width: W, lineGap: -3 });
      const sh = spec.subtitle ? doc.font('R').fontSize(10.5).heightOfString(spec.subtitle, { width: W }) + 4 : 0;
      const bandH = 34 + th + sh + 14;
      doc.rect(0, 0, LETTER[0], bandH).fill(K.blue);
      doc.moveTo(0, bandH).lineTo(LETTER[0], bandH).lineWidth(1).stroke(K.ink);
      doc.font('R').fontSize(10.5).fillColor(K.ink).text(`KUDO ${spec.doc_type || ''}`.trim(), M.left, 20, { width: W, lineBreak: false, ellipsis: true });
      doc.font('T').fontSize(size).fillColor(K.ink).text(spec.title, M.left, 33, { width: W, lineGap: -3 });
      if (spec.subtitle) doc.font('R').fontSize(10.5).fillColor(K.ink).text(spec.subtitle, M.left, 33 + th + 2, { width: W });
      doc.x = M.left; doc.y = bandH + 22;
    };

    doc.addPage();
    if (cover) {
      // KUDO cover (Multilingual Hybrid Meetings): light blue top with the logo and the title, the KUDO pattern below.
      const split = 470;
      doc.page.margins.bottom = 0; // the pill sits low on the page: it must not open a new one
      doc.rect(0, 0, LETTER[0], split).fill(K.blue);
      doc.save(); doc.rect(0, split, LETTER[0], LETTER[1] - split).clip();
      const ph = 820 * 397 / 1800;
      for (let y = split + 2, row = 0; y < LETTER[1]; y += ph, row++) doc.image(PATTERN, -60 - (row % 2) * 70, y, { width: 820 });
      doc.restore();
      doc.moveTo(0, split).lineTo(LETTER[0], split).lineWidth(1.2).stroke(K.ink);
      doc.image(LOGO, 52, 56, { width: 118 });
      let size = 36; doc.font('T');
      while (size > 24 && doc.fontSize(size).heightOfString(spec.title, { width: 470, lineGap: -4 }) > 175) size -= 2;
      const th = doc.fontSize(size).heightOfString(spec.title, { width: 470, lineGap: -4 });
      const ty = Math.max(150, 300 - th / 2);
      doc.fillColor(K.ink).text(spec.title, 52, ty, { width: 470, lineGap: -4 });
      let y = ty + th + 10;
      if (spec.subtitle) { doc.font('R').fontSize(13).text(spec.subtitle, 52, y, { width: 430, lineGap: 1 }); y = doc.y + 8; }
      doc.font('R').fontSize(10).fillColor(K.muted).text(`${spec.doc_type || 'Document'}  |  ${date}`, 52, Math.max(y, 420), { width: 430, lineBreak: false });
      const pw = 158; const px = LETTER[0] - 52 - pw; const py = LETTER[1] - 74;
      doc.roundedRect(px, py, pw, 34, 17).lineWidth(1).fillAndStroke(K.yellow, K.ink);
      doc.font('R').fontSize(15).fillColor(K.ink).text('www.kudo.ai', px, py + 8.5, { width: pw, align: 'center', lineBreak: false });
      doc.page.margins.bottom = M.bottom;
      if (spec.sections.length >= 7) { newPage(); tocPage = doc.bufferedPageRange().count - 1; }
      newPage();
    } else headerBand();

    // ---------- sections ----------
    const secs = spec.sections.map((s) => ({ ...s, blocks: toBlocks(s.markdown) }));
    const headingSize = one ? 15.5 : 17.5;
    const sectionTitle = (text, col) => {
      headings.push({ text, page: doc.bufferedPageRange().count });
      doc.font('T').fontSize(headingSize).fillColor(K.ink).text(text, col.x, doc.y, { width: col.w, lineGap: -2 });
      doc.moveDown(0.25);
    };
    for (let i = 0; i < secs.length; i++) {
      const s = secs[i]; const n = secs[i + 1];
      const half = (W - 28) / 2;
      // One-pagers: two short sections side by side, a thin rule between rows (On-site Technical Specifications).
      if (one && n) {
        const ha = estimate(s.heading, s.blocks, half); const hb = estimate(n.heading, n.blocks, half);
        if (Math.max(ha, hb) < 250) {
          ensure(Math.max(ha, hb) + 10);
          if (i && doc.y > M.top + 40) { doc.moveTo(M.left, doc.y - 4).lineTo(M.left + W, doc.y - 4).lineWidth(0.6).stroke(K.line); doc.y += 10; }
          const y = doc.y; let end = y;
          [[s, M.left], [n, M.left + half + 28]].forEach(([x, cx]) => { doc.y = y; sectionTitle(x.heading, { x: cx, w: half }); render(x.blocks, { x: cx, w: half }); end = Math.max(end, doc.y); });
          doc.y = end + 8; i++;
          continue;
        }
      }
      // Keep the heading with the start of its section.
      const first = s.blocks[0]; let need = 90;
      if (first?.type === 'image') { const img = resolve(first.ref); const side = s.blocks[1]?.type === 'list' && img?.kind !== 'diagram'; if (img) {
        const full = fit(img, side ? W * 0.46 : W, side ? Math.min(maxH(img), 240) : maxH(img)).h + (first.caption ? 34 : 14) + 50;
        const room = bottom() - doc.y - 50;
        need = side && one && room >= 150 ? Math.min(full, room) : full; // a one-pager shrinks the picture rather than leave a gap
      } } else if (first?.type === 'diagram') { const img = diagrams.get(first.raw); need = fit(img, W, usable * 0.7).h + 50; }
      ensure(Math.min(need, usable));
      if (i && doc.y > M.top + 10) {
        if (one) { doc.moveTo(M.left, doc.y + 2).lineTo(M.left + W, doc.y + 2).lineWidth(0.6).stroke(K.line); doc.y += 14; } else doc.moveDown(0.7);
      }
      sectionTitle(s.heading, { x: M.left, w: W });
      render(s.blocks);
    }

    // ---------- contents ----------
    if (tocPage != null) {
      doc.switchToPage(tocPage);
      doc.font('T').fontSize(24).fillColor(K.ink).text('Contents', M.left, M.top + 6, { width: W });
      doc.moveDown(0.9);
      headings.forEach((h, i) => {
        const y = doc.y;
        doc.font('S').fontSize(10.5).fillColor(K.muted).text(String(i + 1).padStart(2, '0'), M.left, y, { width: 26, lineBreak: false });
        doc.font('R').fontSize(11).fillColor(K.ink).text(h.text, M.left + 30, y, { width: W - 80, lineBreak: false, ellipsis: true });
        doc.font('S').text(String(h.page), M.left + W - 40, y, { width: 40, align: 'right', lineBreak: false });
        doc.moveTo(M.left, y + 19).lineTo(M.left + W, y + 19).lineWidth(0.5).stroke(K.line);
        doc.y = y + 27;
      });
    }

    // ---------- footer band on every page but the cover ----------
    const range = doc.bufferedPageRange();
    for (let i = cover ? 1 : 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      doc.page.margins.bottom = 0; // writing in the footer must not open a new page
      const y = LETTER[1] - FOOT;
      doc.rect(0, y, LETTER[0], FOOT).fill(K.blue);
      doc.moveTo(0, y).lineTo(LETTER[0], y).lineWidth(1).stroke(K.ink);
      doc.image(LOGO, M.left, y + 14, { width: 58 });
      const right = `kudo.ai${range.count > 1 ? `   |   ${i + 1}` : ''}`;
      doc.font('R').fontSize(9).fillColor(K.ink).text(right, M.left, y + 18, { width: W, align: 'right', lineBreak: false });
    }
    doc.end();
  });
}
