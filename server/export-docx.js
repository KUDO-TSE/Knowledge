// Word export, in the KUDO corporate style (A4, Arial, navy headings, KUDO logo in the header).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, ImageRun, LevelFormat, Packer, PageNumber,
  Paragraph, ShadingType, LineRuleType, Table, TableCell, TableRow, TextRun, WidthType, ExternalHyperlink,
} from 'docx';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOGO = fs.readFileSync(path.join(ROOT, 'public', 'kudo-logo-navy.png'));
const C = { navy: '11374F', blue: '1B5C84', sky: '48A1D8', coral: 'DB6539', grey: '5B6B78', line: 'C9D3DB', tint: 'F3F8FC', amber: 'FFF1C2', amberInk: '7A5A00', warn: 'FBE6DC' };
const FONT = 'Arial';
const CONTENT_W = 9026; // A4 width minus 1 inch margins, in DXA

const runs = (rs, base = {}) => exportRuns(rs).flatMap((r) => {
  const parts = r.text.split('\n');
  return parts.map((t, i) => {
    const opt = { text: r.confirm ? `[${t}]` : t, font: r.code ? 'Consolas' : FONT, bold: base.bold || r.bold || r.confirm, italics: r.italic, color: r.confirm ? C.amberInk : base.color, size: base.size, break: i ? 1 : undefined };
    if (r.confirm) opt.shading = { type: ShadingType.CLEAR, color: 'auto', fill: C.amber };
    const run = new TextRun(opt);
    return r.link && /^https?:/.test(r.link) ? new ExternalHyperlink({ link: r.link, children: [new TextRun({ ...opt, color: C.blue, underline: {} })] }) : run;
  });
});

function diagramImage(raw, ctx) {
  const { png, width, height } = ctx.images.get(raw);
  let w = 600; let h = Math.round((height / width) * w);
  if (h > 560) { w = Math.round((width / height) * 560); h = 560; } // keeps the heading and the drawing on one page
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 200 }, children: [new ImageRun({ type: 'png', data: png, transformation: { width: w, height: h } })] });
}

function table(b) {
  const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
  const widths = Array.from({ length: cols }, () => Math.floor(CONTENT_W / cols));
  widths[cols - 1] += CONTENT_W - widths.reduce((a, x) => a + x, 0);
  const border = { style: BorderStyle.SINGLE, size: 4, color: C.line };
  const cell = (rs, i, head) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA },
    shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: C.navy } : undefined,
    margins: { top: 80, bottom: 80, left: 110, right: 110 },
    borders: { top: border, bottom: border, left: border, right: border },
    children: [new Paragraph({ children: runs(rs || [], head ? { bold: true, color: 'FFFFFF', size: 19 } : { size: 19 }) })],
  });
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: Array.from({ length: cols }, (_, i) => cell(b.header[i], i, true)) }),
      ...b.rows.map((r) => new TableRow({ cantSplit: true, children: Array.from({ length: cols }, (_, i) => cell(r[i], i, false)) }))],
  });
}

function blocks(list, out, ctx) {
  for (const b of list) {
    if (b.type === 'heading') out.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: runs(b.runs) }));
    else if (b.type === 'para') out.push(new Paragraph({ spacing: { after: 140 }, children: runs(b.runs) }));
    else if (b.type === 'list') {
      const ref = b.ordered ? `num${ctx.lists++}` : 'bullets';
      if (b.ordered) ctx.numbering.push(numbered(ref));
      for (const it of b.items) out.push(new Paragraph({ numbering: { reference: it.ordered ? ref : 'bullets', level: Math.min(it.level, 2) }, spacing: { after: 80 }, children: runs(it.runs) }));
    } else if (b.type === 'table') { out.push(table(b)); out.push(new Paragraph({ spacing: { after: 120 }, children: [] })); } else if (b.type === 'callout') {
      const warn = b.variant === 'warning';
      const label = { note: 'Note', tip: 'Tip', warning: 'Warning' }[b.variant] || 'Note';
      b.blocks.forEach((x, i) => {
        if (x.type !== 'para' && x.type !== 'list') return;
        const rs = x.type === 'para' ? x.runs : x.items.flatMap((it) => [{ text: '• ' }, ...it.runs, { text: '\n' }]);
        out.push(new Paragraph({
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: warn ? C.warn : C.tint },
          border: { left: { style: BorderStyle.SINGLE, size: 24, color: warn ? C.coral : C.sky, space: 8 } },
          indent: { left: 160, right: 160 }, spacing: { before: i ? 0 : 120, after: 160 },
          children: [...(i ? [] : [new TextRun({ text: `${label}: `, bold: true, font: FONT, color: warn ? C.coral : C.blue })]), ...runs(rs)],
        }));
      });
    } else if (b.type === 'diagram') out.push(diagramImage(b.raw, ctx));
    else if (b.type === 'code') b.text.split('\n').forEach((l) => out.push(new Paragraph({ shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F5F7' }, children: [new TextRun({ text: l || ' ', font: 'Consolas', size: 18 })] })));
  }
}

const numbered = (reference) => ({ reference, levels: [0, 1, 2].map((level) => ({ level, format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][level], text: `%${level + 1}.`, alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400 + level * 360, hanging: 320 } } } })) });

export async function toDocx(spec) {
  const ctx = { lists: 0, numbering: [], images: await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 }) };
  const body = [];
  body.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: spec.title })] }));
  if (spec.subtitle) body.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: spec.subtitle, color: C.grey, size: 26, font: FONT })] }));
  body.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.sky, space: 6 } }, spacing: { after: 240 }, children: [new TextRun({ text: `${spec.doc_type || 'Document'}  |  ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, color: C.grey, size: 18, font: FONT })] }));
  for (const s of spec.sections) {
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: s.heading })] }));
    blocks(toBlocks(s.markdown), body, ctx);
  }
  const heading = (size, color, before, after) => ({ run: { font: FONT, size, bold: true, color }, paragraph: { spacing: { before, after, line: 264, lineRule: LineRuleType.AUTO }, keepNext: true, keepLines: true } });
  const doc = new Document({
    creator: 'KUDO Knowledge', title: spec.title,
    styles: {
      default: { document: { run: { font: FONT, size: 21, color: '222B33' }, paragraph: { spacing: { line: 288, lineRule: LineRuleType.AUTO } } } },
      paragraphStyles: [
        { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', ...heading(44, C.navy, 0, 80) },
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...heading(30, C.navy, 320, 120) },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...heading(25, C.blue, 240, 100) },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...heading(22, C.blue, 200, 80) },
      ],
    },
    numbering: {
      config: [
        { reference: 'bullets', levels: [0, 1, 2].map((level) => ({ level, format: LevelFormat.BULLET, text: ['•', '–', '◦'][level], alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400 + level * 360, hanging: 280 } } } })) },
        ...ctx.numbering,
      ],
    },
    sections: [{
      properties: { page: { margin: { top: 1500, bottom: 1200, left: 1440, right: 1440, header: 700, footer: 560 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new ImageRun({ type: 'png', data: LOGO, transformation: { width: 84, height: 25 } })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } }, children: [
        new TextRun({ text: 'Generated with KUDO Knowledge', color: C.grey, size: 16, font: FONT }),
        new TextRun({ children: ['\tPage ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], color: C.grey, size: 16, font: FONT }),
      ], tabStops: [{ type: 'right', position: CONTENT_W }] })] }) },
      children: body,
    }],
  });
  return Packer.toBuffer(doc);
}
