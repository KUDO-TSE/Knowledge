// Word export built on KUDO's own "Document template 2026" (Marketing & Product workspace, Monday): its cover page,
// page backgrounds, footer, embedded Plus Jakarta Sans and styles stay untouched. Only the body is written here, with the
// template's style names (Title, Subtitle, Heading1, Heading2, TableGrid), so the file looks like any KUDO document.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { toBlocks, exportRuns } from './markdown.js';
import { diagramImages } from './diagram.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = fs.readFileSync(path.join(ROOT, 'server', 'assets', 'KUDO_Document_Template_2026.docx'));
const C = { slate: '4C607B', body: '6B7280', ink: '231F20', blue: 'C8E2F3', pink: 'FBC2C4', yellow: 'FDEEC3', grey: '9CAAB3', link: '19697F' };
const CONTENT_W = 11160; // twips between the template's margins
const MAX_IMG_EMU = 6858000; // 7.5 in

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function runs(rs, base = {}) {
  return exportRuns(rs).map((r) => {
    const pr = [];
    if (r.code) pr.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>');
    if (base.bold || r.bold || r.confirm) pr.push('<w:b/><w:bCs/>');
    if (r.italic) pr.push('<w:i/><w:iCs/>');
    const color = r.link ? C.link : base.color;
    if (color) pr.push(`<w:color w:val="${color}"/>`);
    if (base.size) pr.push(`<w:sz w:val="${base.size}"/><w:szCs w:val="${base.size}"/>`);
    if (r.confirm) pr.push('<w:highlight w:val="yellow"/>');
    if (r.link) pr.push('<w:u w:val="single"/>');
    const text = r.confirm ? `[${r.text}]` : r.text;
    const parts = text.split('\n').map((t) => `<w:t xml:space="preserve">${esc(t)}</w:t>`).join('<w:br/>');
    return `<w:r>${pr.length ? `<w:rPr>${pr.join('')}</w:rPr>` : ''}${parts}</w:r>`;
  }).join('');
}

const para = (inner, { style, pPr = '' } = {}) => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${/^Heading/.test(style || '') ? '<w:keepNext/>' : ''}${pPr}</w:pPr>${inner}</w:p>`;
const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';

function table(b) {
  const cols = Math.max(b.header.length, ...b.rows.map((r) => r.length));
  const w = Math.floor(CONTENT_W / cols);
  const border = `<w:top w:val="single" w:sz="4" w:color="${C.grey}"/><w:left w:val="single" w:sz="4" w:color="${C.grey}"/><w:bottom w:val="single" w:sz="4" w:color="${C.grey}"/><w:right w:val="single" w:sz="4" w:color="${C.grey}"/>`;
  const cell = (rs, head) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:tcBorders>${border}</w:tcBorders>${head ? `<w:shd w:val="clear" w:color="auto" w:fill="${C.blue}"/>` : ''}<w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/></w:tcMar></w:tcPr>${para(runs(rs || [], head ? { bold: true, color: C.slate, size: 20 } : { size: 20 }), { pPr: '<w:spacing w:after="0"/>' })}</w:tc>`;
  const row = (r, head) => `<w:tr>${head ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${Array.from({ length: cols }, (_, i) => cell(r[i], head)).join('')}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${w * cols}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array.from({ length: cols }, () => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${row(b.header, true)}${b.rows.map((r) => row(r, false)).join('')}</w:tbl>${para('', { pPr: '<w:spacing w:after="120"/>' })}`;
}

