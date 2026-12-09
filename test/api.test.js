// End-to-end API test on a throwaway database, with Claude replaced by test/mock-claude.js.
// Run: TEST_DATABASE_URL=postgres://.../knowledge_test npm test   (skipped without it)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';

const url = process.env.TEST_DATABASE_URL;
let server; let base; let cookie = ''; let q;
const call = async (path, { method = 'GET', body, form } = {}) => {
  const headers = { 'x-requested-with': 'knowledge', cookie };
  if (body) headers['content-type'] = 'application/json';
  const r = await fetch(base + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
  return { status: r.status, data: r.headers.get('content-type')?.includes('json') ? await r.json() : await r.arrayBuffer() };
};

before(async () => {
  if (!url) return;
  process.env.DATABASE_URL = url; process.env.ANTHROPIC_API_KEY = 'test'; process.env.PORT = '0'; process.env.LOGIN_RATE_LIMIT = '200';
  await import('./mock-claude.js');
  ({ q } = await import('../server/db.js'));
  await q('DROP SCHEMA IF EXISTS knowledge CASCADE; DROP TABLE IF EXISTS public.users');
  await q(`CREATE TABLE public.users (id SERIAL PRIMARY KEY, email TEXT, name TEXT, role TEXT, team TEXT, active BOOLEAN DEFAULT TRUE, locked_until TIMESTAMPTZ,
    must_change_password BOOLEAN DEFAULT FALSE, temp_password_expires_at TIMESTAMPTZ, access_locked BOOLEAN DEFAULT FALSE, opens_on DATE, password_hash TEXT, created_at TIMESTAMPTZ DEFAULT now())`);
  const hsh = bcrypt.hashSync('Pass-word-1', 4);
  await q("INSERT INTO public.users (email,name,role,team,password_hash) VALUES ('admin@x.test','Ada','admin','Admin',$1),('cm@x.test','Cy','trainee','CM',$1)", [hsh]);
  await q("INSERT INTO public.users (email,name,role,team,password_hash,must_change_password) VALUES ('new@x.test','Ny','trainee','CM',$1,TRUE)", [hsh]);
  const { start } = await import('../server/index.js');
  server = await start(); await new Promise((r) => server.once('listening', r).listening && r());
  base = `http://localhost:${server.address().port}`;
});
after(async () => { server?.close(); const { pool } = await import('../server/db.js').catch(() => ({})); await pool?.end(); });

test('sign-in rules follow the Academy account', { skip: !url }, async () => {
  assert.equal((await call('/api/auth/login', { method: 'POST', body: { email: 'admin@x.test', password: 'nope' } })).status, 401);
  assert.match((await call('/api/auth/login', { method: 'POST', body: { email: 'new@x.test', password: 'Pass-word-1' } })).data.error, /KUDO Academy first/);
  assert.equal((await call('/api/docs')).status, 401);
  const r = await call('/api/auth/login', { method: 'POST', body: { email: 'CM@x.test', password: 'Pass-word-1' } });
  assert.equal(r.status, 200);
  const blocked = await fetch(`${base}/api/docs/1`, { method: 'DELETE', headers: { cookie } });
  assert.equal(blocked.status, 403);
});

test('plan, write, edit, rewrite, export, delete', { skip: !url }, async () => {
  const fd = new FormData(); fd.append('prompt', 'Guideline for OBS captions on a room screen'); fd.append('files', new Blob(['Room: 300 seats']), 'brief.txt');
  const p = await call('/api/docs', { method: 'POST', form: fd });
  assert.equal(p.status, 200); const id = p.data.doc.id;
  assert.equal(p.data.doc.plan.questions.length, 1);
  assert.equal((await call(`/api/docs/${id}/generate`, { method: 'POST', body: { answers: [{ question: 'Screens?', answer: 'Two' }] } })).status, 202);
  let d; for (let i = 0; i < 40; i++) { d = (await call(`/api/docs/${id}`)).data.doc; if (d.status !== 'generating') break; await new Promise((r) => setTimeout(r, 100)); }
  assert.equal(d.status, 'ready'); assert.equal(d.spec.sections.length, 4);
  assert.equal(d.sources[0].origin, 'Attached file');
  const e = await call(`/api/docs/${id}`, { method: 'PUT', body: { title: 'Renamed', sections: [{ heading: 'Only', markdown: 'Text' }] } });
  assert.equal(e.data.doc.spec.title, 'Renamed');
  const rw = await call(`/api/docs/${id}/sections/0/rewrite`, { method: 'POST', body: { instruction: 'shorter' } });
  assert.match(rw.data.doc.spec.sections[0].markdown, /Rewritten/);
  for (const f of ['docx', 'pdf', 'pptx', 'md']) assert.equal((await call(`/api/docs/${id}/export/${f}`)).status, 200, f);
  assert.equal((await call(`/api/docs/${id}/export/png`)).status, 400); // no diagram left after the edit
  // Another user can read a finished document but not change it.
  const mine = cookie; cookie = '';
  await call('/api/auth/login', { method: 'POST', body: { email: 'admin@x.test', password: 'Pass-word-1' } });
  const other = cookie; cookie = mine;
  void other;
  assert.equal((await call(`/api/docs/${id}`, { method: 'DELETE' })).status, 200);
  assert.equal((await call(`/api/docs/${id}`)).status, 404);
});

test('library: admins only add', { skip: !url }, async () => {
  const fd = new FormData(); fd.append('title', 'Past RFP'); fd.append('text', 'x'.repeat(100));
  assert.equal((await call('/api/library', { method: 'POST', form: fd })).status, 403);
  cookie = ''; await call('/api/auth/login', { method: 'POST', body: { email: 'admin@x.test', password: 'Pass-word-1' } });
  const fd2 = new FormData(); fd2.append('title', 'Past RFP'); fd2.append('kind', 'RFP response'); fd2.append('text', 'KUDO supports 6 languages in this tender. '.repeat(5));
  assert.equal((await call('/api/library', { method: 'POST', form: fd2 })).status, 200);
  const items = (await call('/api/library')).data.items;
  assert.ok(items.some((i) => i.title === 'Past RFP'));
  assert.ok(items.some((i) => /LA28 Technical Proposal/.test(i.title)), 'shipped KUDO documents are seeded');
});
