// One pool on the KUDO Academy's Postgres. KUDO Knowledge keeps its own tables in the "knowledge" schema and only
// ever reads the Academy's users table (public.users): it never writes to an Academy table.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const local = /localhost|127\.0\.0\.1|\.railway\.internal/.test(url);
export const pool = new pg.Pool({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false }, max: 8 });

export const q = (text, params) => pool.query(text, params);

const SCHEMA = `
CREATE SCHEMA IF NOT EXISTS knowledge;
CREATE TABLE IF NOT EXISTS knowledge.sessions (
  sid VARCHAR NOT NULL PRIMARY KEY, sess JSON NOT NULL, expire TIMESTAMP(6) NOT NULL);
CREATE INDEX IF NOT EXISTS knowledge_sessions_expire ON knowledge.sessions (expire);
CREATE TABLE IF NOT EXISTS knowledge.documents (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','generating','ready','failed')),
  title TEXT NOT NULL DEFAULT 'Untitled document',
  doc_type TEXT,
  language TEXT,
  audience TEXT,
  prompt TEXT NOT NULL,
  plan JSONB NOT NULL DEFAULT '{}',
  answers JSONB NOT NULL DEFAULT '[]',
  spec JSONB,
  sources JSONB NOT NULL DEFAULT '[]',
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS knowledge_documents_user ON knowledge.documents (user_id, updated_at DESC);
CREATE TABLE IF NOT EXISTS knowledge.files (
  id SERIAL PRIMARY KEY,
  document_id INT NOT NULL REFERENCES knowledge.documents(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('text','image')),
  media_type TEXT,
  text TEXT,
  data BYTEA,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS knowledge.library (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'Other',
  filename TEXT,
  text TEXT NOT NULL,
  added_by INT,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS knowledge.audit (
  id SERIAL PRIMARY KEY,
  user_id INT,
  action TEXT NOT NULL,
  detail TEXT,
  at TIMESTAMPTZ NOT NULL DEFAULT now());
`;

export async function migrate() {
  await q(SCHEMA);
  // Validated KUDO documents shipped with the app join the library once. An admin can archive them; they are never re-added.
  try {
    const fs = await import('node:fs');
    const seed = JSON.parse(fs.readFileSync(new URL('../data/library-seed/seed.json', import.meta.url), 'utf8'));
    for (const d of seed) {
      const has = (await q('SELECT 1 FROM knowledge.library WHERE title=$1', [d.title])).rowCount;
      if (!has) await q('INSERT INTO knowledge.library (title,kind,filename,text) VALUES ($1,$2,$3,$4)', [d.title, d.kind, 'shipped with KUDO Knowledge', d.text]);
    }
  } catch (e) { console.warn('Library seed skipped:', e.message); }
}

export async function audit(userId, action, detail = null) {
  await q('INSERT INTO knowledge.audit (user_id, action, detail) VALUES ($1,$2,$3)', [userId ?? null, action, detail ? String(detail).slice(0, 300) : null]).catch(() => {});
}
