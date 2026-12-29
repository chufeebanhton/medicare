# MediCare data model

**English** · [Tiếng Việt](README.vi.md)

The database design for MediCare: 14 tables, 9 in the MVP and 5 in V2.

> [!IMPORTANT]
> **Draft.** Nguyên (BE) and Tuấn (lead) have not signed off; the schema may still change.

## Files

| File | Read it for |
| --- | --- |
| [data-model.md](data-model.md) | The overview: diagram, table groups, sessions, passwords and booking rules |
| [data-dictionary.md](data-dictionary.md) | Every column of every table |
| [medicare-erd-v2.svg](medicare-erd-v2.svg) | The diagram on its own |
| [medicare-erd-v2.drawio](medicare-erd-v2.drawio) | The diagram source. Edit this file, then export the SVG again |
| [erd-design-rules.md](erd-design-rules.md) | Style rules for drawing the diagram |

New to the project? Read the overview first. Use the dictionary to look up a column.

## Open questions

Some rules are not decided yet. See the [list of open questions](data-dictionary.md#open-questions) and the [open design problems](data-model.md#open-design-problems).

## Updating these files

- When a table or column changes, update the diagram, the overview and the dictionary.
- Make the same change in the Vietnamese files (`*.vi.md`).
- Keep all files in this folder, because the links and the image use relative paths.
