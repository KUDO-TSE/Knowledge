import { test } from 'node:test';
import assert from 'node:assert/strict';
process.env.DATABASE_URL ||= 'postgres://unused/unused';
const { toBlocks, exportRuns, confirmCount } = await import('../server/markdown.js');
const { diagramSvg, parseDiagram, svgToPng } = await import('../server/diagram.js');
const { sectionHtml } = await import('../server/html.js');
const { rank, split, fixedPassages } = await import('../server/sources.js');
const { toDocx } = await import('../server/export-docx.js');
const { toPdf, pdfSupports } = await import('../server/export-pdf.js');
const { toPptx } = await import('../server/export-pptx.js');
const { _clean } = await import('../server/engine.js');
const { SPEC } = await import('./fixture.js');

test('markdown keeps to-confirm and source markers apart', () => {
  const b = toBlocks('Venue [S2]. Wi-Fi: [[To confirm: SSID]].');
  assert.equal(b[0].type, 'para');
  assert.ok(b[0].runs.some((r) => r.source === 'S2'));
  assert.ok(b[0].runs.some((r) => r.confirm && r.text === 'To confirm: SSID'));
  assert.equal(exportRuns(b[0].runs).map((r) => r.text).join(''), 'Venue. Wi-Fi: To confirm: SSID.');
  assert.equal(confirmCount(SPEC), 1);
});

test('callouts, tables, lists and diagrams are recognised', () => {
  const kinds = SPEC.sections.flatMap((s) => toBlocks(s.markdown).map((b) => b.type));
  for (const k of ['para', 'callout', 'table', 'list', 'heading', 'diagram']) assert.ok(kinds.includes(k), k);
  const callout = toBlocks(SPEC.sections[0].markdown).find((b) => b.type === 'callout');
  assert.equal(callout.variant, 'warning');
  assert.match(callout.blocks[0].runs[0].text, /^Never/);
});

test('preview HTML escapes what Claude writes', async () => {
  const html = await sectionHtml('<script>alert(1)</script> **x** [link](javascript:alert(1))');
  assert.ok(!html.includes('<script>'));
  assert.ok(!/href="javascript/.test(html));
  assert.ok(!(await sectionHtml('[x](javascript:alert(1))')).includes('href'));
});

test('diagram: bad JSON and unknown nodes are handled', async () => {
  assert.ok(parseDiagram('{oops').error);
  const { spec } = parseDiagram({ nodes: [{ id: 'a', label: 'A' }], edges: [{ from: 'a', to: 'zzz' }] });
  assert.equal(spec.edges.length, 0);
  assert.match(await diagramSvg('{oops'), /can't be drawn/);
  const svg = await diagramSvg(SPEC.sections[3].markdown.split('\n').slice(1, -1).join('\n'));
  assert.match(svg, /<svg/);
  assert.ok(svgToPng(svg, 800).png.length > 1000);
});

test('retrieval finds the onsite course for a Mobile Link request', () => {
  const top = rank(fixedPassages(), ['onsite attendees Mobile Link QR code'])[0];
  assert.match(top.title, /Onsite|Mobile Link/i);
  assert.ok(split('a\n\nb'.repeat(2000), 500).every((p) => p.length <= 800));
});

test('writing guard removes em dashes and the internal Mobile Link name', () => {
  assert.equal(_clean({ a: ['Use the WebLink \u2014 always'] }).a[0], 'Use the Mobile Link, always');
});

test('two-way links merge into one double-headed link', async () => {
  const svg = await diagramSvg({ nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], edges: [{ from: 'a', to: 'b', label: 'x' }, { from: 'b', to: 'a', label: 'y' }] });
  assert.equal((svg.match(/marker-start=/g) || []).length, 1);
  assert.match(svg, /x \/ y/);
});

test('exports build valid files', async () => {
  const docx = await toDocx(SPEC); assert.equal(docx.subarray(0, 2).toString(), 'PK');
  const pptx = await toPptx(SPEC); assert.equal(pptx.subarray(0, 2).toString(), 'PK');
  const pdf = await toPdf(SPEC); assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  assert.equal(pdfSupports({ ...SPEC, title: '会议' }), false);
});

test('pictures: library and uploads resolve, exports embed them, unknown ids are skipped', async () => {
  const { imageResolver, imageUrl, CATALOG } = await import('../server/images.js');
  const b = toBlocks('Intro\n\n![The join page](kudo:meeting-join-page)\n\n- one\n- two\n\n![Nothing](kudo:not-a-picture)');
  assert.deepEqual(b.filter((x) => x.type === 'image').map((x) => x.ref), ['kudo:meeting-join-page', 'kudo:not-a-picture']);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const resolve = imageResolver([{ kind: 'image', name: 'rack.png', data: png }]);
  assert.equal(resolve('kudo:meeting-join-page').kind, 'screenshot');
  assert.equal(resolve('upload:1').width, 1);
  assert.equal(resolve('kudo:not-a-picture'), null);
  assert.equal(imageUrl('kudo:mobile-link-phone'), '/api/images/mobile-link-phone');
  assert.ok(CATALOG.length >= 30);
  const html = await sectionHtml('![Join <b>](kudo:meeting-join-page)', { docId: 7 });
  assert.ok(html.includes('<figure class="picture screenshot">') && html.includes('alt="Join &lt;b&gt;"'));
  const spec = { title: 'Pictures', doc_type: 'Attendee one-pager', language: 'English', sections: [{ heading: 'Join', markdown: '![Phone](kudo:mobile-link-phone)\n\n- Scan\n- Listen\n\n![Rack](upload:1)' }] };
  const pdf = await toPdf(spec, { image: resolve });
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  const docx = await toDocx(spec, { image: resolve });
  const JSZip = (await import('jszip')).default;
  const z = await JSZip.loadAsync(docx);
  assert.ok(Object.keys(z.files).some((n) => /word\/media\/kk_pic\d+\.png/.test(n)));
  assert.ok((await z.file('word/fontTable.xml').async('string')).includes('w:name="Martel"'));
  const pptx = await toPptx(spec, { image: resolve });
  const zp = await JSZip.loadAsync(pptx);
  assert.ok(Object.keys(zp.files).filter((n) => n.startsWith('ppt/media/')).length >= 3);
});
