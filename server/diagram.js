// Diagram JSON (written by Claude in a ```diagram block) -> SVG, laid out with dagre, in the KUDO corporate colors.
// PNG comes from the same SVG through resvg with the bundled Nunito fonts, so text renders the same on any server.
import ELK from 'elkjs/lib/elk.bundled.js';
import { Resvg } from '@resvg/resvg-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const FONTS = ['PJS-Regular.ttf', 'PJS-SemiBold.ttf', 'PJS-Bold.ttf', 'PJS-ExtraBold.ttf'].map((f) => path.join(FONT_DIR, f));

// KUDO brand palette (Brand Guidelines): primaries for links, pastels for boxes, black outlines like the KUDO icons.
export const BRAND = { navy: '#11374F', blue: '#1B5C84', sky: '#48A1D8', coral: '#DB6539', amber: '#F8C63F', green: '#1F7A4D', grey: '#5B6B78', line: '#C9D3DB', tint: '#F3F8FC', ink: '#231F20', slate: '#4C607B', body: '#6B7280' };

const EDGE = {
  audio: { color: BRAND.coral, name: 'Audio' },
  video: { color: BRAND.blue, name: 'Video' },
  network: { color: BRAND.sky, name: 'Network / internet' },
  data: { color: BRAND.navy, name: 'Data', dash: '6 4' },
  control: { color: '#9CAAB3', name: 'Control', dash: '2 4' },
};
const KIND = {
  device: '#C8E2F3', computer: '#FDEEC3', cloud: '#CAE0CD', people: '#FBC2C4', screen: '#F7D7B4', network: '#DCBFD4', service: '#FDEEC3',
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
 * Layout by ELK (layered, orthogonal links, zones kept together). Async: ELK runs as a promise.
 */
export async function diagramSvg(raw, { aspect = 0 } = {}) {
  const { spec, error } = parseDiagram(raw);
  if (error) return errorSvg(error);
  const first = await draw(spec);
  if (!aspect || spec.nodes.length < 4) return first.svg;
  const other = await draw({ ...spec, direction: spec.direction === 'LR' ? 'TB' : 'LR' });
  const off = (d) => Math.abs(Math.log(d.w / d.h / aspect));
  return off(other) + 0.15 < off(first) ? other.svg : first.svg;
}

// a->b and b->a become one link with arrows at both ends and both labels.
function mergeReciprocal(edges) {
  const out = [];
  for (const e of edges) {
    const back = out.find((x) => !x.both && x.from === e.to && x.to === e.from);
    if (back) { back.both = true; back.label = [back.label, e.label].filter(Boolean).join(' / '); if (back.kind !== e.kind) back.kind = 'data'; } else out.push({ ...e });
  }
  return out;
}

const elk = new ELK();

async function draw(spec) {
  const edges = mergeReciprocal(spec.edges);
  const groupIds = new Set(spec.groups.map((x) => String(x.id)));
  const nodeOf = new Map();
  const node = (n) => {
    const label = wrap(n.label || n.id, NODE_W - 28, 14, true);
    const detail = n.detail ? wrap(n.detail, NODE_W - 28, 11.5, false, 3) : [];
    const height = 26 + label.length * 18 + (detail.length ? 6 + detail.length * 15 : 0) + 8;
    nodeOf.set(String(n.id), { n, label, detail });
    return { id: String(n.id), width: NODE_W, height };
  };
  const loose = spec.nodes.filter((n) => !(n.group && groupIds.has(String(n.group)))).map(node);
  const groups = spec.groups.map((g) => ({
    id: `g:${g.id}`, label: g.label,
    layoutOptions: { 'elk.padding': '[top=44,left=18,bottom=18,right=18]' },
    children: spec.nodes.filter((n) => String(n.group) === String(g.id)).map(node),
  })).filter((g) => g.children.length);
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': spec.direction === 'TB' ? 'DOWN' : 'RIGHT',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.edgeRouting': 'ORTHOGONAL',
      'elk.spacing.nodeNode': '36', 'elk.layered.spacing.nodeNodeBetweenLayers': '64', 'elk.spacing.edgeNode': '20',
      'elk.spacing.edgeEdge': '14', 'elk.spacing.edgeLabel': '4', 'elk.layered.spacing.edgeNodeBetweenLayers': '24',
      'elk.edgeLabels.placement': 'CENTER', 'elk.padding': '[top=20,left=24,bottom=20,right=24]',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
    },
    children: [...loose, ...groups],
    edges: edges.map((e, i) => {
      const label = e.label ? wrap(e.label, 150, 11, false, 2) : [];
      return { id: `e${i}`, sources: [String(e.from)], targets: [String(e.to)], e, lines: label,
        labels: label.length ? [{ text: label.join(' '), width: Math.max(...label.map((l) => l.length)) * charW(11) + 12, height: label.length * 14 + 6 }] : [] };
    }),
  };
  const res = await elk.layout(graph);

  // Absolute positions: children are placed relative to their zone.
  const abs = new Map([['root', { x: 0, y: 0 }]]);
  const zones = [];
  for (const c of res.children) {
    abs.set(c.id, { x: c.x, y: c.y, w: c.width, h: c.height });
    if (c.children) { zones.push(c); for (const k of c.children) abs.set(k.id, { x: c.x + k.x, y: c.y + k.y, w: k.width, h: k.height }); }
  }

  const titleH = spec.title ? 36 : 0;
  const kinds = [...new Set(edges.map((e) => (EDGE[e.kind] ? e.kind : 'data')))];
  const legendH = kinds.length ? 40 : 0;
  const W = Math.max(res.width, 420); const H = res.height + titleH + legendH;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Plus Jakarta Sans, Arial, sans-serif">`);
  out.push(`<rect width="${W}" height="${H}" fill="#FFFFFF"/>`);
  out.push(`<defs>${Object.entries(EDGE).map(([k, v]) => `<marker id="end-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${v.color}"/></marker><marker id="start-${k}" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="${v.color}"/></marker>`).join('')}</defs>`);
  if (spec.title) out.push(`<text x="24" y="28" font-size="18" font-weight="800" fill="${BRAND.slate}">${esc(spec.title)}</text>`);
  out.push(`<g transform="translate(0,${titleH})">`);
  for (const z of zones) {
    out.push(`<rect x="${z.x}" y="${z.y}" width="${z.width}" height="${z.height}" rx="16" fill="#FAFBFB" stroke="#9CAAB3" stroke-width="1.2" stroke-dasharray="6 5"/>`);
    out.push(`<text x="${z.x + 16}" y="${z.y + 25}" font-size="12.5" font-weight="800" fill="${BRAND.navy}">${esc(String(z.label || ''))}</text>`);
  }
  const labels = [];
  for (const ed of res.edges) {
    const kind = EDGE[ed.e.kind] ? ed.e.kind : 'data'; const st = EDGE[kind];
    const o = abs.get(ed.container) || { x: 0, y: 0 };
    for (const sec of ed.sections || []) {
      const pts = [sec.startPoint, ...(sec.bendPoints || []), sec.endPoint].map((p) => ({ x: p.x + o.x, y: p.y + o.y }));
      out.push(`<path d="${rounded(pts)}" fill="none" stroke="${st.color}" stroke-width="2.2" stroke-linejoin="round" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#end-${kind})" ${ed.e.both ? `marker-start="url(#start-${kind})"` : ''}/>`);
    }
    for (const lb of ed.labels || []) labels.push({ x: lb.x + o.x, y: lb.y + o.y, w: lb.width, h: lb.height, lines: ed.lines, color: st.color });
  }
  for (const [id, info] of nodeOf) {
    const b = abs.get(id); if (!b) continue;
    const x = b.x; const y = b.y; const fill = KIND[info.n.kind] || KIND.device;
    out.push(`<rect x="${x}" y="${y}" width="${b.w}" height="${b.h}" rx="12" fill="${fill}" stroke="${BRAND.ink}" stroke-width="1.4"/>`);
    out.push(`<text x="${x + 16}" y="${y + 18}" font-size="9" font-weight="700" letter-spacing="0.9" fill="${BRAND.slate}">${esc(String(info.n.kind || 'device').toUpperCase())}</text>`);
    info.label.forEach((l, i) => out.push(`<text x="${x + 16}" y="${y + 38 + i * 18}" font-size="14" font-weight="800" fill="${BRAND.ink}">${esc(l)}</text>`));
    const dy = y + 38 + info.label.length * 18 + 4;
    info.detail.forEach((l, i) => out.push(`<text x="${x + 16}" y="${dy + i * 15}" font-size="11.5" fill="${BRAND.slate}">${esc(l)}</text>`));
  }
  // Labels last, so no line crosses their text.
  for (const l of labels) {
    out.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="${Math.min(10, l.h / 2)}" fill="#FFFFFF" stroke="${l.color}" stroke-width="1.2"/>`);
    l.lines.forEach((t, i) => out.push(`<text x="${l.x + l.w / 2}" y="${l.y + 15 + i * 14}" font-size="11" font-weight="600" text-anchor="middle" fill="${BRAND.ink}">${esc(t)}</text>`));
  }
  out.push('</g>');
  if (kinds.length) {
    let lx = 24; const ly = H - 16;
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

// Orthogonal polyline with softened corners.
function rounded(pts, r = 8) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]; const a = pts[i - 1]; const b = pts[i + 1];
    const la = Math.hypot(p.x - a.x, p.y - a.y); const lb = Math.hypot(b.x - p.x, b.y - p.y);
    const k = Math.min(r, la / 2, lb / 2);
    const p1 = { x: p.x - ((p.x - a.x) / (la || 1)) * k, y: p.y - ((p.y - a.y) / (la || 1)) * k };
    const p2 = { x: p.x + ((b.x - p.x) / (lb || 1)) * k, y: p.y + ((b.y - p.y) / (lb || 1)) * k };
    d += ` L${p1.x},${p1.y} Q${p.x},${p.y} ${p2.x},${p2.y}`;
  }
  const z = pts[pts.length - 1];
  return `${d} L${z.x},${z.y}`;
}

function errorSvg(msg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 90" width="520" height="90" font-family="Plus Jakarta Sans, Arial, sans-serif"><rect width="520" height="90" rx="10" fill="#FFF4E5" stroke="#E7B66A"/><text x="20" y="38" font-size="15" font-weight="800" fill="#7A4B00">This diagram can't be drawn</text><text x="20" y="62" font-size="12" fill="#7A4B00">${esc(msg).slice(0, 80)}</text></svg>`;
}

/** SVG -> PNG buffer. `width` in pixels (the drawing keeps its proportions). */
export function svgToPng(svg, width = 2000) {
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Plus Jakarta Sans' }, background: '#FFFFFF' });
  const img = r.render();
  return { png: img.asPng(), width: img.width, height: img.height };
}

/** Every diagram of a document as PNG, keyed by its JSON source, so the (synchronous) exporters can place them. */
export async function diagramImages(spec, toBlocks, { aspect, width }) {
  const map = new Map();
  for (const s of spec.sections) for (const b of toBlocks(s.markdown)) {
    if (b.type === 'diagram' && !map.has(b.raw)) map.set(b.raw, svgToPng(await diagramSvg(b.raw, { aspect }), width));
  }
  return map;
}
