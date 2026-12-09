// Word export in the look of KUDO's collateral, built on KUDO's "Document template 2026" package (embedded Plus
// Jakarta Sans, styles, settings). The template's pale artwork is swapped for the collateral artwork: the KUDO cover
// (light blue top, KUDO pattern, yellow www.kudo.ai pill) for long documents, a light blue header band for short ones,
// and the light blue footer band with the KUDO logo on every page. Titles and section headings are Martel Bold,
// embedded in the file so they show on computers without it. Pictures are framed like the PDF.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { toBlocks, exportRuns, bare } from './markdown.js';
import { diagramImages } from './diagram.js';
import { hasCover } from './export-pdf.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = (n) => path.join(ROOT, 'server', 'assets', n);
const TEMPLATE = fs.readFileSync(A('KUDO_Document_Template_2026.docx'));
const ART = { cover: fs.readFileSync(A('word-cover.png')), first: fs.readFileSync(A('word-first.png')), page: fs.readFileSync(A('word-page.png')) };
const MARTEL = fs.readFileSync(path.join(ROOT, 'server', 'fonts', 'Martel-Bold.ttf'));
const C = { ink: '231F20', blue: 'C8E2F3', pink: 'FBC2C4', yellow: 'F8C63F', grey: 'B7C3CB', line: 'CFD6DC', note: 'FAFBFB', muted: '5B6670', link: '19697F' };
const MAR = { top: 720, bottom: 1340, left: 880, right: 880 }; // twips: 36pt top, clear of the 46pt footer band
const CONTENT_W = 12240 - MAR.left - MAR.right;
const EMU = 635; // per twip
const TITLE_FONT = 'Martel';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function runs(rs, base = {}) {
  return exportRuns(rs).map((r) => {
    const pr = [];
    if (r.code) pr.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>');
    else if (base.font) pr.push(`<w:rFonts w:ascii="${base.font}" w:hAnsi="${base.font}" w:cs="${base.font}"/>`);
    if (base.bold || r.bold || r.confirm) pr.push('<w:b/><w:bCs/>');
    if (r.italic) pr.push('<w:i/><w:iCs/>');
    pr.push(`<w:color w:val="${r.link ? C.link : base.color || C.ink}"/>`);
    if (base.size) pr.push(`<w:sz w:val="${base.size}"/><w:szCs w:val="${base.size}"/>`);
    if (r.confirm) pr.push('<w:highlight w:val="yellow"/>');
    if (r.link) pr.push('<w:u w:val="single"/>');
    const text = r.confirm ? `[${r.text}]` : r.text;
    const parts = text.split('\n').map((t) => `<w:t xml:space="preserve">${esc(t)}</w:t>`).join('<w:br/>');
    return `<w:r><w:rPr>${pr.join('')}</w:rPr>${parts}</w:r>`;
  }).join('');
}

const para = (inner, { style, pPr = '', keep = false } = {}) => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${keep || /^Heading/.test(style || '') ? '<w:keepNext/>' : ''}${pPr}</w:pPr>${inner}</w:p>`;
const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
const border = (color, sz = 4) => ['top', 'left', 'bottom', 'right'].map((s) => `<w:${s} w:val="single" w:sz="${sz}" w:color="${color}"/>`).join('');
const noBorder = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="nil"/>`).join('');

