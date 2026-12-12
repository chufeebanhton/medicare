# AGENTS.md — MediCare

Medical appointment booking web app (student team project, Sprint 1 = happy-path MVP). Flow: Login → Doctor List → Choose Doctor → Choose Available Slot → Confirm.
Read this file first. Details live in the linked docs; do not copy them here.

## Project context (read before non-trivial work)

**Start at `docs/PROJECT_ARTIFACTS.md`: it is the router. It lists every doc by topic with owner, state and date, so you open one file instead of searching.**

Source of truth = this repo's `docs/` folder (Markdown). If `docs/` and Google Drive disagree, `docs/` wins. Point to folders, not file names: file names and versions change. Open only the file you need.

- `docs/00_Decisions/` : decision log and open questions (read first when docs conflict)
- `docs/01_Requirements/` : scope, business flow, rules, definition of done (PRD/SRS)
- `docs/02_Architecture_and_Contracts/` : API contracts, mock data, endpoints, error codes (decisions and open questions: `docs/00_Decisions/decision-log.md`)
  - Only items labeled **Sprint 1** in `docs/02_Architecture_and_Contracts/scope-map.md` are in scope. "Sau MVP" = keep in the design but do not build. "Cần chốt" = ask, do not guess.
- `docs/03_Frontend_Design/` : UI selectors, `data-testid` list, UI states
- `docs/04_Testing/` : test plan and cases
- `docs/05_Operations/` : git runbook, setup, quality gates
- `docs/PROJECT_ARTIFACTS.md` : index of the docs above
- Visual design rules: [DESIGN.md](./DESIGN.md)
- Setup and git: `MEDICARE_SETUP_GUIDE.md`, `MEDICARE_TEAM_GIT_WORKFLOW-2.md`
- Drive (reference and sign-off only, not read by agents): https://drive.google.com/drive/folders/1sDPumzh769UushnREEIoqvwYSD3NjFVm

Rules for reading `docs/`:

- If a folder has several versions of the same document, use the highest version number and say which file you used. If versions conflict or it is unclear which is current, ask the user; do not guess.
- If a document exists only as `.docx`, do not try to parse it. Tell the user to convert it to `.md` (`pandoc file.docx -t gfm -o file.md`).
- If a document you need is missing from its folder, say so instead of answering from memory.
- Prefer `.md` over `.docx` when both exist. If docs conflict with the code or with each other, stop and report it; do not guess.
- Keep one current document per topic per folder. Superseded versions go in `docs/archive/`; do not read them unless asked.
- Renaming a `docs/` folder needs a PR that also updates AGENTS.md and DESIGN.md.

## Layout and commands

Two independent TypeScript packages. There is no root `package.json`; run commands inside each folder.

- `client/` — Vite, port 5173. `npm run watch`, `npm run typecheck`, `npm test` (Vitest), `npm run test:e2e` (Playwright, Chromium only), `npm run test:client` (all three).
- `server/` — Node + tsx, `node:http`, port 3000. `npm run watch`, `npm run typecheck`, `npm test`, `npm run test:server`.
- Sprint 1 data is in memory (repositories behind interfaces). MySQL arrives in Sprint 2.

## Hard rules

- Never push to `main`. Work on `dev-<name>` or `<type>/<kebab-description>`. Only the repo owner merges PRs.
- Commit messages use "<type>: <description>" (feat, fix, docs, test, chore, refactor). PR body follows `.github/PULL_REQUEST_TEMPLATE.md` (Vietnamese headings).
- Never commit `dist/`, `*.tsbuildinfo`, `.env`, `playwright-report/`, or secrets.
- Never assign patient or user text to `innerHTML`. Use `textContent`.
- No new dependencies without asking. Server uses `node:http` and `node:crypto` only (no web framework).
- **No validation library (no Zod).** Validation and transformation are hand-written on purpose: the team is learning. Write small, readable functions in `schemas/`.
- Do not edit `.github/` workflows unless asked. `labeler.yml` must stay on `pull_request`.
- Do not add `"node"` to `client/tsconfig.json` types. Keep `npm test` and `npm run test:e2e` separate (CI unit job has no Chromium).

## Backend conventions

- Layers under `server/src/`: routes, controllers, services, repositories, schemas, errors, utils, types, data. Tests in `server/tests/`.
- Naming: follow `docs/05_Operations/naming-conventions.md` before naming any file, function, type, constant, CSS class, endpoint, field or branch. Part 1 is Tuấn's decision; part 2 is pending confirmation. Server uses the same code conventions until `server/server_guide.md` says otherwise.
- Endpoints, response envelope, error codes and auth mechanism are defined by the BE handoff in `docs/02_Architecture_and_Contracts/`. The BE owner (Nguyen) has the ruling decision. Do not invent or change them; if code and docs disagree, report it.

## Frontend conventions

- Separate HTML, CSS and TS files. CSS class names and everything else: see `docs/05_Operations/naming-conventions.md`.
- Use the exact `data-testid` and `id` values from the UI selector spec. Do not rename them: Playwright tests depend on them.

## Testing expectations

- Write the failing test first for logic bugs. Risky paths need a test: wrong credentials are rejected; the same slot cannot be booked beyond its capacity. Expected status codes come from the contract docs.
- Re-run only failing tests while fixing; run the full suite once before opening a PR.

## Markdown and doc status

- Markdown follows `docs/05_Operations/markdown-style.md` (GitHub-flavored, no wikilinks, relative links, language tag on code fences).
- Every `.md` under `docs/` starts, right after the H1, with one status line: `> **Trạng thái:** DRAFT | **Cập nhật:** YYYY-MM-DD | **Chủ sở hữu:** <name>`. States: DRAFT, REVIEW, APPROVED, STALE, SUPERSEDED (move to docs/archive/).
- A doc is suspect when `Cập nhật` is older than 14 days during a sprint, or when the code or contract it describes changed after that date. Say so before relying on it.
- After finishing a feature, run `/context-update` (user-only skill) so the next person starts from current docs. Do not edit a doc owned by someone else without telling them; list it in the PR description.

## How to work with this team

- Teammates are learning. Explain choices briefly, prefer the simplest readable code, do not add abstractions "for later".
- Ask before changing scope, endpoints, error codes, or anything in Hard rules. Surface open decisions instead of deciding silently.
- Docs are Vietnamese prose with English technical identifiers. Keep code, identifiers and commit types in English.
- Keep changes surgical: touch only what the task needs.
