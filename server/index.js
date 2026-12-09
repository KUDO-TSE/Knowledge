import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, q, migrate, audit } from './db.js';
import { login, loadUser, requireAuth, requireAdmin, csrfGuard, publicUser } from './auth.js';
import { claudeOn } from './claude.js';
import { plan, write, rewriteSection, FORMATS } from './engine.js';
import { readUpload, MAX_FILE } from './files.js';
import { sectionHtml } from './html.js';
import { toBlocks, confirmCount } from './markdown.js';
import { diagramSvg, svgToPng } from './diagram.js';
import { toDocx } from './export-docx.js';
import { toPdf, pdfSupports } from './export-pdf.js';
import { toPptx } from './export-pptx.js';
import { imageResolver, libraryFile, CATALOG } from './images.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
app.set('trust proxy', 1); // Railway terminates TLS in front of the app
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], imgSrc: ["'self'", 'data:', 'blob:'], styleSrc: ["'self'", "'unsafe-inline'"], scriptSrc: ["'self'"], connectSrc: ["'self'"], fontSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"] } },
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());
app.use(express.json({ limit: '2mb' }));

const PgStore = connectPgSimple(session);
let secret = process.env.SESSION_SECRET;
if (!secret) { secret = crypto.randomBytes(32).toString('hex'); console.warn('SESSION_SECRET is not set: sign-ins will not survive a restart.'); }
app.use(session({
  name: 'knowledge.sid', secret, resave: false, saveUninitialized: false, rolling: true,
  store: new PgStore({ pool, schemaName: 'knowledge', tableName: 'sessions', createTableIfMissing: false }),
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 12 * 60 * 60 * 1000 },
}));
app.use(loadUser);
app.use('/api', csrfGuard);

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE, files: 8 } });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.LOGIN_RATE_LIMIT) || 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in a few minutes.' } });
const aiLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: Number(process.env.AI_RATE_LIMIT) || 60, keyGenerator: (req) => `u${req.user?.id}`, standardHeaders: true, legacyHeaders: false, message: { error: 'That\'s a lot of documents in one hour. Try again a bit later.' } });

// ---------- Sign-in ----------
app.post('/api/auth/login', loginLimiter, wrap(async (req, res, next) => {
  const r = await login(req.body?.email, req.body?.password);
  if (!r.ok) { await audit(null, 'login.fail', String(req.body?.email || '').slice(0, 120)); return res.status(401).json({ error: r.error }); }
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.userId = r.user.id; req.session.uc = new Date(r.user.created_at).getTime(); req.session.lastActive = Date.now();
    req.session.save(async (e2) => { if (e2) return next(e2); await audit(r.user.id, 'login'); res.json({ user: publicUser(r.user) }); });
  });
}));
app.post('/api/auth/logout', (req, res) => req.session.destroy(() => { res.clearCookie('knowledge.sid'); res.json({ ok: true }); }));
app.get('/api/auth/me', (req, res) => (req.user ? res.json({ user: publicUser(req.user), claude: claudeOn(), formats: FORMATS }) : res.status(401).json({ error: 'Not signed in.' })));

// ---------- Documents ----------
const canEdit = (req, d) => d.user_id === req.user.id || req.user.role === 'admin';
async function getDoc(req, res, { edit = false } = {}) {
  const id = Number(req.params.id);
  const d = Number.isInteger(id) ? (await q('SELECT * FROM knowledge.documents WHERE id=$1', [id])).rows[0] : null;
  if (!d) { res.status(404).json({ error: 'This document doesn\'t exist.' }); return null; }
  if (edit && !canEdit(req, d)) { res.status(403).json({ error: 'Only the author or an admin can change this document.' }); return null; }
  return d;
}
const docFiles = async (id) => (await q('SELECT name,kind,media_type,text,data FROM knowledge.files WHERE document_id=$1 ORDER BY id', [id])).rows;

async function view(d, req) {
  const spec = d.spec;
  return {
    id: d.id, status: d.status, title: d.title, docType: d.doc_type, language: d.language, audience: d.audience, prompt: d.prompt,
    plan: d.plan, answers: d.answers, error: d.error, createdAt: d.created_at, updatedAt: d.updated_at, mine: d.user_id === req.user.id, canEdit: canEdit(req, d),
    spec: spec ? { ...spec, sections: await Promise.all(spec.sections.map(async (s) => ({ ...s, html: await sectionHtml(s.markdown, { docId: d.id }) }))) } : null,
    toConfirm: spec ? confirmCount(spec) : 0,
    pdfOk: spec ? pdfSupports(spec) : true,
    sources: (d.sources || []).map((s) => ({ id: s.id, origin: s.origin, title: s.title, url: s.url, excerpt: s.text.slice(0, 600) })),
  };
}