function table(b) {
  const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
  const w = Math.floor(CONTENT_W / cols);
  const cell = (rs, head) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:tcBorders>${border(C.grey)}</w:tcBorders>${head ? `<w:shd w:val="clear" w:color="auto" w:fill="${C.blue}"/>` : ''}<w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>${para(runs(rs || [], { bold: head, size: 18 }), { pPr: '<w:spacing w:after="0"/>' })}</w:tc>`;
  const row = (r, head) => `<w:tr>${head ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${Array.from({ length: cols }, (_, i) => cell(r[i], head)).join('')}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${w * cols}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array.from({ length: cols }, () => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${row(b.header, true)}${b.rows.map((r) => row(r, false)).join('')}</w:tbl>${para('', { pPr: '<w:spacing w:after="120"/>' })}`;
}

// An inline picture run. frame: 'photo' (black outline), 'shot' (thin grey outline) or none.
function drawing(ctx, data, type, wTw, hTw, frame) {
  const n = ++ctx.imageCount;
  const name = `kk_pic${n}.${type === 'jpg' ? 'jpg' : 'png'}`;
  ctx.media.push({ name, data });
  const rid = `rIdKK${n}`;
  ctx.rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${name}"/>`);
  const cx = Math.round(wTw * EMU); const cy = Math.round(hTw * EMU); const id = 5000 + n;
  const ln = frame === 'photo' ? `<a:ln w="15875"><a:solidFill><a:srgbClr val="${C.ink}"/></a:solidFill></a:ln>` : frame === 'shot' ? `<a:ln w="6350"><a:solidFill><a:srgbClr val="${C.grey}"/></a:solidFill></a:ln>` : '';
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="${ln ? 12700 : 0}" t="${ln ? 12700 : 0}" r="${ln ? 12700 : 0}" b="${ln ? 12700 : 0}"/><wp:docPr id="${id}" name="Picture ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="${frame === 'photo' ? 'roundRect' : 'rect'}"><a:avLst>${frame === 'photo' ? '<a:gd name="adj" fmla="val 6000"/>' : ''}</a:avLst></a:prstGeom>${ln}</pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
const frameOf = (img) => (img.transparent || img.kind === 'diagram' ? null : img.kind === 'screenshot' ? 'shot' : 'photo');
const MAXH = { diagram: 0.62, screenshot: 0.42, product: 0.4, portrait: 0.25, illustration: 0.3 };
const PAGE_H = 15840 - MAR.top - MAR.bottom;
const fit = (img, maxW, maxH) => { let w = maxW; let h = (img.height / img.width) * w; if (h > maxH) { h = maxH; w = (img.width / img.height) * h; } return { w: Math.round(w), h: Math.round(h) }; };
const caption = (text, jc = 'center') => (text ? para(runs([{ text }], { size: 16, color: C.muted }), { pPr: `<w:jc w:val="${jc}"/><w:spacing w:before="60" w:after="200"/>` }) : '');

function picture(ctx, b) {
  const img = ctx.resolve(b.ref); if (!img) return '';
  const { w, h } = fit(img, CONTENT_W * (img.kind === 'portrait' ? 0.45 : 1), PAGE_H * (MAXH[img.kind] || 0.36));
  return para(drawing(ctx, img.data, img.type, w, h, frameOf(img)), { keep: !!b.caption, pPr: `<w:jc w:val="center"/><w:spacing w:before="120" w:after="${b.caption ? 0 : 200}"/>` }) + caption(b.caption);
}

// Picture on the left, list on the right, in a borderless two-column table (KUDO one-pager "Key features" layout).
function pictureWithList(ctx, b, l) {
  const img = ctx.resolve(b.ref); if (!img) return list(ctx, l);
  const lw = Math.round(CONTENT_W * 0.46); const rw = CONTENT_W - lw;
  const { w, h } = fit(img, lw - 200, Math.min(PAGE_H * (MAXH[img.kind] || 0.36), 4800));
  const left = para(drawing(ctx, img.data, img.type, w, h, frameOf(img)), { pPr: '<w:spacing w:after="0"/>' }) + caption(b.caption, 'left');
  return `<w:tbl><w:tblPr><w:tblW w:w="${CONTENT_W}" w:type="dxa"/><w:tblBorders>${noBorder}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${lw}"/><w:gridCol w:w="${rw}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${lw}" w:type="dxa"/></w:tcPr>${left}</w:tc><w:tc><w:tcPr><w:tcW w:w="${rw}" w:type="dxa"/><w:vAlign w:val="center"/><w:tcMar><w:left w:w="240" w:type="dxa"/></w:tcMar></w:tcPr>${list(ctx, l)}</w:tc></w:tr></w:tbl>${para('', { pPr: '<w:spacing w:after="120"/>' })}`;
}

function diagram(ctx, raw) {
  const { png, width, height } = ctx.images.get(raw);
  const { w, h } = fit({ width, height }, CONTENT_W, PAGE_H * 0.7);
  return para(drawing(ctx, png, 'png', w, h, null), { pPr: '<w:jc w:val="center"/><w:spacing w:before="120" w:after="200"/>' });
}

function list(ctx, b) {
  let numId = ctx.bulletNum;
  if (b.ordered) { numId = ctx.nextNum++; ctx.nums.push(`<w:num w:numId="${numId}"><w:abstractNumId w:val="9002"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`); }
  return b.items.map((it) => {
    const id = it.ordered ? numId : ctx.bulletNum;
    const lvl = Math.min(it.level, 2);
    return para(runs(it.runs), { style: 'ListParagraph', pPr: `${it.task ? `<w:ind w:left="${300 + lvl * 360}"/>` : `<w:numPr><w:ilvl w:val="${lvl}"/><w:numId w:val="${id}"/></w:numPr>`}<w:spacing w:after="60"/>` });
  }).join('');
}

// Grey rounded note box of the collateral, as a one-cell table.
function callout(ctx, b) {
  const label = { note: 'Note:', tip: 'Tip:', warning: 'Important:' }[b.variant] || 'Note:';
  const mark = { note: 'ⓘ ', tip: 'ⓘ ', warning: '⚠ ' }[b.variant] || 'ⓘ ';
  const inner = para(runs([{ text: mark + label }], { bold: true, size: 23 }), { pPr: '<w:spacing w:after="80"/>' })
    + b.blocks.map((x) => (x.type === 'list' ? list(ctx, x) : x.type === 'para' ? para(runs(x.runs), { pPr: '<w:spacing w:after="60"/>' }) : '')).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${CONTENT_W}" w:type="dxa"/><w:tblBorders>${border(C.line, 6)}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="160" w:type="dxa"/><w:left w:w="240" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="240" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${CONTENT_W}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${CONTENT_W}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${C.note}"/></w:tcPr>${inner}</w:tc></w:tr></w:tbl>${para('', { pPr: '<w:spacing w:after="160"/>' })}`;
}

function blocks(ctx, list_) {
  let out = '';
  for (let k = 0; k < list_.length; k++) {
    const b = list_[k];
    if (b.type === 'heading') out += para(runs(b.runs, { bold: true, size: b.level <= 3 ? 23 : 21 }), { style: 'Heading2' });
    else if (b.type === 'para') out += para(runs(b.runs));
    else if (b.type === 'list') out += list(ctx, b);
    else if (b.type === 'table') out += table(b);
    else if (b.type === 'diagram') out += diagram(ctx, b.raw);
    else if (b.type === 'image') {
      const img = ctx.resolve(b.ref);
      if (img && list_[k + 1]?.type === 'list' && img.kind !== 'diagram') { out += pictureWithList(ctx, b, list_[k + 1]); k++; } else out += picture(ctx, b);
    } else if (b.type === 'code') out += b.text.split('\n').map((l) => para(runs([{ text: l || ' ', code: true }]), { pPr: '<w:spacing w:after="0"/>' })).join('');
    else if (b.type === 'callout') out += callout(ctx, b);
  }
  return out;
}

const NUMBERING = `<w:abstractNum w:abstractNumId="9001"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map((l) => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${['o', '▪', 'o'][l]}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${360 + l * 360}" w:hanging="260"/></w:pPr><w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/><w:color w:val="${C.ink}"/><w:sz w:val="16"/></w:rPr></w:lvl>`).join('')}</w:abstractNum><w:abstractNum w:abstractNumId="9002"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map((l) => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="${['decimal', 'lowerLetter', 'lowerRoman'][l]}"/><w:lvlText w:val="%${l + 1}."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${360 + l * 360}" w:hanging="320"/></w:pPr><w:rPr><w:b/><w:color w:val="${C.ink}"/></w:rPr></w:lvl>`).join('')}</w:abstractNum>`;

// Word's font obfuscation (ECMA-376): the first 32 bytes XORed with the font key's GUID bytes, last byte first.
function obfuscate(font, guid) {
  const hex = guid.replace(/[{}-]/g, '');
  const key = Array.from({ length: 16 }, (_, i) => parseInt(hex.substr(30 - i * 2, 2), 16));
  const out = Buffer.from(font);
  for (let i = 0; i < 32; i++) out[i] ^= key[i % 16];
  return out;
}

export async function toDocx(spec0, opts = {}) {
  const spec = { ...spec0, title: bare(spec0.title), subtitle: bare(spec0.subtitle), sections: spec0.sections.map((x) => ({ ...x, heading: bare(x.heading) })) };
  const zip = await JSZip.loadAsync(TEMPLATE);
  const ctx = { resolve: opts.image || (() => null), images: await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 }), imageCount: 0, media: [], rels: [], nums: [], bulletNum: 9001, nextNum: 9002 };
  ctx.nums.push('<w:num w:numId="9001"><w:abstractNumId w:val="9001"/></w:num>');
  const cover = hasCover(spec);
  const T = { font: TITLE_FONT, bold: true };

  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  let body = '';
  if (cover) {
    // On the cover artwork: the title sits in the light blue part, under the logo.
    body += para(runs([{ text: spec.title }], { ...T, size: spec.title.length > 70 ? 56 : 68 }), { pPr: `<w:spacing w:before="3000" w:after="160" w:line="${spec.title.length > 70 ? 640 : 760}" w:lineRule="exact"/><w:ind w:left="0" w:right="1500"/>` });
    if (spec.subtitle) body += para(runs([{ text: spec.subtitle }], { size: 26 }), { pPr: '<w:spacing w:after="160"/><w:ind w:right="2000"/>' });
    body += para(runs([{ text: `${spec.doc_type || 'Document'}  |  ${date}` }], { size: 20, color: C.muted }), { pPr: '<w:spacing w:after="0"/>' });
    body += pageBreak;
  } else {
    // Inside the light blue header band of the first page.
    // Martel's tall line box is tamed with exact line heights so the title stays inside the band.
    let size = 26; let lines = Math.ceil(spec.title.length / 40);
    if (lines > 2) { size = 21; lines = Math.min(3, Math.ceil(spec.title.length / 50)); }
    body += para(runs([{ text: `KUDO ${spec.doc_type || ''}`.trim() }], { size: 21 }), { pPr: '<w:spacing w:before="0" w:after="60" w:line="280" w:lineRule="exact"/>' });
    body += para(runs([{ text: spec.title }], { ...T, size: size * 2 }), { pPr: `<w:spacing w:after="60" w:line="${Math.round(size * 1.12 * 20)}" w:lineRule="exact"/>` });
    if (spec.subtitle) body += para(runs([{ text: spec.subtitle }], { size: 20 }), { pPr: '<w:spacing w:after="0" w:line="300" w:lineRule="exact"/>' });
    const used = 17 + lines * size * 1.12 + 3 + (spec.subtitle ? 15 : 0); // points from the top margin
    body += para('', { pPr: `<w:spacing w:before="0" w:after="0" w:line="${Math.max(200, Math.round((150 + 24 - 36 - used) * 20))}" w:lineRule="exact"/>` });
  }
  const toc = cover && spec.sections.length >= 7;
  if (toc) {
    body += para(runs([{ text: 'Contents' }], { ...T, size: 48 }), { pPr: '<w:spacing w:after="240"/>' });
    body += `<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${spec.sections.map((s, i) => `${i ? '<w:r><w:br/></w:r>' : ''}<w:r><w:t xml:space="preserve">${esc(s.heading)}</w:t></w:r>`).join('')}<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`;
    body += pageBreak;
  }
  spec.sections.forEach((s, i) => {
    body += para(runs([{ text: s.heading }], { ...T, size: 35 }), { style: 'Heading1', pPr: `<w:spacing w:before="${i ? 360 : 0}" w:after="100" w:line="440" w:lineRule="exact"/>` });
    body += blocks(ctx, toBlocks(s.markdown));
  });

  // Swap the template's sample body for ours; keep its section settings with KUDO collateral margins.
  const docXml = await zip.file('word/document.xml').async('string');
  const start = docXml.indexOf('<w:body>') + '<w:body>'.length;
  const sect = docXml.slice(docXml.lastIndexOf('<w:sectPr')).replace(/<w:pgMar [^>]*\/>/, `<w:pgMar w:top="${MAR.top}" w:right="${MAR.right}" w:bottom="${MAR.bottom}" w:left="${MAR.left}" w:header="0" w:footer="0" w:gutter="0"/>`);
  zip.file('word/document.xml', docXml.slice(0, start) + body + sect);

  // Collateral artwork: first page (cover or header band) and every other page (footer band).
  zip.file('word/media/image5.png', cover ? ART.cover : ART.first);
  zip.file('word/media/image4.png', ART.page);

  let numXml = await zip.file('word/numbering.xml').async('string');
  const firstNum = numXml.indexOf('<w:num ');
  numXml = `${numXml.slice(0, firstNum)}${NUMBERING}${numXml.slice(firstNum)}`.replace('</w:numbering>', `${ctx.nums.join('')}</w:numbering>`);
  zip.file('word/numbering.xml', numXml);

  if (ctx.rels.length) {
    const relXml = await zip.file('word/_rels/document.xml.rels').async('string');
    zip.file('word/_rels/document.xml.rels', relXml.replace('</Relationships>', `${ctx.rels.join('')}</Relationships>`));
    for (const m of ctx.media) zip.file(`word/media/${m.name}`, m.data);
    const types = await zip.file('[Content_Types].xml').async('string');
    if (!/Extension="jpg"/i.test(types)) zip.file('[Content_Types].xml', types.replace('<Default Extension="png"', '<Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png"'));
  }

  // Embed Martel Bold so titles keep the KUDO look on any computer.
  const key = `{${crypto.randomUUID().toUpperCase()}}`;
  zip.file('word/fonts/kk_martel.odttf', obfuscate(MARTEL, key));
  const fRels = await zip.file('word/_rels/fontTable.xml.rels').async('string');
  zip.file('word/_rels/fontTable.xml.rels', fRels.replace('</Relationships>', '<Relationship Id="rIdKKF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/kk_martel.odttf"/></Relationships>'));
  const fonts = await zip.file('word/fontTable.xml').async('string');
  zip.file('word/fontTable.xml', fonts.replace('</w:fonts>', `<w:font w:name="${TITLE_FONT}"><w:charset w:val="00"/><w:family w:val="roman"/><w:pitch w:val="variable"/><w:embedBold r:id="rIdKKF1" w:fontKey="${key}"/></w:font></w:fonts>`));

  const set = await zip.file('word/settings.xml').async('string');
  let s2 = set.replace(/<w:saveSubsetFonts\/>/, '');
  if (toc && !s2.includes('w:updateFields')) s2 = s2.replace(/(<w:zoom [^>]*\/>)/, '$1<w:updateFields w:val="true"/>');
  zip.file('word/settings.xml', s2);
  const core = zip.file('docProps/core.xml');
  if (core) zip.file('docProps/core.xml', (await core.async('string')).replace(/<dc:title>[\s\S]*?<\/dc:title>/, `<dc:title>${esc(spec.title)}</dc:title>`));
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
