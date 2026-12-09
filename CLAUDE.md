# KUDO Knowledge: working rules for Claude

Read `README.md` first: it explains how a document is made, file by file.

## The project
- KUDO Knowledge: prompt-based document creation for KUDO teams (Technical Support and Meeting Services first, clients
  later in the service suite). Owner: Nils (VP Technical Services). Built and maintained by Technical Support.
- Repo KUDO-TSE/Knowledge (private), branch `main`. Railway: service `kudo-knowledge` in the KUDO Academy's project
  `kudo-tac-academy`, sharing its `Postgres`. Deploys on push.
- Accounts come from the KUDO Academy (`public.users`, read only). Never write to an Academy table.

## Stack and commands
- Node 20+, Express, Postgres (own schema `knowledge`), plain JS front end (`public/app.js`, `h()` helper, no framework).
- Tests: `TEST_DATABASE_URL=postgres://…/knowledge_test npm test` (throwaway database). All tests pass before a push.
- `node --check` every file you touch.
- After a push, check the Railway deployment succeeded.

## Rules that never bend
- **Brand:** always "KUDO", all caps. Client-facing name "Mobile Link" (never "WebLink"). Never name the technology the
  KUDO bot is built on. Streaming goes to YouTube and Facebook only.
- **Secrets:** `ANTHROPIC_API_KEY` and other keys are added by a person in Railway, never by Claude, never in the code.
- **Facts:** documents state KUDO facts only from sources; gaps become `[[To confirm: ...]]`. Don't loosen this in the
  prompts. `data/confirmed-facts.md` wins over every other source.
- **No deleting content** (documents, library items, data) unless Nils asks. In the app, deleting is always the
  user's own confirmed action; library items are archived, not deleted.
- **Writing style** (app copy and generated documents): plain words, short sentences, no em dashes, no AI filler words.
- **Design:** the Knowledge identity is in `DESIGN.md` (the index of a reference book: KUDO ink rail, white pages,
  ultramarine `#2F3BD1`, KUDO yellow only for "to confirm", Literata + Atkinson Hyperlegible Next, index lists with
  dot leaders and an A to Z thumb index). Sister of the KUDO Academy, no mascot. Product truth is in `PRODUCT.md`.
  Exports follow KUDO's brand (Brand Guidelines 2023, Document template 2026 and Basic Template from the Marketing &
  Product workspace on Monday), never the app identity. No cards inside cards.

## Git
- Claude commits and pushes itself (no git commands pasted to Nils). One clear message per change.
- Ask before anything that can't be undone: deleting data, changing Railway settings that already exist.