app.get('/api/docs', requireAuth, wrap(async (req, res) => {
  const all = req.query.scope === 'all';
  const r = await q(`SELECT d.id,d.title,d.doc_type,d.language,d.status,d.updated_at,d.user_id,u.name AS author FROM knowledge.documents d
    LEFT JOIN public.users u ON u.id=d.user_id ${all ? "WHERE d.status='ready'" : 'WHERE d.user_id=$1'} ORDER BY d.updated_at DESC LIMIT 200`, all ? [] : [req.user.id]);
  res.json({ docs: r.rows.map((x) => ({ id: x.id, title: x.title, docType: x.doc_type, language: x.language, status: x.status, updatedAt: x.updated_at, author: x.author, mine: x.user_id === req.user.id })) });
}));

// Step 1: the request and its files. Claude plans it and may ask up to 3 quick questions.
app.post('/api/docs', requireAuth, aiLimiter, upload.array('files', 8), wrap(async (req, res) => {
  const prompt = String(req.body?.prompt || '').trim().slice(0, 8000);
  if (prompt.length < 8) return res.status(400).json({ error: 'Describe the document you need in a sentence or two.' });
  const language = String(req.body?.language || '').slice(0, 60);
  const audience = String(req.body?.audience || '').slice(0, 120);
  const formats = [].concat(req.body?.formats || []).flatMap((x) => String(x).split(',')).filter((f) => FORMATS.includes(f));
  let files;
  try { files = await Promise.all((req.files || []).map(readUpload)); } catch (e) { return res.status(400).json({ error: e.message }); }
  if (files.filter((f) => f.kind === 'image').length > 4) return res.status(400).json({ error: 'Attach 4 images at most.' });
  const planned = await plan({ prompt, files, language, audience, formats });
  if (language) planned.language = language;
  if (audience) planned.audience = audience;
  if (formats.length) planned.formats = formats;
  const d = (await q(`INSERT INTO knowledge.documents (user_id,title,doc_type,language,audience,prompt,plan) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [req.user.id, planned.title, planned.doc_type, planned.language, planned.audience, prompt, planned])).rows[0];
  for (const f of files) await q('INSERT INTO knowledge.files (document_id,name,kind,media_type,text,data) VALUES ($1,$2,$3,$4,$5,$6)', [d.id, f.name, f.kind, f.media_type || null, f.text || null, f.data || null]);
  await audit(req.user.id, 'doc.plan', `${d.id} ${planned.doc_type}`);
  res.json({ doc: await view(d, req) });
}));

// Step 2: write it. Runs in the background; the page polls GET /api/docs/:id.
app.post('/api/docs/:id/generate', requireAuth, aiLimiter, wrap(async (req, res) => {
  const d = await getDoc(req, res, { edit: true }); if (!d) return;
  if (d.status === 'generating') return res.status(409).json({ error: 'This document is already being written.' });
  const answers = (Array.isArray(req.body?.answers) ? req.body.answers : []).slice(0, 5)
    .map((a) => ({ question: String(a.question || '').slice(0, 300), answer: String(a.answer || '').slice(0, 1000) }));
  await q("UPDATE knowledge.documents SET status='generating', answers=$2, error=NULL, updated_at=now() WHERE id=$1", [d.id, JSON.stringify(answers)]);
  res.status(202).json({ ok: true });
  (async () => {
    try {
      const { doc, sources } = await write({ prompt: d.prompt, files: await docFiles(d.id), planned: d.plan, answers });
      await q("UPDATE knowledge.documents SET status='ready', spec=$2, sources=$3, title=$4, doc_type=$5, language=$6, updated_at=now() WHERE id=$1",
        [d.id, doc, JSON.stringify(sources), doc.title, doc.doc_type, doc.language]);
      await audit(d.user_id, 'doc.write', String(d.id));
    } catch (e) {
      console.error('Write failed', d.id, e.message);
      await q("UPDATE knowledge.documents SET status=CASE WHEN spec IS NULL THEN 'failed' ELSE 'ready' END, error=$2, updated_at=now() WHERE id=$1", [d.id, e.message]);
    }
  })();
}));

app.get('/api/docs/:id', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res); if (!d) return;
  if (d.status !== 'ready' && !canEdit(req, d)) return res.status(404).json({ error: 'This document doesn\'t exist.' });
  res.json({ doc: await view(d, req) });
}));

// Edits by the author: title, subtitle, section headings and Markdown, section order.
app.put('/api/docs/:id', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res, { edit: true }); if (!d) return;
  if (!d.spec) return res.status(400).json({ error: 'Nothing to edit yet: the document is still being written.' });
  const b = req.body || {};
  const spec = { ...d.spec };
  if (typeof b.title === 'string' && b.title.trim()) spec.title = b.title.trim().slice(0, 200);
  if (typeof b.subtitle === 'string') spec.subtitle = b.subtitle.trim().slice(0, 300);
  if (Array.isArray(b.sections)) {
    if (!b.sections.length) return res.status(400).json({ error: 'A document needs at least one section.' });
    spec.sections = b.sections.slice(0, 60).map((s) => ({ heading: String(s.heading || 'Untitled section').slice(0, 200), markdown: String(s.markdown || '').slice(0, 60000) }));
  }
  const r = (await q('UPDATE knowledge.documents SET spec=$2, title=$3, updated_at=now() WHERE id=$1 RETURNING *', [d.id, spec, spec.title])).rows[0];
  res.json({ doc: await view(r, req) });
}));

app.post('/api/docs/:id/sections/:i/rewrite', requireAuth, aiLimiter, wrap(async (req, res) => {
  const d = await getDoc(req, res, { edit: true }); if (!d) return;
  const i = Number(req.params.i);
  if (!d.spec || !d.spec.sections[i]) return res.status(404).json({ error: 'This section doesn\'t exist.' });
  const instruction = String(req.body?.instruction || '').slice(0, 2000);
  const s = await rewriteSection({ spec: d.spec, index: i, instruction, sources: d.sources || [], prompt: d.prompt });
  const fresh = (await q('SELECT spec FROM knowledge.documents WHERE id=$1', [d.id])).rows[0].spec;
  fresh.sections[i] = { heading: s.heading || fresh.sections[i].heading, markdown: s.markdown };
  const r = (await q('UPDATE knowledge.documents SET spec=$2, updated_at=now() WHERE id=$1 RETURNING *', [d.id, fresh])).rows[0];
  await audit(req.user.id, 'doc.rewrite', `${d.id}#${i}`);
  res.json({ doc: await view(r, req) });
}));

app.post('/api/docs/:id/duplicate', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res); if (!d) return;
  if (!d.spec) return res.status(400).json({ error: 'Wait until the document is written, then copy it.' });
  const spec = { ...d.spec, title: `${d.spec.title} (copy)` };
  const r = (await q(`INSERT INTO knowledge.documents (user_id,status,title,doc_type,language,audience,prompt,plan,answers,spec,sources)
    VALUES ($1,'ready',$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`, [req.user.id, spec.title, d.doc_type, d.language, d.audience, d.prompt, d.plan, JSON.stringify(d.answers), spec, JSON.stringify(d.sources)])).rows[0];
  res.json({ doc: await view(r, req) });
}));

