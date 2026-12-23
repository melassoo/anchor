# Fix: Checkboxen in Zitaten und Lockfile-Version

**Type:** Fix
**Status:** verified
**Branch:** `fix/checkboxen-in-zitaten-und-lockfile-version`
**Fixes:** F-06, F-07

## The problem

- F-06: Eine Checkbox in einem Zitat oder Callout (`> - [ ] Text`) wird nicht als Schritt gelesen, weil `CHECKBOX_LINE` in `src/goals.ts` die Zeile nur ab dem Listenzeichen erkennt. Die Fokusansicht zeigt dann eine spätere Checkbox als aktuellen Schritt.
- F-07: In `package-lock.json` steht `packages[""].version` noch auf `0.1.0`, alle anderen Stellen auf `0.2.2`.

## Requirements

- "Ein Schritt ist eine Checkbox-Zeile `- [ ]` bzw. `- [x]` irgendwo im Text der Notiz." (docs/bauanleitung.md)
- "**Erledigt** ersetzt in genau dieser Zeile `[ ]` durch `[x]`, direkt in der Datei." (docs/bauanleitung.md)
- Entscheidung: "[2, 3, 4] Checkboxen in Zitaten und Callouts (`> - [ ] …`) zählen als Schritte" (blueprint/context/decisions.md)

## The fix

- Ein gemeinsames Zeilenmuster für Lesen und Abhaken, das vor dem Listenzeichen beliebig viele Zitatzeichen `>` (mit Leerzeichen) erlaubt. `withCheckbox` ändert weiterhin nur das Zeichen in der ersten Klammer nach dem Listenzeichen; die Zeilenprüfung vor dem Schreiben bleibt unverändert.
- Die Callout-Kopfzeile `> [!note]` ist kein Listeneintrag und bleibt unberührt.
- `packages[""].version` in `package-lock.json` auf dieselbe Version wie die übrigen Dateien (seit der Testversion für diesen Fix `0.2.3`).

## Build steps

- [x] **Step 1 - Zitate und Callouts** - Muster in `src/goals.ts` anpassen. *Done when:* Build und Lint grün; Skript zeigt: `> - [ ] Q` und `> > 1. [x] R` werden als Schritte mit richtigem Text und Status gelesen; `withCheckbox('> - [ ] Q', true)` ergibt `> - [x] Q`; Abhaken und Rückgängig in einer Callout-Zeile ändern genau diese Zeile; alle bisherigen Prüfungen bleiben grün.
- [x] **Step 2 - Lockfile** - Version im Lockfile angleichen. *Done when:* `package.json`, `package-lock.json` (beide Stellen), `manifest.json` stehen alle auf `0.2.3` (Testversion für diesen Fix; vorher einheitlich `0.2.2`); `npm run build` grün.

## Verify

- Logik-Skript im Scratchpad (wie bei Feature 2) plus neue Fälle für Zitate und Callouts; Schein-DOM-Prüfung der Fokusansicht weiterhin grün.
- Im Vault: In eine Ziel-Notiz einen Callout mit `> - [ ] Schritt im Callout` vor die anderen Checkboxen setzen; die Fokusansicht zeigt ihn als aktuelle Aufgabe, und „Erledigt“ hakt genau diese Zeile ab.

Beim Bauen: Kein Browser verfügbar (wie bei Feature 2). Nachweis: Logik-Skript mit den neuen Fällen (Zitat, verschachteltes Zitat, Callout-Kopfzeile, Abhaken und Rückgängig in einer Callout-Zeile mit CRLF) und alle bisherigen Fälle grün, Schein-DOM-Prüfung der Ansicht grün, Build grün, Lint 0 Fehler. Ob Obsidians Cache Checkboxen in Callouts als Listeneinträge führt, zeigt erst der Test im Vault.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":2888,"specSha256":"5b8433cc6fda266d71f972908cf402342a97ecd052d875d191d85d2fc67ad3e6","branch":"refs/heads/fix/checkboxen-in-zitaten-und-lockfile-version","head":"40b7e19372414a68c393144b30b9aab124ac1a3d","baseRef":"refs/heads/main","baseCommit":"14d9c0da8faec6aec5c8f1b92c544397503fc80a","sourceTree":"d0fbb9bce20213c1fa91056e9116cd7a7ab1bc12","landing":"local-merge","absentOptional":[]} -->

## Findings

### checkboxen-in-zitaten-und-lockfile-version/F-06 [P3] closed - Checkboxes inside a blockquote or callout are not read as steps

**File:** src/goals.ts:56
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** docs/bauanleitung.md:58 says a step is a checkbox line "irgendwo im Text der Notiz". `CHECKBOX_LINE` only matches lines that start with the list marker, so a task written as `> - [ ] Text` (a blockquote or an Obsidian callout) is silently skipped even though the cache lists it as a task (scratch run: listItem on line `> - [ ] Q` produced no step). The focus view then shows a later checkbox as the current step. Writes stay safe: `withCheckbox` and the exact line check never touch such a line.
**Suggested fix:** Either allow an optional `>`-prefix (`^(\s*(?:>\s*)*)`) in both `CHECKBOX_LINE` and `withCheckbox`, or record in `decisions.md` that steps inside quotes and callouts do not count. A product choice, so ask the user. No current requirement lost.
**Resolution:** Fixed on `fix/checkboxen-in-zitaten-und-lockfile-version`: one shared line pattern (`LINE_START`) allows any `>` quote/callout markers before the list marker, used by both `CHECKBOX_LINE` and `withCheckbox`; decision recorded in `blueprint/context/decisions.md`. Closed 2026-12-19 by /audit independent (scope: current; lenses: quality, security, performance, tests) on ce1c138: `> - [ ] Q`, `> > 1. [x] R`, `>- [ ] S`, `  > * [X] T` and `>> + [ ] U` are read as steps with correct text and status; `> [!note]`, `> [!todo]- Titel`, `> > [!tip]`, `> text [ ] x` and `> -[ ] no` are neither read nor altered by `withCheckbox`; only the first bracket after the list marker changes (`- [ ] A [ ] b` -> `- [x] A [ ] b`); `replaceLine` on a CRLF note changed exactly the one quoted line and undo restored identical bytes; the `>` group cannot backtrack catastrophically (50k-character inputs ran in about 1 ms). Re-examined 2026-12-19 by /audit independent (scope: current; lenses: quality, security, performance, tests) on 40b7e19: `src/goals.ts` is unchanged since ce1c138, and the same quote, nested-quote, callout-header, first-bracket-only and CRLF write/undo cases pass again. Still closed.

