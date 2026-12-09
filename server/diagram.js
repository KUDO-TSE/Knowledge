// Diagram JSON (written by Claude in a ```diagram block) -> SVG, laid out with dagre, in the KUDO corporate colors.
// PNG comes from the same SVG through resvg with the bundled Nunito fonts, so text renders the same on any server.
import dagre from '@dagrejs/dagre';
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const FONTS = ['Nunito-Regular.ttf', 'Nunito-Bold.ttf', 'Nunito-ExtraBold.ttf'].map((f) => path.join(FONT_DIR, f));

export const BRAND = { navy: '#11374F', blue: '#1B5C84', sky: '#48A1D8', coral: '#DB6539', amber: '#F8C63F', green: '#1F7A4D', grey: '#5B6B78', line: '#C9D3DB', tint: '#F3F8FC' };

const EDGE = {
  audio: { color: BRAND.coral, name: 'Audio' },
  video: { color: BRAND.blue, name: 'Video' },
  network: { color: BRAND.sky, name: 'Network / internet' },
  data: { color: BRAND.navy, name: 'Data', dash: '6 4' },
  control: { color: BRAND.grey, name: 'Control', dash: '2 4' },
};
const KIND = {
  device: BRAND.navy, computer: BRAND.blue, cloud: BRAND.sky, people: BRAND.green, screen: BRAND.coral, network: BRAND.sky, service: BRAND.amber,
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const charW = (size, bold) => size * (bold ? 0.56 : 0.52);
function wrap(text, max, size, bold = false, lines = 2) {
  const per = Math.max(4, Math.floor(max / charW(size, bold)));
  const out = []; let cur = '';
  for (const w of String(text || '').split(/\s+/).filter(Boolean)) {
    if ((cur ? `${cur} ${w}` : w).length > per && cur) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = `${out[lines - 1].slice(0, per - 1)}…`; }
  return out;
}

/** Parse and check a diagram spec. Returns { spec } or { error }. */
export function parseDiagram(raw) {
  let spec;
  try { spec = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return { error: `The diagram isn't valid JSON (${e.message}).` }; }
  if (!spec || !Array.isArray(spec.nodes) || !spec.nodes.length) return { error: 'The diagram has no nodes.' };
  const ids = new Set(spec.nodes.map((n) => String(n.id)));
  const edges = (spec.edges || []).filter((e) => ids.has(String(e.from)) && ids.has(String(e.to)));
  const groups = (spec.groups || []).filter((g) => g && g.id && !ids.has(String(g.id)));
  return { spec: { title: spec.title || '', direction: spec.direction === 'TB' ? 'TB' : 'LR', groups, nodes: spec.nodes.slice(0, 40), edges } };
}

const NODE_W = 200;

/**
 * Draw a diagram. `aspect` is the width/height ratio the page prefers (portrait document 1.5, slide 2.2): when the
 * written direction gives a drawing far wider or taller than that, the other direction is tried and the closer one kept.
 */
export function diagramSvg(raw, { aspect = 0 } = {}) {
  const { spec, error } = parseDiagram(raw);
  if (error) return errorSvg(error);
  const first = draw(spec);
  if (!aspect || spec.nodes.length < 4) return first.svg;
  const other = draw({ ...spec, direction: spec.direction === 'LR' ? 'TB' : 'LR' });
  const off = (d) => Math.abs(Math.log(d.w / d.h / aspect));
  return off(other) + 0.35 < off(first) ? other.svg : first.svg;
}

function draw(spec) {
  const g = new dagre.graphlib.Graph({ compound: true, multigraph: true });
  g.setGraph({ rankdir: spec.direction, nodesep: 56, ranksep: 100, edgesep: 20, marginx: 30, marginy: 44 });
  g.setDefaultEdgeLabel(() => ({}));
  const groupIds = new Set(spec.groups.map((x) => String(x.id)));
  for (const gr of spec.groups) g.setNode(`g:${gr.id}`, { label: gr.label, paddingTop: 34, paddingLeft: 16, paddingRight: 16, paddingBottom: 16 });
  for (const n of spec.nodes) {
    const label = wrap(n.label || n.id, NODE_W - 28, 14, true);
    const detail = n.detail ? wrap(n.detail, NODE_W - 28, 11.5, false, 3) : [];
    const height = 26 + label.length * 18 + (detail.length ? 6 + detail.length * 15 : 0) + 8;
    g.setNode(String(n.id), { width: NODE_W, height, n, label, detail });
    if (n.group && groupIds.has(String(n.group))) g.setParent(String(n.id), `g:${n.group}`);
  }
  spec.edges.forEach((e, i) => {
    const label = e.label ? wrap(e.label, 150, 11, false, 2) : [];
    g.setEdge(String(e.from), String(e.to), { e, label, width: label.length ? 156 : 0, height: label.length * 14, labelpos: 'c' }, `e${i}`);
  });
  dagre.layout(g);

  const kinds = [...new Set(spec.edges.map((e) => (EDGE[e.kind] ? e.kind : 'data')))];
  const gw = g.graph().width; const gh = g.graph().height;
  const titleH = spec.title ? 36 : 0;
  const legendH = kinds.length ? 40 : 0;
  const W = Math.max(gw, 420); const H = gh + titleH + legendH;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Nunito, Arial, sans-serif">`);
  out.push(`<rect width="${W}" height="${H}" fill="#FFFFFF"/>`);
  out.push(`<defs>${Object.entries(EDGE).map(([k, v]) => `<marker id="arrow-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${v.color}"/></marker>`).join('')}</defs>`);
  if (spec.title) out.push(`<text x="24" y="30" font-size="18" font-weight="800" fill="${BRAND.navy}">${esc(spec.title)}</text>`);
  out.push(`<g transform="translate(0,${titleH})">`);
  for (const gr of spec.groups) {
    // The zone box is drawn around its nodes with room for its label (dagre's own compound box is too tight).
    const kids = (g.children(`g:${gr.id}`) || []).map((k) => g.node(k)).filter((k) => k?.n);
    if (!kids.length) continue;
    const x0 = Math.min(...kids.map((k) => k.x - k.width / 2)) - 16; const x1 = Math.max(...kids.map((k) => k.x + k.width / 2)) + 16;
    const y0 = Math.min(...kids.map((k) => k.y - k.height / 2)) - 34; const y1 = Math.max(...kids.map((k) => k.y + k.height / 2)) + 14;
    out.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="14" fill="${BRAND.tint}" stroke="${BRAND.line}" stroke-dasharray="5 4"/>`);
    out.push(`<text x="${x0 + 16}" y="${y0 + 22}" font-size="12" font-weight="800" letter-spacing="0.6" fill="${BRAND.blue}">${esc(String(gr.label || '').toUpperCase())}</text>`);
  }
  for (const id of g.edges()) {
    const ed = g.edge(id); const kind = EDGE[ed.e.kind] ? ed.e.kind : 'data'; const st = EDGE[kind];
    // Points run from source to target, without repeats (a zero-length last segment loses its arrowhead).
    let pts = ed.points.filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y) > 0.5);
    const tn = g.node(id.w);
    if (tn && Math.hypot(pts[0].x - tn.x, pts[0].y - tn.y) < Math.hypot(pts[pts.length - 1].x - tn.x, pts[pts.length - 1].y - tn.y)) pts = pts.slice().reverse();
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i]; const nx = pts[i + 1];
      d += ` Q${p.x},${p.y} ${(p.x + nx.x) / 2},${(p.y + nx.y) / 2}`;
    }
    d += ` L${pts[pts.length - 1].x},${pts[pts.length - 1].y}`;
    out.push(`<path d="${d}" fill="none" stroke="${st.color}" stroke-width="2.2" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#arrow-${kind})"/>`);
    if (ed.label.length) {
      const w = Math.max(...ed.label.map((l) => l.length)) * charW(11) + 12; const h = ed.label.length * 14 + 6;
      out.push(`<rect x="${ed.x - w / 2}" y="${ed.y - h / 2}" width="${w}" height="${h}" rx="5" fill="#FFFFFF" stroke="${st.color}" stroke-width="1"/>`);
      ed.label.forEach((l, i) => out.push(`<text x="${ed.x}" y="${ed.y - h / 2 + 15 + i * 14}" font-size="11" text-anchor="middle" fill="${BRAND.navy}">${esc(l)}</text>`));
    }
  }
  for (const id of g.nodes()) {
    const b = g.node(id); if (!b?.n) continue;
    const x = b.x - b.width / 2; const y = b.y - b.height / 2; const c = KIND[b.n.kind] || BRAND.navy;
    out.push(`<rect x="${x}" y="${y}" width="${b.width}" height="${b.height}" rx="10" fill="#FFFFFF" stroke="${c}" stroke-width="1.6"/>`);
    out.push(`<rect x="${x}" y="${y}" width="6" height="${b.height}" rx="3" fill="${c}"/>`);
    out.push(`<text x="${x + 18}" y="${y + 18}" font-size="9.5" font-weight="800" letter-spacing="0.8" fill="${c}">${esc(String(b.n.kind || 'device').toUpperCase())}</text>`);
    b.label.forEach((l, i) => out.push(`<text x="${x + 18}" y="${y + 38 + i * 18}" font-size="14" font-weight="800" fill="${BRAND.navy}">${esc(l)}</text>`));
    const dy = y + 38 + b.label.length * 18 + 4;
    b.detail.forEach((l, i) => out.push(`<text x="${x + 18}" y="${dy + i * 15}" font-size="11.5" fill="${BRAND.grey}">${esc(l)}</text>`));
  }
  out.push('</g>');
  if (kinds.length) {
    let lx = 24; const ly = H - 18;
    for (const k of kinds) {
      const st = EDGE[k];
      out.push(`<line x1="${lx}" y1="${ly - 4}" x2="${lx + 28}" y2="${ly - 4}" stroke="${st.color}" stroke-width="2.5" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''}/>`);
      out.push(`<text x="${lx + 36}" y="${ly}" font-size="12" fill="${BRAND.navy}">${esc(st.name)}</text>`);
      lx += 46 + st.name.length * charW(12) + 18;
    }
  }
  out.push('</svg>');
  return { svg: out.join('\n'), w: W, h: H };
}

function errorSvg(msg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 90" width="520" height="90" font-family="Nunito, Arial, sans-serif"><rect width="520" height="90" rx="10" fill="#FFF4E5" stroke="#E7B66A"/><text x="20" y="38" font-size="15" font-weight="800" fill="#7A4B00">This diagram can't be drawn</text><text x="20" y="62" font-size="12" fill="#7A4B00">${esc(msg).slice(0, 80)}</text></svg>`;
}

/** SVG -> PNG buffer. `width` in pixels (the drawing keeps its proportions). */
export function svgToPng(svg, width = 2000) {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Nunito' }, background: '#FFFFFF' });
  const img = r.render();
  return { png: img.asPng(), width: img.width, height: img.height };
}