function image(ctx, raw) {
  const { png, width, height } = ctx.images.get(raw);
  const n = ++ctx.imageCount;
  const name = `kk_diagram${n}.png`;
  ctx.media.push({ name, png });
  const rid = `rIdKK${n}`;
  ctx.rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${name}"/>`);
  let cx = MAX_IMG_EMU; let cy = Math.round((height / width) * cx);
  const maxH = 7772400; // 8.5 in keeps a heading and its drawing together
  if (cy > maxH) { cx = Math.round((width / height) * maxH); cy = maxH; }
  const id = 5000 + n;
  return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="200"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Diagram ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

function list(ctx, b) {
  let numId = ctx.bulletNum;
  if (b.ordered) { numId = ctx.nextNum++; ctx.nums.push(`<w:num w:numId="${numId}"><w:abstractNumId w:val="9002"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`); }
  return b.items.map((it) => {
    const id = it.ordered ? numId : ctx.bulletNum;
    const lvl = Math.min(it.level, 2);
    return para(runs(it.runs), { style: 'ListParagraph', pPr: `${it.task ? `<w:ind w:left="${360 + lvl * 360}"/>` : `<w:numPr><w:ilvl w:val="${lvl}"/><w:numId w:val="${id}"/></w:numPr>`}<w:spacing w:after="80"/>` });
  }).join('');
}

function blocks(ctx, list_) {
  return list_.map((b) => {
    if (b.type === 'heading') return para(runs(b.runs), { style: 'Heading2' });
    if (b.type === 'para') return para(runs(b.runs));
    if (b.type === 'list') return list(ctx, b);
    if (b.type === 'table') return table(b);
    if (b.type === 'diagram') return image(ctx, b.raw);
    if (b.type === 'code') return b.text.split('\n').map((l) => para(runs([{ text: l || ' ', code: true }]), { pPr: '<w:spacing w:after="0"/>' })).join('');
    if (b.type === 'callout') {
      const warn = b.variant === 'warning';
      const fill = warn ? C.pink : b.variant === 'tip' ? C.yellow : C.blue;
      const label = { note: 'Note', tip: 'Tip', warning: 'Warning' }[b.variant] || 'Note';
      const ps = b.blocks.filter((x) => x.type === 'para' || x.type === 'list');
      return ps.map((x, i) => {
        const rs = x.type === 'para' ? x.runs : x.items.flatMap((it, k) => [...(k ? [{ text: '\n' }] : []), { text: '• ' }, ...it.runs]);
        const lead = i ? '' : runs([{ text: `${label}: `, bold: true }], { color: C.ink });
        return para(lead + runs(rs, { color: C.ink }), { pPr: `<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${C.ink}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:spacing w:before="${i ? 0 : 120}" w:after="${i === ps.length - 1 ? 200 : 0}"/><w:ind w:left="200" w:right="200"/>` });
      }).join('');
    }
    return '';
  }).join('');
}

const NUMBERING = `<w:abstractNum w:abstractNumId="9001"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map((l) => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${['•', '–', '◦'][l]}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${400 + l * 360}" w:hanging="280"/></w:pPr><w:rPr><w:color w:val="${C.slate}"/></w:rPr></w:lvl>`).join('')}</w:abstractNum><w:abstractNum w:abstractNumId="9002"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2].map((l) => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="${['decimal', 'lowerLetter', 'lowerRoman'][l]}"/><w:lvlText w:val="%${l + 1}."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${400 + l * 360}" w:hanging="320"/></w:pPr><w:rPr><w:b/><w:color w:val="${C.slate}"/></w:rPr></w:lvl>`).join('')}</w:abstractNum>`;

export async function toDocx(spec) {
  const zip = await JSZip.loadAsync(TEMPLATE);
  const ctx = { images: await diagramImages(spec, toBlocks, { aspect: 1.5, width: 2000 }), imageCount: 0, media: [], rels: [], nums: [], bulletNum: 9001, nextNum: 9002 };
  ctx.nums.push('<w:num w:numId="9001"><w:abstractNumId w:val="9001"/></w:num>');

  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  let body = para(runs([{ text: spec.title }]), { style: 'Title' });
  if (spec.subtitle) body += para(runs([{ text: spec.subtitle }]), { style: 'Subtitle' });
  body += para(runs([{ text: `${spec.doc_type || 'Document'}  |  ${date}` }], { size: 22 }), { style: 'Subtitle' });
  body += pageBreak;
  const toc = spec.sections.length >= 6;
  if (toc) {
    body += para(runs([{ text: 'Contents' }]), { style: 'Heading1' });
    body += `<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>${spec.sections.map((s, i) => `${i ? '<w:r><w:br/></w:r>' : ''}<w:r><w:t xml:space="preserve">${esc(s.heading)}</w:t></w:r>`).join('')}<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`;
    body += pageBreak;
  }
  for (const s of spec.sections) {
    body += para(runs([{ text: s.heading }]), { style: 'Heading1' });
    body += blocks(ctx, toBlocks(s.markdown));
  }

  // Swap the template's sample body for ours, keeping its section settings (cover, backgrounds, footer, margins).
  const docXml = await zip.file('word/document.xml').async('string');
  const start = docXml.indexOf('<w:body>') + '<w:body>'.length;
  const sect = docXml.lastIndexOf('<w:sectPr');
  zip.file('word/document.xml', docXml.slice(0, start) + body + docXml.slice(sect));

  let numXml = await zip.file('word/numbering.xml').async('string');
  const firstNum = numXml.indexOf('<w:num ');
  numXml = `${numXml.slice(0, firstNum)}${NUMBERING}${numXml.slice(firstNum)}`.replace('</w:numbering>', `${ctx.nums.join('')}</w:numbering>`);
  zip.file('word/numbering.xml', numXml);

  if (ctx.rels.length) {
    const relXml = await zip.file('word/_rels/document.xml.rels').async('string');
    zip.file('word/_rels/document.xml.rels', relXml.replace('</Relationships>', `${ctx.rels.join('')}</Relationships>`));
    for (const m of ctx.media) zip.file(`word/media/${m.name}`, m.png);
  }
  if (toc) {
    const set = await zip.file('word/settings.xml').async('string');
    if (!set.includes('w:updateFields')) zip.file('word/settings.xml', set.replace(/(<w:zoom [^>]*\/>)/, '$1<w:updateFields w:val="true"/>'));
  }
  const core = zip.file('docProps/core.xml');
  if (core) zip.file('docProps/core.xml', (await core.async('string')).replace(/<dc:title>[\s\S]*?<\/dc:title>/, `<dc:title>${esc(spec.title)}</dc:title>`));
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
