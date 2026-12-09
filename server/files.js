// Attached files -> text (PDF, Word, text formats) or images (sent to Claude as pictures: floor plans, rack photos).
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';

export const MAX_FILE = 15 * 1024 * 1024;
export const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_TEXT = 120000;
const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|html?|xml|ya?ml|log)$/i;
const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

const ext = (name) => (String(name).match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();

/** Returns { name, kind, text?, media_type?, data? } or throws a readable error. */
export async function readUpload(file) {
  const name = String(file.originalname || 'file').replace(/[^\p{L}\p{N} ._()-]/gu, '_').slice(0, 120);
  const e = ext(name);
  if (IMAGE_TYPES[e]) {
    if (file.size > MAX_IMAGE) throw new Error(`${name}: images are limited to 5 MB.`);
    return { name, kind: 'image', media_type: IMAGE_TYPES[e], data: file.buffer };
  }
  let text;
  if (e === 'pdf') {
    const pdf = await getDocumentProxy(new Uint8Array(file.buffer));
    text = (await extractText(pdf, { mergePages: true })).text;
    if (!text.trim()) throw new Error(`${name}: this PDF has no text layer (a scan?). Attach it as images instead.`);
  } else if (e === 'docx') text = (await mammoth.extractRawText({ buffer: file.buffer })).value;
  else if (TEXT_EXT.test(name)) text = file.buffer.toString('utf8');
  else throw new Error(`${name}: this file type isn't supported yet. Use PDF, Word (.docx), text, or an image.`);
  text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return { name, kind: 'text', text: text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}\n[file cut here: too long]` : text };
}
