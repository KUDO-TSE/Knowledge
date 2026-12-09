# KUDO Knowledge design system

World: the index of a reference book. Knowledge is findable, sourced and cross-referenced, so the app reads like a
book's index: big letters, entries with dot leaders to their locator, an A to Z thumb index. Sister of the KUDO Academy
(same "KUDO + word" signature and a side rail), with its own colour and no mascot. Operate mode: the world gives type,
palette, density and one signature move; navigation and controls stay standard web components.

## Palette
- KUDO ink `#231F20`: the rail, text, heavy index rules.
- White `#FFFFFF` pages on a light neutral ground `#F3F4F2`; hairlines `#DEDFDA`.
- Ultramarine `#2F3BD1` (hover `#2430B3`, tint `#ECEEFE`, on the rail `#AEB4FF`): the one colour. Index letters,
  primary buttons, links, source numbers, the "Knowledge" wordmark.
- KUDO yellow `#F8C63F` (tint `#FEF3D2`, text `#4A3700`): only for "to confirm".
- Red `#B42318` (tint `#FDECEA`): errors and Delete.
- Secondary text `#5A5D66` (6.4:1 on white).

## Type
- Literata (self-hosted, OFL): titles, section headings, index letters (800), the italic "Knowledge" wordmark.
- Atkinson Hyperlegible Next (self-hosted, OFL): interface and body text, tabular numerals everywhere.
- Scale: h1 46/1.06, document title 42, section h2 25, body 16 to 16.5, notes 14.

## Signature move: the index
- `leader(entry, locator)`: entry, dotted leader, locator. Used for document rows, examples, contents, plan lines,
  writing steps.
- Lists group by first letter (A to Z) or by day (Newest), with the group label set large in Literata on a heavy ink
  rule, and a sticky A to Z thumb index on the right (letters with entries are links, the rest are muted).
- The document page shows its contents as an index with section numbers in ultramarine.

## Shell and components
- Rail 248px in KUDO ink: logo + wordmark, "New document" primary button, My documents, Team documents, Library,
  the person and Sign out at the bottom. Under 860px it becomes a top bar.
- Buttons 6px radius; primary ultramarine; quiet buttons are text links with a tint on hover.
- Download bar sticky above the document sheet. Sheet: white, 2px radius, soft shadow, 60px/72px padding.
- No cards inside cards, no eyebrow labels above headings, no hard offset shadows, icons drawn as one 1.75 stroke set.
- Motion: short ease-out transitions on state changes; the writing progress bar grows with each step. Reduced motion
  respected.

Exported documents never use this identity: they follow KUDO's collateral (see README).
