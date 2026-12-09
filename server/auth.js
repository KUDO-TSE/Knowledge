// Sign-in with the KUDO Academy account: same email, same password. The Academy owns the accounts (creation,
// passwords, locks); KUDO Knowledge only reads public.users and never writes to it. Wrong passwords are counted here,
// in memory, so a guesser is slowed down without touching the Academy's own lock counter.
import bcrypt from 'bcryptjs';
import { q } from './db.js';

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const fails = new Map(); // email -> { n, until }

const parisToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

// Optional allow-list: KNOWLEDGE_TEAMS=Admin,Technical Support,Meeting Services (Academy "team" values). Admins always pass.
function allowed(u) {
  const list = (process.env.KNOWLEDGE_TEAMS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!list.length || u.role === 'admin') return true;
  return list.includes(String(u.team || '').toLowerCase());
}

const USER_COLS = 'id,email,name,role,team,active,locked_until,must_change_password,temp_password_expires_at,access_locked,opens_on,created_at';

export async function login(email, password) {
  const key = String(email || '').trim().toLowerCase();
  const f = fails.get(key);
  if (f?.until && f.until > Date.now()) return { ok: false, error: 'Too many wrong passwords. Try again in 15 minutes.' };
  const u = (await q(`SELECT ${USER_COLS},password_hash FROM public.users WHERE lower(email)=$1`, [key])).rows[0];
  if (!u || !u.active) { await bcrypt.compare(String(password || ''), DUMMY_HASH).catch(() => {}); return bad(key); }
  if (u.locked_until && new Date(u.locked_until) > new Date()) return { ok: false, error: 'Your KUDO Academy account is locked for a few minutes after too many tries. Try again shortly.' };
  const ok = await bcrypt.compare(String(password || ''), u.password_hash);
  if (!ok) return bad(key);
  fails.delete(key);
  if (u.must_change_password) return { ok: false, error: 'Sign in to the KUDO Academy first to choose your own password, then come back here.' };
  if (u.access_locked && u.role !== 'admin' && !(u.opens_on && dayKey(u.opens_on) <= parisToday())) return { ok: false, error: 'Your KUDO Academy account isn\'t open yet.' };
  if (!allowed(u)) return { ok: false, error: 'KUDO Knowledge isn\'t open to your team yet. Ask a Technical Support admin to add it.' };
  return { ok: true, user: u };
}

function bad(key) {
  const f = fails.get(key) || { n: 0 };
  f.n += 1;
  if (f.n >= MAX_FAILS) { f.n = 0; f.until = Date.now() + LOCK_MS; }
  fails.set(key, f);
  if (fails.size > 5000) fails.clear();
  return { ok: false, error: 'That email and password don\'t match a KUDO Academy account.' };
}

const IDLE_MS = Math.max(5, Number(process.env.IDLE_TIMEOUT_MIN) || 60) * 60 * 1000;

export async function loadUser(req, res, next) {
  req.user = null;
  const s = req.session;
  if (!s?.userId) return next();
  if (s.lastActive && Date.now() - s.lastActive > IDLE_MS) { s.userId = null; return next(); }
  s.lastActive = Date.now();
  try {
    const u = (await q(`SELECT ${USER_COLS} FROM public.users WHERE id=$1`, [s.userId])).rows[0];
    const same = u && new Date(u.created_at).getTime() === s.uc;
    const closed = u?.access_locked && u.role !== 'admin' && !(u.opens_on && dayKey(u.opens_on) <= parisToday());
    if (u && same && u.active && !u.must_change_password && !closed && allowed(u)) req.user = u;
    else s.userId = null;
  } catch (e) { return next(e); }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  next();
}
export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only.' });
  next();
}

// Same-origin JSON app: a state-changing request must carry our header and, when sent, a matching Origin.
export function csrfGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('x-requested-with') !== 'knowledge') return res.status(403).json({ error: 'Blocked request.' });
  const origin = req.get('origin');
  if (origin && new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'Blocked request.' });
  next();
}

export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, team: u.team });
