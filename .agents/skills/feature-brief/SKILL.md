---
name: feature-brief
description: "Use when a teammate wants to build or change a feature or function with AI and the request is vague. Turns it into a short, checkable brief, then waits for a go before any code. Not for tiny edits or questions."
---

# feature-brief

Turn a loose idea ("add cancel appointment", "make the doctor list searchable") into a short brief the team can check, then stop. Do not write code until the user says go.

## Steps

1. Read `AGENTS.md`, then `docs/PROJECT_ARTIFACTS.md` (the router: it lists every doc by topic with owner, state and date). Use it to pick the files you need and open only those, plus `DESIGN.md` for UI work. If a doc you need is not in the router, say so instead of searching the repo.
1b. Open `docs/02_Architecture_and_Contracts/scope-map.md`. If the idea touches an item labeled **Sau MVP** or **Cần chốt**, say so first and stop until the user decides. Check the status line of each doc you rely on; if it is STALE or older than 14 days, say so in the brief.
2. **Fill the brief.** Ask only for what you cannot find in the docs. Use the user's words where possible.

   If you must ask, print the questions as one numbered list in your reply, as plain text, at most 5, each with a recommended default. Do not use an interactive question tool, menu or form. End the turn and wait. The user answers in the next message and may first ask about any question ("what does 2 mean?"): explain it, then repeat only the unanswered questions. Never treat a counter-question as an answer or a cancel.

   | Field | Content |
   | --- | --- |
   | Goal | One sentence: what the user can do afterwards |
   | Area | Backend, frontend, or both. Which MVP item (MVP-01..04) |
   | Reads | The `docs/` folders and files used |
   | Inputs / outputs | Request and response shape, using the BE contract and the `/api/v1/...` endpoint |
   | Naming | Names for new files, functions, types, endpoints and fields, taken from `docs/05_Operations/naming-conventions.md`; list them, do not invent |
   | Rules and errors | Business rules and existing error codes. Do not invent codes |
   | UI | Screens, states (default, empty, error, success), exact `data-testid` / `id` values |
   | Tests | The failing test to write first, plus one sad path |
   | Out of scope | What this change must not touch |
   | Open questions | Anything docs leave undecided (PROPOSED / PENDING / TBD) |

3. **Show the brief and wait.** Print it, mark open questions clearly, and ask which path the user wants: **Guide** (default, recommended: the user writes the code, you coach with `think-before-code`; works in Ask mode), **Build** (you write the code; needs Agent mode), **Change** the brief, or **Stop**.
4. **After the choice.** If **Guide**, or the user gives no clear choice: hand the approved brief to `think-before-code` as its starting context (goal, naming, tests and out-of-scope are already known, so do not ask them again) and make no file edits. If **Build** and you cannot edit files (Ask mode), say so and ask the user to switch to Agent mode. If **Build** and you can edit: keep the change small. Write the failing test first, then the simplest readable code. Hand-write validation (no validation library). Textual user data goes in with `textContent`. Run only the failing test while fixing and the full suite once at the end.
5. **When the feature is done,** suggest running `/context-update` so the docs match the code.

## Mode

Steps 1 to 3 only read files and print text, so they work in Ask mode. Plan and understand the feature there. Then either stay in Ask mode and take **Guide** (the user codes with `think-before-code`), or switch to Agent mode and take **Build** (the AI codes).

## Rules

- Do not decide open questions silently. Surface them.
- Do not add dependencies, endpoints, error codes or pages without the user's approval.
- Teammates are learning: explain choices briefly, and prefer clarity over cleverness.
- Write the brief in the language the user used. Keep code identifiers in English.
