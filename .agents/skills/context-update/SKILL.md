---
name: context-update
description: After finishing a feature or fix, or after a meeting that made decisions, find which docs in docs/ are now out of date, propose the exact edits and a status/date refresh, and wait for approval. Use at the end of every feature, or paste the meeting decisions, so the next person starts from current context.
disable-model-invocation: true
---

Update the project docs after `$ARGUMENTS` (the feature or fix just finished). Propose first, edit only after the user approves.

If `$ARGUMENTS` is a list of decisions (for example "N2: timeSlotId, N6: yes") and not a feature, use **Decision mode** (below) instead of steps 1 and 7's git commands.

1. **Collect what changed.** Run `git status --short; git diff HEAD --stat` for uncommitted work, plus `git diff --stat origin/main...HEAD` for commits already made, and read both lists. List in 3 to 6 bullets what is now true that was not true before (endpoints, fields, error codes, UI selectors, rules, test IDs).
2. **Find affected docs.** Read `docs/PROJECT_ARTIFACTS.md`. Open only the docs in folders that match the change. Check each doc's status line (`Trạng thái`, `Cập nhật`, `Chủ sở hữu`). Do not open everything.
3. **Compare doc vs code and decisions.** For each affected doc, list the lines that are now wrong, missing or stale. Never invent: if the code and a doc disagree and you do not know which is right, mark `[Cần chốt]` and ask.
4. **Show a proposal, then stop.** One table: file, owner, what to change, why (link to the code or decision). Also list:
   - new decisions to append to `docs/00_Decisions/decision-log.md` (next free `D-xx`, status unconfirmed);
   - items in `docs/02_Architecture_and_Contracts/scope-map.md` whose label changes (Sau MVP, Sprint 1, Cần chốt).

5. **After approval, apply the edits** only to docs the user approved. For each edited doc, set the status line: `Cập nhật` = today, and keep `Trạng thái` unless the user says otherwise. If a doc was added, renamed or moved, update its row in `docs/PROJECT_ARTIFACTS.md` and set that file's `Cập nhật` date. If the doc's `Chủ sở hữu` is someone else, do not change contract or rule text: write the proposed change in the PR description under "Cần chủ sở hữu duyệt" instead.
6. **Mark what you could not verify.** Docs you suspect are stale but did not touch get `Trạng thái: STALE` only if the user agrees.
7. **Report:** files changed, files proposed but not changed, open questions. Run `git diff --check` and show the result.

## Decision mode

Use this when the user pastes outcomes of a meeting or review. The list replaces the git diff as "what changed". Steps 2 to 6 still apply.

1. **Parse each decision** into: item id (T1, N2, L3...), the decision, who decided, and whether it was spoken only or written. If an id is missing, a word like "agreed" has no clear target, or two decisions conflict, ask first. Do not guess.
2. **Existing D-xx.** If a decision confirms or changes an existing `D-xx`, edit that row: set it confirmed, add the date and who. If it is new, append the next free `D-xx`. Say in the source column whether it was spoken only ("xác nhận miệng, chưa có văn bản") or written.
3. **Open items.** In `docs/00_Decisions/open-decisions-by-role.md`, close each decided row: strike the question through, write `Đã chốt <date> (D-xx)` and the decision. Do not delete rows. Leave undecided parts open and mark them `[Cần chốt]` (for example a cookie name nobody said).
4. **Other docs.** Search `docs/PROJECT_ARTIFACTS.md` for the docs that mention each decided item. Edit only docs owned by the user. For another owner's doc (for example Nguyên's `api-endpoints.md`, `scope-map.md`), write the exact change under "Cần chủ sở hữu duyệt" in the proposal and the PR note. If the owner made the decision and the user says so, still show the change and wait for approval.
5. **Status line.** Set `Cập nhật` to today on files you edit. Never set `STALE` without asking per file.
6. **Report** what each decision touched, what stays open, and what needs an owner. If there is no git, say so and check by hand that edited files have no broken tables or links, instead of running `git diff --check`.

Rules: GitHub-style Markdown only (see `docs/05_Operations/markdown-style.md`); Vietnamese prose, English identifiers; never edit `.github/`, never touch files outside `docs/` and `AGENTS.md`/`DESIGN.md`; one commit message suggestion in `<type>: <description>` form, do not commit unless asked; new names follow `docs/05_Operations/naming-conventions.md`.
