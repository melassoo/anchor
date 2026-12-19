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
- `packages[""].version` in `package-lock.json` auf `0.2.2`.

## Build steps

- [x] **Step 1 - Zitate und Callouts** - Muster in `src/goals.ts` anpassen. *Done when:* Build und Lint grün; Skript zeigt: `> - [ ] Q` und `> > 1. [x] R` werden als Schritte mit richtigem Text und Status gelesen; `withCheckbox('> - [ ] Q', true)` ergibt `> - [x] Q`; Abhaken und Rückgängig in einer Callout-Zeile ändern genau diese Zeile; alle bisherigen Prüfungen bleiben grün.
- [x] **Step 2 - Lockfile** - Version im Lockfile angleichen. *Done when:* `package.json`, `package-lock.json` (beide Stellen), `manifest.json` stehen auf `0.2.2`; `npm run build` grün.

## Verify

- Logik-Skript im Scratchpad (wie bei Feature 2) plus neue Fälle für Zitate und Callouts; Schein-DOM-Prüfung der Fokusansicht weiterhin grün.
- Im Vault: In eine Ziel-Notiz einen Callout mit `> - [ ] Schritt im Callout` vor die anderen Checkboxen setzen; die Fokusansicht zeigt ihn als aktuelle Aufgabe, und „Erledigt“ hakt genau diese Zeile ab.

Beim Bauen: Kein Browser verfügbar (wie bei Feature 2). Nachweis: Logik-Skript mit den neuen Fällen (Zitat, verschachteltes Zitat, Callout-Kopfzeile, Abhaken und Rückgängig in einer Callout-Zeile mit CRLF) und alle bisherigen Fälle grün, Schein-DOM-Prüfung der Ansicht grün, Build grün, Lint 0 Fehler. Ob Obsidians Cache Checkboxen in Callouts als Listeneinträge führt, zeigt erst der Test im Vault.
