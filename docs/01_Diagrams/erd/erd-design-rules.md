---
title: MediCare ERD design rules
version: 1.1 (2026-12-16)
tags:
  - medicare
  - erd
  - style-guide
applies-to: every ERD / database schema diagram in this project (draw.io)
source: diagram-design skill (style-guide.md, type-db-schema.md) + MediCare overrides
reference: "medicare-erd-v2.drawio"
context: "data-model.md"
---

# MediCare ERD design rules

Follow these rules so every schema diagram in this project looks and reads the same.
The reference file is [medicare-erd-v2.drawio](medicare-erd-v2.drawio). When in doubt, copy a table or edge from it.

## 1. Where the style comes from

- The base is the **diagram-design** skill: its `style-guide.md` defines the tokens (ink, muted, soft, accent, link) and fonts, and its `type-db-schema.md` defines physical-schema rules (row-anchored foreign keys, fixed row height, labelled edges).
- MediCare overrides three things, on purpose:
  1. **Accent = MediCare teal `#0A7385`** (from the booking UI), not the skill's default tangerine.
  2. **Table header colour = purpose (domain)**. The skill is near-monochrome by default; we add a 5-colour domain system (section 4) because the team reads the ERD by area of the app.
  3. **Edge labels are verbs**, not only `ON DELETE` actions (section 6). `ON DELETE` is covered by one legend rule plus the teal exception.

## 2. Tokens

| Role | Hex | Used for |
|---|---|---|
| ink | `#2d3142` | table names, column names, table borders |
| muted | `#4f5d75` | data types, MVP relationship lines, edge labels |
| soft | `#5a6580` | V2 lines and borders, UQ/CK chips, domain tags |
| audit | `#8a93a6` | `created_at` / `updated_at` names and types |
| link | `#2e5aa8` | FK chips |
| accent | `#0A7385` | the one `ON DELETE CASCADE` edge, and generated/virtual columns |
| page | `#FFFFFF` | background, edge-label mask |

Keep `adaptiveColors="auto"` on the diagram so draw.io dark mode stays readable.

## 3. Typography

| Text | Font | Size | Style |
|---|---|---|---|
| Title | Instrument Serif | 30 | regular |
| Eyebrow, zone labels, legend | Geist Mono | 9 to 10 | uppercase |
| Table name | Geist | 13 | bold |
| Column name | Geist | 12 | regular (PK bold) |
| Data type, key chip, edge label | Geist Mono | 9 to 10 | types regular, chips and labels bold |

Every cell that uses Geist, Geist Mono or Instrument Serif carries a `fontSource=` (Google Fonts URL) so draw.io loads the font. Without it you get a serif fallback.

## 4. Colour system: table purpose

The header band is the domain colour at 30% over white. The body stays white with zebra rows (`#FFFFFF` / `#F7F8FA`).
The header also carries the domain name as a small mono tag, so the meaning never depends on colour alone.

| Domain | Base colour | Header fill | Tables |
|---|---|---|---|
| IDENTITY & ACCESS | `#7b6fa6` violet | `#D7D4E4` | users, sessions, otp_challenges |
| PEOPLE | `#b8915a` mustard | `#EADECE` | patients, doctors |
| CATALOG · SEEDED | `#7c8f6f` sage | `#D8DDD4` | specialties, hospitals |
| BOOKING FLOW | `#5e7a9b` dusty blue | `#CFD7E1` | schedules, time_slots, appointments |
| CLINICAL RECORDS | `#a85a6e` rose | `#E5CED4` | medical_records, lab_results, prescriptions, prescription_items |

For a new table, pick an existing domain. Only add a 6th domain if no existing one fits, and add it to the legend.

### Column colours: by role

| Column role | Chip | Name / type colour |
|---|---|---|
| Primary key | `PK` ink, bold | name bold ink |
| Foreign key | `FK` link blue | ink / muted |
| Unique, check | `UQ` `CK` soft | Composite unique rows are named `uq_<cols>` and set in mono, like CK rows. Never use `IX` for a unique index; reserve it for a plain (non-unique) index |
| Business data | (no chip) | ink / muted |
| Audit timestamps | (no chip) | audit grey |
| Generated / cascade | (chip as above) | type in teal, ends with `VIRTUAL **`; the asterisk count is the legend footnote that says what it computes (`**` active_slot_id, `***` time_slots.end_time) |
| Snapshot | (no chip, or FK) | type ends with `(snapshot)`, e.g. `INT (VND, snapshot)`: a value copied in at write time so later changes don't rewrite history. Explain it in the context file |

