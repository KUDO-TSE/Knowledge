# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
KUDO's Technical Support and Meeting Services teams first, other client-facing KUDO teams next, clients later in the service suite. They sign in with their KUDO Academy account, usually on a laptop between client calls and events, and need a document that is right and on-brand: a tender response, an attendee one-pager, an integration schematic, a technical guideline for an onsite AV team, a security answer, a run of show.

## Product Purpose
Prompt-based document creation for KUDO. The user describes the document in their own words, may attach files (RFPs, floor plans, photos), answers up to three quick questions, then gets a complete draft written from KUDO sources. They edit it section by section and export it to Word, PDF, PowerPoint, Markdown, SVG or PNG in KUDO's collateral look. Success: a document they can send after checking the highlighted points, in minutes instead of hours.

## Positioning
Every KUDO fact comes from a numbered source (the KUDO Academy courses, the Help Center, KUDO collateral, the team library, the user's files) and every gap is marked "To confirm" instead of invented. Exports look like KUDO's own collateral, with real KUDO screenshots and photos.

## Operating Context
Requests start from a client email, an RFP, an event brief or an onsite need. Documents go to clients, venue AV teams, attendees, procurement and security teams. Part of KUDO's service suite: KUDO Academy (training), KUDO Knowledge (documents), KUDO Services, KUDO Connect.

## Capabilities and Constraints
- Routes: New document, My documents, Team documents, Library (admins add validated documents; items are archived, never deleted), document page (preview, section editor, rewrite a section, sources, points to confirm, downloads).
- Accounts come from the KUDO Academy; Knowledge never writes to Academy tables.
- Plain JS front end (`public/app.js` with an `h()` helper), no framework; Node/Express on Railway.
- All languages for documents; the app's own interface is in English.

## Brand Commitments
- "KUDO" always in capitals; "Mobile Link" for clients, never "WebLink".
- Sister brand of the KUDO Academy: the same family signature (KUDO logo next to a word in a script/italic face) but its own world and colour. Confirmed by Nils, Dec 2026.
- No mascot: Knowledge's personality comes from the documents and the craft. Confirmed by Nils, Dec 2026.
- No cards inside cards.
- Writing: plain words, short sentences, no em dashes, no AI filler.
- Exported documents follow KUDO's collateral (light blue #C8E2F3 bands, Martel titles, Plus Jakarta Sans text, yellow #F8C63F pill); the app identity never goes into exports.

## Evidence on Hand
- KUDO logos (`server/assets/`), the KUDO pattern (`server/assets/pattern.png`), 33 KUDO product screenshots and event photos (`server/assets/images/`, listed in `data/images.json`).
- Real generated documents in production; no testimonials, usage figures or time savings measured yet: don't invent them.

## Product Principles
1. The document is the hero: the interface frames it and steps back.
2. Show where every fact comes from; make "to confirm" impossible to miss.
3. One request, one draft, then fast edits: no blank page.
4. Looks like it belongs to KUDO, never like a generic AI writing tool.

## Accessibility & Inclusion
WCAG 2.1 AA: keyboard reachable, visible focus, reduced motion respected, 4.5:1 text contrast.
