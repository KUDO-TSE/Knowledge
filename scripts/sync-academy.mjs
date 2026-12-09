// Snapshot of the KUDO Academy course content used to ground documents.
// Usage: node scripts/sync-academy.mjs <path to a KUDO-TSE/Academy checkout>
// It reads the Academy's own export (fixedKnowledge) so the passages match what KUDOG answers from.
// Scored material (answers, key points) is already left out by the Academy. Rerun after course changes.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] || '../academy');
const { fixedKnowledge } = await import(pathToFileURL(path.join(root, 'server/knowledge.js')).href);
const chunks = fixedKnowledge().map((c) => ({ module: c.module, title: c.title, text: c.text }));
const out = path.resolve('data/academy.json');
fs.writeFileSync(out, JSON.stringify({ syncedAt: new Date().toISOString(), chunks }, null, 1));
console.log(`Wrote ${chunks.length} passages to ${out}`);