## 5. Tables

- Use draw.io's native **Table** shape (`shape=table` → `tableRow` → three `partialRectangle` cells). Never put a whole row in one HTML label: draw.io desktop does not support CSS flex, so the name and type run together.
- Width 360: key column 48, name 150, type 162. Header 32, rows 24 (fixed, so lines can anchor to rows).
- Column order: `PK`, then `FK`s, then business columns, then `created_at` / `updated_at`, then generated columns, then composite `UQ` / `CK` rows.
- Order the FK rows to make lines straight. The FK row should sit level with the parent's `id` row wherever the layout allows.
- Physical names only (snake_case table and column names, MariaDB types). Don't mix them with conceptual names.

## 6. Relationship lines

- **Anchor row to row**: the line starts at the FK row and ends at the parent PK row. Exception: V2 lines that cross a zone may end on the parent table's bottom edge.
- **Crow's foot**: the parent end is `||` (exactly one). The child end is `|o<` (zero-or-many) or `o|` (zero-or-one) for 1-to-1 profile links.
- **Label = verb, uppercase, at most 14 characters**, read from the ONE side to the MANY side: `patients BOOKS appointments`. Current verbs: OPENS, HAS PROFILE, BOOKS, HOLDS, HOSTS, REPLACED BY, WORKS, SPLITS INTO, CLASSIFIES, EMPLOYS, RESULTS IN, ORDERS, ISSUES, LISTS.
- The label sits on the line with a white background, which acts as its mask. Put it on the longest straight segment, never where it covers another line.
- **No shared segments.** Parallel lines stay at least 12px apart. When two lines end on the same row, offset them ±8px around the row centre (`entryY` 0.1667 / 0.8333).
- Orthogonal elbows only (`edgeStyle=orthogonalEdgeStyle;rounded=1`), with explicit waypoints in lanes inside the gaps between columns. Turn on `jumpStyle=arc` so the few unavoidable crossings show a hop.
- Line styles: MVP is muted, solid, 1.2px. V2 is soft, dashed `5 4`. The single `ON DELETE CASCADE` is teal, 1.6px. All other FKs are `ON DELETE RESTRICT` (say so in the legend, not on every line).
- **Never colour lines by flow or by domain.** An ERD line means "these rows are related", not a flow of data or time. Direction is already shown by the crow's feet and the verb. Line colour has exactly two meanings: teal = cascade, dashed soft = V2. A third colour code would weaken both. To show a flow, draw a sequence diagram or flowchart instead.

## 7. Layout

- 4-column grid: x = 140 / 660 / 1180 / 1700, with 160px gaps reserved for line lanes and labels. Snap to a 4px grid.
- Top band: identity and catalog tables. Bottom band: the booking flow. Keep a free corridor between the bands for long horizontal lines.
- Zones: a dashed rectangle per release (`MVP · CODED NOW`, `V2 · DESIGNED, NOT CODED IN MVP`). V2 tables have a dashed soft border.
- Legend strip at the bottom, never floating inside the diagram. It holds the domain swatches, KEYS, LINES, footnotes (`*`, `**`) and DERIVED (values computed, not stored).
- Accent budget: teal appears on the cascade edge and on generated columns only. Do not use teal for "important" tables.

## 8. Before you share a new version

- [ ] Every table has a domain colour and domain tag that match the legend.
- [ ] Every FK has a line, and every line has a verb label and correct crow's feet.
- [ ] No two lines share a segment or an attach point. Labels cover no other line.
- [ ] Name and type never touch: open the file in draw.io desktop and check one table.
- [ ] Dark mode check (draw.io: View → Appearance → Dark).
- [ ] Bump the date in the eyebrow and update [data-model.md](data-model.md) and [data-model.vi.md](data-model.vi.md) if a decision changed.
