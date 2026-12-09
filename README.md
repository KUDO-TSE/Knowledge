# KUDO Knowledge

Prompt-based document creation for KUDO teams. Someone describes the document they need ("Create a technical guideline
for the onsite AV team to show live captions and a QR code on a room screen with OBS"), attaches files if any (an RFP,
a floor plan), answers up to three quick questions, and gets a finished draft grounded in KUDO's own material. They
edit it in the page, rewrite any section with an instruction, and export it to Word, PDF, PowerPoint, Markdown, or the
diagrams to SVG and PNG.

Part of the KUDO service suite, next to the KUDO Academy. Built and run by Technical Support, for Technical Support
and Meeting Services first.

## How a document is made

1. **Plan** (`server/engine.js`, fast model): Claude reads the request and the files, picks the document type,
   language, audience and formats, writes search queries, and asks up to 3 questions only when a wrong guess would
   make the document wrong.
2. **Gather sources** (`server/sources.js`): the best passages within a budget, numbered S1, S2...
   - Attached files (always first).
   - KUDO course files (`data/courses/*.md`) and the confirmed facts (`data/confirmed-facts.md`, always in the prompt).
   - KUDO Academy lesson passages (`data/academy.json`).
   - KUDO collateral (`data/references/*.md`): technical specifications, readiness checklists, one-pagers, security and
     IT guides, integration guides, taken from the Marketing & Product workspace on Monday and the team's documents.
   - The brand and content style guide (`data/brand.md`, always in the prompt): approved company descriptions, brand
     facts, voice, and the style for each document type.
   - The KUDO Help Center, searched live (public Zendesk API, `HELP_CENTER_URL`).
   - The library: validated internal documents that admins add in the app. Past KUDO submissions ship with the app
     (`data/library-seed/seed.json`, added once at start, archivable): they teach structure and wording, and the prompt
     forbids carrying one client's details into another client's document.
   Ranking is keyword BM25, like KUDOG's knowledge in the Academy.
3. **Write** (`server/engine.js`, main model): one forced tool call returns the document as sections of Markdown.
   Every KUDO fact carries a source marker `[S4]`; anything the sources don't cover is written as
   `[[To confirm: ...]]` instead of being invented. Diagrams are JSON in a ```` ```diagram ```` block.
4. **Edit and export**: `server/markdown.js` turns Markdown into blocks shared by the preview (`html.js`), Word
   (`export-docx.js`), PDF (`export-pdf.js`) and PowerPoint (`export-pptx.js`). `diagram.js` lays diagrams out with
   ELK and renders SVG in the KUDO palette, and PNG through resvg with the bundled Plus Jakarta Sans.
   - Every export follows KUDO's collateral (Hybrid Meetings, Mobile Link, Security Features Overview, On-site
     Technical Specifications): light blue header band with a Martel Bold title, Martel section headings, Plus Jakarta
     Sans text, grey note boxes, framed photos, light blue footer band with the KUDO logo. Long documents open on the
     KUDO cover (light blue top, KUDO pattern, yellow www.kudo.ai pill). One-pagers put short sections side by side.
   - PDF is drawn with pdfkit. Word keeps the Document template 2026 package (fonts, styles) with the collateral
     artwork (`server/assets/word-*.png`) and embeds Martel Bold. PowerPoint follows the how-to decks: Martel titles,
     text on the left, the picture on the right.
5. **Pictures**: `server/images.js` and `data/images.json` list the KUDO image library (`server/assets/images/`):
   product screenshots, Teams screens, Mobile Link phones, event photos and the illustrated hybrid setups, taken from
   KUDO collateral (no client logos). The prompt lists them; the model places them as `![Caption](kudo:id)`, and
   attached images as `![Caption](upload:1)`. A picture followed by a list is laid out side by side. Authors can
   insert a library picture from the section editor. To add a picture: put the file in `server/assets/images/` and
   describe it in `data/images.json` (id, kind: screenshot, product, photo, portrait, illustration or diagram). Source markers stay in the app; exports
   drop them. "To confirm" items stay highlighted in exports so nobody sends one by mistake.

## Accounts

Same email and password as the KUDO Academy. KUDO Knowledge reads `public.users` in the Academy's Postgres and never
writes to it: passwords, locks and new accounts are managed in the Academy. Someone who still has a one-time password
must sign in to the Academy first. `KNOWLEDGE_TEAMS` (comma-separated Academy team names) limits who can sign in;
admins always can. Academy admins manage the library.

Knowledge's own tables live in the `knowledge` schema of the same database: documents, attached files, the library,
sessions and an audit log. The Academy's in-app backups only cover `public`, so they don't include Knowledge data.

## Run it

Node 20+, Postgres.

```
npm install
DATABASE_URL=postgres://... SESSION_SECRET=<random> ANTHROPIC_API_KEY=<key> npm start
```

| Variable | Use |
| --- | --- |
| `DATABASE_URL` | The KUDO Academy's Postgres (Railway reference `${{Postgres.DATABASE_URL}}`) |
| `SESSION_SECRET` | Signs the session cookie |
| `ANTHROPIC_API_KEY` | Claude API key. Added by a person in Railway, never in the code. Without it the app works but can't write |
| `KNOWLEDGE_MODEL` | Model that writes documents (default `claude-opus-5-5`) |
| `KNOWLEDGE_FAST_MODEL` | Model that plans (default `claude-sonnet-5-5`) |
| `KNOWLEDGE_TEAMS` | Optional allow-list of Academy teams |
| `HELP_CENTER_URL` | Default `https://support.kudoway.com` |
| `NODE_ENV=production` | Secure cookies behind Railway's HTTPS |
| `AI_RATE_LIMIT`, `LOGIN_RATE_LIMIT`, `IDLE_TIMEOUT_MIN` | Optional limits (60 AI calls per user per hour, 20 sign-ins per 15 minutes, 60 minutes idle) |

## Tests

```
TEST_DATABASE_URL=postgres://.../knowledge_test npm test
```

The API test drops and recreates its database's `knowledge` schema and `public.users`: never point it at a real
database. Claude is replaced by `test/mock-claude.js`. Without `TEST_DATABASE_URL` only the unit tests run.

## Refresh the KUDO content

- Academy lessons: `npm run sync:academy -- ../academy` (needs a KUDO-TSE/Academy checkout with its dependencies).
- Course files and confirmed facts in `data/`: copied from the kudo-knowledge skill (snapshot of 7 Dec 2026). Replace
  the files when the courses change.

## Limits of this first version

- PDF export covers Latin, Cyrillic and Vietnamese scripts. For Arabic, Hebrew, Chinese, Japanese, Korean: export to
  Word, then save as PDF.
- Images attached to a request are read by Claude (floor plans, photos) but not placed in the document.
- Library documents are matched by keywords, not meaning.