### checkboxen-in-zitaten-und-lockfile-version/F-07 [P3] closed - package-lock.json root package still says version 0.1.0

**File:** package-lock.json:9
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** The bump to 0.2.2 changed the top-level `version` (line 3) but not `packages[""].version`, so the lockfile disagrees with itself and with package.json, manifest.json and versions.json. No runtime effect; the next `npm install` rewrites it and leaves an unrelated diff.
**Suggested fix:** Set `packages[""].version` to `0.2.2` (or bump with `npm version`, which updates both). No current requirement lost.
**Resolution:** Fixed: `packages[""].version` in package-lock.json set to 0.2.2. Closed 2026-12-19 by /audit independent on ce1c138: package.json, both package-lock.json version fields and manifest.json read 0.2.2, and versions.json lists 0.2.2. Re-examined 2026-12-19 by /audit independent on 40b7e19 after the 0.2.3 test bump (8a483a8): package.json, both package-lock.json version fields (lines 3 and 9) and manifest.json read 0.2.3, and versions.json lists 0.2.3 -> 1.7.2. Still closed.

## Independent review

**Status:** passed
**Target commit:** 40b7e19372414a68c393144b30b9aab124ac1a3d
**Base commit:** 14d9c0da8faec6aec5c8f1b92c544397503fc80a
**Base ref:** main
**Spec hash:** 5b8433cc6fda266d71f972908cf402342a97ecd052d875d191d85d2fc67ad3e6
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** claude-opus-5-5
**Requested execution:** automatic
**Requested at:** 2026-12-19T23:36:21Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-19T23:38:00Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

### Handoff

Review the active spec and the complete `14d9c0da8faec6aec5c8f1b92c544397503fc80a..40b7e19372414a68c393144b30b9aab124ac1a3d` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

### Commands

- `npm run build`: pass
- `npm run lint`: pass (0 errors, 11 warnings, all pre-existing sentence-case warnings outside the delta; `src/goals.ts` lints clean)
- `test`: unavailable (no test command configured)

### Evidence

- Freshness verified: HEAD = target, `git merge-base main HEAD` = base, spec sha256 matches, only `blueprint/context/review.md` differed from the target.
- Delta reviewed: `src/goals.ts`, `manifest.json`, `package.json`, `package-lock.json`, `versions.json`, `blueprint/context/current-feature.md`, `blueprint/context/decisions.md`, `blueprint/context/findings.md`; callers in `src/views/focus-view.ts` (`complete`, `revert`, `writeLine` via `app.vault.process` + `replaceLine`) and `src/goal-source.ts`.
- Scratch script against the esbuild-compiled `src/goals.ts`: `> - [ ] Q`, `> > 1. [x] R`, `>- [ ] S`, `  > * [X] T`, `>> + [ ] U` read as steps with correct text and status; callout headers `> [!note] Titel`, `> [!todo]- x`, `> > [!tip]`, `>[!note]` plus `> text [ ] x`, `> -[ ] no`, `> [ ]` are neither read nor altered by `withCheckbox`; only the first bracket after the list marker changes; `replaceLine` on a CRLF note changes exactly the one quoted line, undo restores identical bytes, a stale expected line returns null.
- `LINE_START` has no ambiguous adjacent quantifiers; 50k-character adversarial inputs completed in about 2 ms.
- Versions: package.json, package-lock.json lines 3 and 9, manifest.json all 0.2.3; versions.json maps 0.2.3 to 1.7.2.

### Findings

- None new. F-06 and F-07 re-examined and remain closed.

### Remaining risk

- No test command is configured, so the logic evidence is a scratch script, not a committed test.
- Whether Obsidian's metadata cache lists checkboxes inside callouts as list items with `task` set is only confirmed by the in-vault test named in the spec.
- Check was not required and was not run; no browser or in-vault runtime evidence was inspected.

## Try it now

Run or do:

Anchor in BRAT auf 0.2.3 oder neuer aktualisieren. In `Ziele/Website.md` direkt unter `## Inhalte erstellen` die Zeilen `> [!note] Test` und `> - [ ] Schritt im Callout` einfügen, Anchor über die Zielscheibe öffnen, „Website“ wählen und auf „Erledigt“ tippen.

Expected:

Groß steht „Schritt im Callout“. Nach „Erledigt“ lautet die Zeile in der Notiz `> - [x] Schritt im Callout`, die Kopfzeile `> [!note] Test` bleibt unverändert, und die Ansicht zeigt die nächste Aufgabe.

This proves: Checkboxen in Zitaten und Callouts zählen als Schritte und werden in genau ihrer Zeile abgehakt.
