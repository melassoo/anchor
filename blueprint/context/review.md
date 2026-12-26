# Independent Review

**Status:** passed
**Target commit:** 7e1fcf23b44734da2894550d5ddcf3d5ec5995e0
**Base commit:** 47185bed8bbe98e087587b41e074cfc24fad8cab
**Base ref:** main
**Spec hash:** f175afa0b1d495474436c642906cb401b3a9a0e13ad7bdb70272774b8793c878
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-26T00:45:20Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T00:52:00Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Handoff

Review the active spec and the complete `47185bed8bbe98e087587b41e074cfc24fad8cab..7e1fcf23b44734da2894550d5ddcf3d5ec5995e0` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `git rev-parse HEAD`, `git merge-base main HEAD`, `sha256sum blueprint/context/current-feature.md`, `git status --porcelain`: pass (HEAD = target, merge base = base, spec hash matches, only review.md modified)
- `npm run build` (tsc -noEmit + esbuild production): pass
- `npm run lint`: pass (0 errors, 22 known pre-existing warnings)
- Scratch scripts (outside repo) comparing `cleanStepText` and `findLink` built from abcc143, 54fad88 and 7e1fcf2 on about 90 hand cases: pass, two P3 display findings recorded
- Scratch fuzz of `findLink` over 200000 random lines, 54fad88 vs 7e1fcf2: pass (7580 differences, all only the newly trimmed `“ ‘ « »` endings; 0 unexpected, 0 exceptions)
- Scratch timing script, 12 forms at about 100000 characters: pass (each under 16 ms for `cleanStepText` plus `findLink`)
- Test command: unavailable (none configured in AGENTS.md)

## Evidence

- Full delta reviewed: src/goals.ts (link parsing, `cleanStepText`, `readGoalLink`, `workLink`), src/views/view-dom.ts (`openWorkLink`, `renderOpenButton`), src/views/focus-view.ts, src/views/goal-view.ts, styles.css, version files.
- Latest repair 54fad88..7e1fcf2 touches only `URL_TRAILING`, `HULLS`, `LEADING_LEFTOVER` and the leading-address flag in `cleanStepText`; link targets change only by dropping trailing `“ ‘ « »`.
- Security: `javascript:`, `data:`, `vbscript:` still blocked in `urlLink`; unresolved note links still show a Notice instead of creating a note; no `innerHTML`, no network; DOM built with `createEl`.
- Performance: new `LEADING_LEFTOVER` is anchored with disjoint classes and runs once; the leading flag check short-circuits on the first token; all measured forms linear.
- UI: "Öffnen" before "Erledigt" in the focus view, after "Jetzt arbeiten" on the goal page; real `<button>`, `aria-label`, focus ring (`.anchor-focus button:focus-visible`, `.anchor-goal-page .anchor-open:focus-visible`), heights 48 to 64 px.
- F-13 and F-15 re-examined and closed; F-16 original cases gone but its repair introduced F-18, so it stays `fixed`.

## Findings

- F-17 [P3] open: trailing separator remains before an address in „…“ or »…« at step end (`CLOSING_PUNCTUATION`, src/goals.ts:505)
- F-18 [P3] open: leading address followed by punctuation and a separator leaves the separator (`LEADING_LEFTOVER`, src/goals.ts:524), regression from 7e1fcf2
- F-13 [P3] closed, F-15 [P2] closed, F-16 [P3] stays fixed (pending F-18)
- No P0 or P1 finding is open or fixed

## Remaining risk

- No test command is configured, so the parsing logic has no automated regression tests; evidence comes only from scratch scripts.
- Not run inside a real Obsidian vault (desktop or mobile); `window.open`, `openLinkText` and layout behavior were checked by code reading only. Check was not required and was not run.
