# Independent Review

**Status:** changes-requested
**Target commit:** 087b401543c12e94483e443e29a8b170ef61dd7f
**Base commit:** 47185bed8bbe98e087587b41e074cfc24fad8cab
**Base ref:** main
**Spec hash:** 2bdcf8ebd60868021e3447c3b63a0634b69bdda0b2722617f6ed20ed25cded2a
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-26T00:06:24Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T00:08:49Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** changes-requested
**Check result:** not-required

## Commands

- `git rev-parse HEAD`, `git merge-base main HEAD`, `sha256sum blueprint/context/current-feature.md`, `git status --porcelain --untracked-files=all`: pass (HEAD, base and spec hash match the request; only review.md differs)
- `npm run build` (tsc + esbuild production): pass
- `npm run lint`: pass (0 errors, 22 known pre-existing warnings)
- Scratch script outside the repo, esbuild bundle of src/goals.ts at 087b401 and at abcc143, behavior and timing cases for `cleanStepText` and `findLink`: ran; confirms F-09 and F-10
- Test command: unavailable (none configured)

## Evidence

- Full delta 47185be..087b401 read: src/goals.ts, src/views/view-dom.ts, src/views/focus-view.ts, src/views/goal-view.ts, styles.css, version files.
- F-09 regression: at 087b401 „Lies [den Plan](https://a.de).“ → „Lies [den Plan](“ and „Lies (siehe [x](https://a.de))“ → „Lies (siehe [x](“; at abcc143 the same lines gave „Lies den Plan.“ and „Lies (siehe x)“.
- F-08 original defect gone: „Fragen klären:“, „C-“, „A | B |“ unchanged; „Planen: https://a.de/x“ → „Planen“.
- F-07 original defect gone: 22 junk forms at 10000 and 50000 chars stay fast; only repeated complete links are slow (F-10).
- Security: `javascript:`, `data:`, `vbscript:` blocked in any case, also inside `<…>` and as `javascript://`; unresolved note links never call `openLinkText`; no `innerHTML`, no network access added.
- UI: „Öffnen“ is a real `<button>` with `aria-label`, before „Erledigt“ in DOM, min height 48 px, focus ring present on both views.

## Findings

- F-09 [P1] open (blocking)
- F-10 [P3] open
- F-08 [P3] fixed (original defect gone; stays fixed until F-09 is repaired and re-reviewed)
- F-07 [P3] closed

## Remaining risk

- No test command is configured; parser behavior is covered only by scratch scripts, not a committed test suite.
- Check was not required and not run; no browser or real Obsidian (desktop or mobile) evidence was inspected in this review.
- `window.open` and `openLinkText` behavior on Obsidian mobile was read from code, not executed.
