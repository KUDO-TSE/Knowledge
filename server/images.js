// Pictures a document can show: the KUDO image library (product screenshots, mockups, event photos and illustrated
// diagrams taken from KUDO collateral, listed in data/images.json) and the images attached to the request.
// In Markdown a picture is a paragraph of its own: ![Caption](kudo:meeting-join-page) or ![Caption](upload:1).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'server', 'assets', 'images');
export const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'images.json'), 'utf8'));
const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));
const cache = new Map();

/** The library as the writing prompt lists it. */
export const imageCatalogText = () => CATALOG.map((c) => `- kudo:${c.id} (${c.kind}${c.width > c.height * 1.25 ? ', wide' : c.height > c.width * 1.25 ? ', tall' : ''}): ${c.title}. ${c.description} Use for: ${c.use_for}.`).join('\n');

/** Width and height of a PNG or JPEG, or null. */
export function imageSize(buf) {
  if (!buf || buf.length < 24) return null;
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), type: 'png' };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5), type: 'jpg' };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

const libraryImage = (id) => {
  const c = BY_ID.get(id); if (!c) return null;
  if (!cache.has(id)) cache.set(id, fs.readFileSync(path.join(DIR, c.file)));
  return { data: cache.get(id), width: c.width, height: c.height, type: c.file.endsWith('.png') ? 'png' : 'jpg', kind: c.kind, transparent: c.transparent, title: c.title };
};

/**
 * Returns a resolver for one document: ref ("kudo:id", "upload:n") -> { data, width, height, type, kind, transparent }
 * or null. files are the document's attached files; only PNG and JPEG uploads can go into exports.
 */
export function imageResolver(files = []) {
  const uploads = files.filter((f) => f.kind === 'image');
  return (ref) => {
    const m = String(ref || '').trim().match(/^(kudo|upload):([\w.-]+)$/i);
    if (!m) return null;
    if (m[1].toLowerCase() === 'kudo') return libraryImage(m[2]);
    const f = uploads[Number(m[2]) - 1]; if (!f) return null;
    const data = Buffer.from(f.data); const s = imageSize(data); if (!s) return null;
    return { data, ...s, kind: 'photo', transparent: false, title: f.name };
  };
}

/** Where the preview loads a picture from. */
export function imageUrl(ref, docId) {
  const m = String(ref || '').trim().match(/^(kudo|upload):([\w.-]+)$/i);
  if (!m) return null;
  if (m[1].toLowerCase() === 'kudo') return BY_ID.has(m[2]) ? `/api/images/${encodeURIComponent(m[2])}` : null;
  return docId ? `/api/docs/${docId}/uploads/${Number(m[2])}` : null;
}

export const libraryFile = (id) => { const c = BY_ID.get(id); return c ? path.join(DIR, c.file) : null; };