// Deleting is always the author's explicit choice (confirmed in the page).
app.delete('/api/docs/:id', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res, { edit: true }); if (!d) return;
  await q('DELETE FROM knowledge.documents WHERE id=$1', [d.id]);
  await audit(req.user.id, 'doc.delete', `${d.id} ${d.title}`);
  res.json({ ok: true });
}));

// ---------- Exports ----------
const fileName = (t, ext) => `${String(t || 'KUDO document').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 90) || 'KUDO document'}.${ext}`;
const sendFile = (res, buf, type, name) => {
  res.set({ 'Content-Type': type, 'Content-Disposition': `attachment; filename="${name.replace(/[^\x20-\x7E]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`, 'Cache-Control': 'no-store' });
  res.send(buf);
};
app.get('/api/docs/:id/export/:format', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res); if (!d) return;
  if (!d.spec) return res.status(400).json({ error: 'Nothing to download yet: the document is still being written.' });
  const f = req.params.format; const spec = d.spec;
  await audit(req.user.id, 'doc.export', `${d.id} ${f}`);
  const ctx = { image: imageResolver(await docFiles(d.id)) };
  if (f === 'docx') return sendFile(res, await toDocx(spec, ctx), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', fileName(spec.title, 'docx'));
  if (f === 'pdf') {
    if (!pdfSupports(spec)) return res.status(400).json({ error: 'PDF export doesn\'t support this script yet. Export to Word, then save as PDF from Word.' });
    return sendFile(res, await toPdf(spec, ctx), 'application/pdf', fileName(spec.title, 'pdf'));
  }
  if (f === 'pptx') return sendFile(res, await toPptx(spec, ctx), 'application/vnd.openxmlformats-officedocument.presentationml.presentation', fileName(spec.title, 'pptx'));
  if (f === 'md') return sendFile(res, Buffer.from(`# ${spec.title}\n\n${spec.subtitle ? `${spec.subtitle}\n\n` : ''}${spec.sections.map((s) => `## ${s.heading}\n\n${s.markdown}`).join('\n\n')}\n`), 'text/markdown; charset=utf-8', fileName(spec.title, 'md'));
  if (f === 'svg' || f === 'png') {
    const diagrams = spec.sections.flatMap((s) => toBlocks(s.markdown).filter((b) => b.type === 'diagram'));
    const n = Number(req.query.diagram || 0);
    if (!diagrams[n]) return res.status(400).json({ error: 'This document has no diagram to export.' });
    const svg = await diagramSvg(diagrams[n].raw, { aspect: 1.4 });
    const base = `${spec.title}${diagrams.length > 1 ? ` diagram ${n + 1}` : ''}`;
    if (f === 'svg') return sendFile(res, Buffer.from(svg), 'image/svg+xml', fileName(base, 'svg'));
    return sendFile(res, svgToPng(svg, 2400).png, 'image/png', fileName(base, 'png'));
  }
  res.status(400).json({ error: 'That download format doesn\'t exist. Use Word, PDF, PowerPoint or Markdown.' });
}));

