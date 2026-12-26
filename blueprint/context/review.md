# Independent Review

**Status:** changes-requested
**Target commit:** 6a99e94fcb4eb8cb157ecf1045ecc40efce36123
**Base commit:** 47185bed8bbe98e087587b41e074cfc24fad8cab
**Base ref:** main
**Spec hash:** 4f531cf32f65e4b33a382505ce5eef821fea4520e019cadcaf70ba66f8924b40
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-26T00:13:45Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T00:20:00Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** changes-requested
**Check result:** not-required

## Handoff

Review the active spec and the complete `47185bed8bbe98e087587b41e074cfc24fad8cab..6a99e94fcb4eb8cb157ecf1045ecc40efce36123` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `git rev-parse HEAD`, `git merge-base main HEAD`, `sha256sum blueprint/context/current-feature.md`, `git status --porcelain`: pass (request current; only review.md dirty)
- `npm run build` (tsc -noEmit + esbuild production): pass
- `npm run lint`: pass (0 errors, 22 known warnings)
- esbuild bundles of src/goals.ts at abcc143, 087b401 and 6a99e94 plus comparison, fuzz (about 200000 lines per run) and timing scripts in the session scratchpad, outside the repo: pass for timing, differences recorded as F-11 and F-12
- test command: unavailable (none declared in AGENTS.md)

## Evidence

- Full delta 47185be..6a99e94 read: src/goals.ts, src/views/view-dom.ts, focus-view.ts, goal-view.ts, styles.css, manifest/package/versions at 0.7.5.
- F-09 regression gone: „Lies [den Plan](https://a.de).“ → „Lies den Plan.“, „Lies (siehe [x](https://a.de))“ → „Lies (siehe x)“, same as abcc143.
- F-08 gone: „Fragen klären:“, „C-“, „A | B |“ unchanged; „Planen: https://a.de/x“ → „Planen“.
- F-10 gone: 21 forms at 10000 and 100000 characters with four line endings, each under 50 ms for cleanStepText + findLink.
- findLink identical to 087b401 across about 200000 random lines; link differences against abcc143 come only from the intended F-07 label bound.
- New regression from linkTokens (F-12): a bare address touching a link without a space shows raw or duplicated text, e.g. „[a](https://a.de)obsidian://o?v=1 .(g)“ → „aobsidian://o?v=1 .(g)“, „Text [x]([[a]])“ → „Text xa)“.
- Security: blocked schemes checked case-insensitively before window.open; unresolved notes never opened; no innerHTML, no network.

## Findings

- F-09 [P1] fixed: original defect gone, but its repair introduced F-12; stays fixed and blocks
- F-10 [P3] fixed: original defect gone, same repair introduced F-12
- F-08 [P3] closed
- F-11 [P3] open: punctuation and `)` after a bare address are dropped with it
- F-12 [P3] open: bare address adjacent to a link swallows or overlaps text in linkTokens

## Remaining risk

- No test command is declared, so the link parser has no automated regression tests; evidence is scripts in the scratchpad only.
- Views not exercised in a real Obsidian vault or browser in this pass (Check not required); window.open and openLinkText behavior on mobile not observed.
