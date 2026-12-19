# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-06 [P3] fixed - Checkboxes inside a blockquote or callout are not read as steps

**File:** src/goals.ts:56
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** docs/bauanleitung.md:58 says a step is a checkbox line "irgendwo im Text der Notiz". `CHECKBOX_LINE` only matches lines that start with the list marker, so a task written as `> - [ ] Text` (a blockquote or an Obsidian callout) is silently skipped even though the cache lists it as a task (scratch run: listItem on line `> - [ ] Q` produced no step). The focus view then shows a later checkbox as the current step. Writes stay safe: `withCheckbox` and the exact line check never touch such a line.
**Suggested fix:** Either allow an optional `>`-prefix (`^(\s*(?:>\s*)*)`) in both `CHECKBOX_LINE` and `withCheckbox`, or record in `decisions.md` that steps inside quotes and callouts do not count. A product choice, so ask the user. No current requirement lost.
**Resolution:** Fixed on `fix/checkboxen-in-zitaten-und-lockfile-version`: one shared line pattern (`LINE_START`) allows any `>` quote/callout markers before the list marker, used by both `CHECKBOX_LINE` and `withCheckbox`; decision recorded in `blueprint/context/decisions.md`.

### F-07 [P3] fixed - package-lock.json root package still says version 0.1.0

**File:** package-lock.json:9
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** The bump to 0.2.2 changed the top-level `version` (line 3) but not `packages[""].version`, so the lockfile disagrees with itself and with package.json, manifest.json and versions.json. No runtime effect; the next `npm install` rewrites it and leaves an unrelated diff.
**Suggested fix:** Set `packages[""].version` to `0.2.2` (or bump with `npm version`, which updates both). No current requirement lost.
**Resolution:** Fixed: `packages[""].version` in package-lock.json set to 0.2.2.