// ---------- Pictures: the KUDO image library and the images attached to a request ----------
app.get('/api/images', requireAuth, (req, res) => res.json({ images: CATALOG.map(({ id, title, kind, description }) => ({ id, title, kind, description })) }));
app.get('/api/images/:id', requireAuth, (req, res) => {
  const file = libraryFile(req.params.id);
  if (!file) return res.status(404).json({ error: 'No such picture.' });
  res.set('Cache-Control', 'private, max-age=86400');
  res.sendFile(file);
});
app.get('/api/docs/:id/uploads/:n', requireAuth, wrap(async (req, res) => {
  const d = await getDoc(req, res); if (!d) return;
  const img = imageResolver(await docFiles(d.id))(`upload:${Number(req.params.n)}`);
  if (!img) return res.status(404).json({ error: 'No such picture.' });
  res.set({ 'Content-Type': img.type === 'png' ? 'image/png' : 'image/jpeg', 'Cache-Control': 'private, max-age=3600' });
  res.send(img.data);
}));

// ---------- Library of validated documents (admins add, everyone's documents use them) ----------
app.get('/api/library', requireAuth, wrap(async (req, res) => {
  const r = await q(`SELECT l.id,l.title,l.kind,l.filename,length(l.text) AS chars,l.archived,l.created_at,u.name AS added_by FROM knowledge.library l
    LEFT JOIN public.users u ON u.id=l.added_by ORDER BY l.archived, l.created_at DESC`);
  res.json({ items: r.rows });
}));
app.post('/api/library', requireAdmin, upload.single('file'), wrap(async (req, res) => {
  const title = String(req.body?.title || '').trim().slice(0, 200);
  const kind = String(req.body?.kind || 'Other').trim().slice(0, 60) || 'Other';
  let text = String(req.body?.text || '').trim(); let filename = null;
  if (req.file) { try { const f = await readUpload(req.file); if (f.kind !== 'text') return res.status(400).json({ error: 'The library takes text documents (PDF, Word, text), not images.' }); text = f.text; filename = f.name; } catch (e) { return res.status(400).json({ error: e.message }); } }
  if (!title) return res.status(400).json({ error: 'Give the document a title.' });
  if (text.length < 40) return res.status(400).json({ error: 'Add a file or paste the text of the document.' });
  const r = await q('INSERT INTO knowledge.library (title,kind,filename,text,added_by) VALUES ($1,$2,$3,$4,$5) RETURNING id', [title, kind, filename, text, req.user.id]);
  await audit(req.user.id, 'library.add', `${r.rows[0].id} ${title}`);
  res.json({ ok: true });
}));
app.put('/api/library/:id', requireAdmin, wrap(async (req, res) => {
  const archived = !!req.body?.archived;
  await q('UPDATE knowledge.library SET archived=$2 WHERE id=$1', [Number(req.params.id), archived]);
  await audit(req.user.id, archived ? 'library.archive' : 'library.restore', String(req.params.id));
  res.json({ ok: true });
}));

app.get('/healthz', (req, res) => res.json({ ok: true }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));
// The app's own files are checked on every visit (ETag), so a deploy shows at once; fonts and images keep a cache.
app.use(express.static(path.join(ROOT, 'public'), { index: 'index.html', maxAge: '1h', setHeaders: (res, file) => { if (/\.(html|js|css)$/.test(file)) res.setHeader('Cache-Control', 'no-cache'); } }));
app.get('*', (req, res) => { res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(ROOT, 'public', 'index.html')); });

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'A file is over 15 MB.' : 'These files can\'t be uploaded.' });
  console.error(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Something went wrong. Try again.' });
});

export async function start() {
  await migrate();
  // A restart stops documents that were being written: mark them so their author can run them again.
  await q("UPDATE knowledge.documents SET status=CASE WHEN spec IS NULL THEN 'failed' ELSE 'ready' END, error='The server restarted while this was being written. Run it again.' WHERE status='generating'");
  const port = Number(process.env.PORT) || 3000;
  return app.listen(port, () => console.log(`KUDO Knowledge on :${port} (Claude ${claudeOn() ? 'on' : 'off'})`));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) start();
export { app };
