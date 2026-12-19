# Feature: Fokusansicht

**From build-plan:** feature 2
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/fokusansicht`

## Goal

Die Fokusansicht wird der echte Arbeitsplatz: eine Aufgabe groß auf der Farbe
ihres Ziels, Umschalten zwischen den aktiven Zielen, "Worum geht's?" auf Tipp,
Erledigt mit 5 Sekunden Rückgängig. Sie ersetzt den Platzhalter aus Feature 1.

## Design reference

Artboards "Ziele zum Umschalten · PC" (`project/Goals.dc.html`, 1280 x 800) und
"Ziele zum Umschalten · Handy" (`project/GoalsPhone.dc.html`, 390 x 844) in der
[Design-Arbeitsfläche](https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj).
Daraus übernommen: Ziel-Knöpfe 44 px hoch, ganz rund, gewählt weiß mit Text in
Zielfarbe, sonst `rgba(255,255,255,0.16)`; "Worum geht's?" mit Zielscheiben-Symbol
und Pfeil, Kästchen `rgba(0,0,0,0.18)` mit Radius 16 px; Aufgabe Space Grotesk 600,
PC 80 px, Handy 42-46 px, Zeilenhöhe 1,1; Erledigt weiß mit Häkchen, PC 64 px hoch
unter der Aufgabe, Handy 60 px volle Breite unten; Innenabstand PC 40/56 px,
Handy 28/24 px. Der Demo-Knopf "Von vorn (Demo)" gehört nicht ins Plugin.

## Requirements

Aus `docs/bauanleitung.md`, wörtlich:

- "**Fokusansicht** komplett: Umschalten, Aufgabe, „Worum geht’s?“, Erledigt mit Rückgängig, Zielfarben."
- "**Ziel-Knöpfe oben**: die aktiven Ziele (höchstens 3) als runde Knöpfe mit ihrem Kurznamen. Das gewählte ist weiß mit Text in Zielfarbe, die anderen halbtransparent. Ein Tipp schaltet um."
- "**Hintergrund** der ganzen Ansicht = Farbe des gewählten Ziels."
- "**Die Aufgabe**: der aktuelle Schritt, sehr groß, linksbündig, vertikal zentriert. Nichts darüber, keine Zahl."
- "**„Worum geht’s?“**: kleiner Knopf (Handy unten über Erledigt, PC oben rechts). Ein Tipp klappt ein Kästchen auf mit dem Pfad (Website › Inhalte erstellen › Startseite fertig) und der Zeile „Danach: …“. Ein zweiter Tipp schließt es."
- "**Erledigt**: großer weißer Knopf mit Häkchen. Handy: volle Breite unten. PC: unter der Aufgabe."
- "Sind alle Schritte eines Ziels erledigt: Text „‚Kurzname‘ ist erledigt.“ statt der Aufgabe, kein Erledigt-Knopf."
- "Auf dem Handy füllt sie den ganzen Bildschirm."
- "**Aktueller Schritt** = die erste offene Checkbox `- [ ]` in der Notiz, von oben gelesen."
- "**Erledigt** ersetzt in genau dieser Zeile `[ ]` durch `[x]`, direkt in der Datei. Danach zeigt die Ansicht sofort den nächsten offenen Schritt. Kein Dialog, keine Bestätigung."
- "**Rückgängig**: Nach Erledigt erscheint für 5 Sekunden unten ein kleiner Hinweis „Erledigt · Rückgängig“. Ein Tipp setzt `[x]` zurück auf `[ ]`."
- "**Änderungen von außen**: Wird die Notiz im Editor oder durch Sync geändert, aktualisiert sich jede offene Ansicht von selbst."
- "**Gemerkt wird**: das zuletzt gewählte Ziel in der Fokusansicht. Beim nächsten Öffnen steht es wieder da."
- "**Ziel ohne Schritte**: Fokusansicht zeigt „Noch keine Schritte“ und einen Link, der die Notiz öffnet."
- "Ein Schritt ist eine Checkbox-Zeile `- [ ]` bzw. `- [x]` irgendwo im Text der Notiz."
- "Die **Überschriften über einem Schritt bilden seinen Pfad**: Notiz-Kurzname › `##` › `###` … Beispiel: Website › Inhalte erstellen › Startseite fertig."
- "Die Reihenfolge der Schritte ist die Reihenfolge im Text."
- "Schritte werden als Ergebnis formuliert („Die Überschrift steht“). Das Plugin zeigt den Text unverändert."
- "Unterpunkte unter einer Checkbox (eingerückte Zeilen) gehören zum Schritt und werden in der Fokusansicht nicht gezeigt."
- "`kurzname` [...] Fehlt es, gilt der Dateiname." / "`farbe` [...] `teal`, `braun` oder `blau` (siehe Design). Fehlt es, vergibt das Plugin der Reihe nach." / "`aktiv` [...] `true` = erscheint in Übersicht und Fokusansicht. Höchstens 3 aktive Ziele werden gezeigt." / "`reihenfolge` [...] Reihenfolge der aktiven Ziele, klein zuerst."
- Farben: teal `#2F6F6A`, braun `#9A5528`, blau `#4B5FA8`; "Text auf Zielfarbe `#FFFFFF`, leise: weiß mit 85–90 % Deckkraft"; "Überschriften und Aufgabe: Space Grotesk, 600"; "Fließtext und Knöpfe: Inter, 400 / 600"; "Aufgabe Fokus: PC 80–88 px, Handy 44–46 px, Zeilenhöhe 1,1"; "Knöpfe mindestens 44 px hoch; Erledigt 60–64 px"; "Innenabstand Handy 24 px, PC 40–56 px".
- "Die Schriften dürfen mit dem Plugin ausgeliefert werden (beide sind frei lizenziert), damit es offline gleich aussieht."
- "keine Schrittzahlen wie „Schritt 2 von 3“, keine Prozentzahlen in der Fokusansicht" / "kein „Jetzt dran“ über der Aufgabe in der Fokusansicht" / "kein Timer, keine Notizfelder in der Fokusansicht" / "keine Animationen, die nicht nötig sind; Systemeinstellung „Bewegung reduzieren“ wird beachtet" / "keine leere Ansicht ohne Halt: das Ziel bleibt in der Fokusansicht über die Knöpfe oben immer sichtbar"
- "Bedienbar mit Tastatur: echte `<button>`-Elemente, sichtbarer Fokusrahmen, `aria-label` an Knöpfen ohne Text."

## In scope

- Ziele lesen: Markdown-Dateien im Ziele-Ordner (auch Unterordner), Frontmatter über `metadataCache`, Schritte aus Text plus `listItems`/`headings`
- Aktive Ziele (`aktiv: true`) nach `reihenfolge`, dann Kurzname sortiert, höchstens 3
- Farbvergabe der Reihe nach für Ziele ohne gültige `farbe`
- Fokusansicht nach Design für PC und Handy (Umschalten per Containerbreite, nicht per Gerät)
- "Worum geht's?" mit Pfad und "Danach: ..."
- Erledigt und Rückgängig über `app.vault.process` mit Zeilenprüfung
- Neu zeichnen bei Änderungen an Notizen im Ziele-Ordner und an den Einstellungen
- Zuletzt gewähltes Ziel in `data.json`
- Sonderfälle: alle erledigt, keine Schritte, keine aktiven Ziele
- Space Grotesk und Inter eingebettet in `styles.css`, falls die Schriftdateien beschaffbar sind

## Out of scope

- Ziel-Seite und Übersicht (Features 3 und 4), auch ein Link zur Übersicht
- Befehl "Anchor öffnen" für ein bestimmtes Ziel (kommt mit "Jetzt arbeiten" in Feature 3)
- Bearbeiten von Schritttexten, Anlegen von Schritten

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in
`blueprint/config.json`: `feature` produces one review packet after all steps,
while `every` pauses for review after each step. Offer checkpoint commits only
when `workflow.checkpointCommits` is enabled. `/complete` makes the final feature
commit. Never accept a review packet you have not read; split any diff that is
too large to review.

## Build steps

- [x] **Step 1 - Ziele und Schritte lesen** - reines Modul `src/goals.ts` ohne `obsidian`-Laufzeitimport: Schritte aus Text, Pfad aus Überschriften, aktueller und nächster Schritt, Farbvergabe, Auswahl der aktiven Ziele; dazu `src/goal-source.ts`, das aus Vault und Cache die Ziele baut. *Done when:* Build und Lint grün; ein Skript im Scratchpad zeigt für die drei Beispiel-Ziele die richtigen aktuellen Schritte (Website: "Die Texte für die Startseite stehen", Pfad "Website › Inhalte erstellen › Startseite fertig"), eingerückte Unterpunkte und verschachtelte Checkboxen unter einem Schritt zählen nicht als Schritt, falsch typisiertes Frontmatter bricht nichts.
- [x] **Step 2 - Zeile abhaken und zurücksetzen** - reine Funktion `toggleStepLine(content, step, toDone)` in `src/goals.ts`, die genau eine Zeile ändert oder `null` liefert, wenn die Zeile nicht mehr der erwartete Schritt ist; Zeilenenden bleiben erhalten. *Done when:* Build und Lint grün; Skript zeigt: richtige Zeile `[ ]` -> `[x]` und zurück, andere Zeilen und `\r\n` unverändert, geänderte oder fehlende Zeile liefert `null`.
- [x] **Step 3 - Fokusansicht zeichnen** - `FocusView` mit Ziel-Knöpfen, Aufgabe, "Worum geht's?", Erledigt, Sonderfällen; Styles nach Design mit Container-Query für schmale Ansichten; zuletzt gewähltes Ziel merken; Neu zeichnen bei Änderungen, Fokus bleibt auf dem gleichen Knopf. *Done when:* Build und Lint grün; Screenshots mit einer Obsidian-Attrappe in Chromium bei 1280 x 800 und 390 x 844 entsprechen dem Design; Umschalten ändert Farbe und Aufgabe; "Worum geht's?" öffnet und schließt; Tab erreicht alle Knöpfe mit sichtbarem Rahmen; keine Schrittzahl, kein "Jetzt dran".
- [x] **Step 4 - Erledigt und Rückgängig** - Erledigt schreibt über `app.vault.process`, zeigt sofort den nächsten Schritt und 5 Sekunden "Erledigt · Rückgängig"; Rückgängig setzt zurück; geänderte Zeile meldet eine Notice. *Done when:* Build und Lint grün; in der Attrappe hakt Erledigt genau die richtige Zeile ab, der Hinweis verschwindet nach 5 Sekunden, Rückgängig stellt die Datei wieder her; das letzte Erledigt zeigt "„Website“ ist erledigt." ohne Erledigt-Knopf.
- [x] **Step 5 - Schriften** - Space Grotesk (600) und Inter (400, 600), lateinische Teilmenge als WOFF2, base64 in `styles.css` per `@font-face`, Lizenzhinweis (OFL) im Repo. *Done when:* Build und Lint grün; Screenshot zeigt beide Schriften ohne Netzwerk. Sind die Dateien nicht beschaffbar, bleibt es bei der Schriftliste mit Systemersatz, und das Packet sagt es.

## Files / areas

- `src/goals.ts` - reine Logik: Typen `Goal`, `Step`, Parser, Auswahl, Farben, Zeilenänderung
- `src/goal-source.ts` - Ziele aus Vault und `metadataCache` lesen
- `src/views/focus-view.ts` - die Ansicht
- `src/main.ts` - Ansicht mit Plugin verbinden, Änderungen melden
- `src/settings.ts` - `letztesZiel` in den gespeicherten Daten
- `styles.css` - Look der Fokusansicht, Schriften
- `fonts/OFL.txt` (oder ähnlich) - Lizenz der eingebetteten Schriften

## Data / contracts

- `data.json`: `{ zieleOrdner, schonGeschafftOffen, letztesZiel: string | null }`. `letztesZiel` ist der Vault-Pfad der Ziel-Notiz. Fehlt er, ist er falsch typisiert oder ist das Ziel nicht mehr aktiv, gilt das erste aktive Ziel. Der Pfad folgt beim Umbenennen der Notiz nicht; dann gilt einfach das erste Ziel.
- Schritt = Listeneintrag mit `task` im Cache, von dem kein Vorfahr (Elterneintrag, dessen Elterneintrag usw.) ein Task ist. Offen heißt `task === ' '`, jedes andere Zeichen gilt wie in Obsidian als erledigt.
- Pfad = Kurzname und die Überschriften über der Zeile (die zuletzt gesehene Überschrift je Ebene, tiefere Ebenen werden bei einer neuen höheren Überschrift verworfen); eine `#`-Überschrift zählt mit.
- "Danach": nächster offener Schritt; gibt es keinen, steht dort "Danach ist „<letzte Pfadstufe>“ fertig." (wie im Design).
- Erledigt ändert nur die Zeile `step.line`, und nur wenn sie noch exakt der beim Lesen gesehenen Zeile entspricht; sonst passiert nichts und eine Notice meldet es.

## Testing

- Kein Test-Runner konfiguriert, Tests sind kein Gate. Logik wird mit einem Skript im Scratchpad gegen die Beispiel-Ziele und Sonderfälle geprüft (esbuild bündelt `src/goals.ts`).
- UI: Attrappe des `obsidian`-Moduls im Scratchpad, Ansicht in Chromium (Playwright) rendern, Screenshots PC und Handy, Tastaturfokus, Erledigt/Rückgängig gegen eine Datei im Speicher.
- Beim Bauen festgestellt: Auf dieser Maschine gibt es kein Playwright-Paket, und das zwischengespeicherte Chromium startet nicht (`libglib-2.0.so.0` fehlt). Systempakete werden in diesem Lauf nicht installiert. Ersatz: dieselbe Ansicht mit einem kleinen Schein-DOM in Node ausgeführt (Umschalten, Farbe, "Worum geht's?", Erledigt und Rückgängig gegen die Datei, 5-Sekunden-Hinweis, geänderte Zeile, Sonderfälle, Fokus nach dem Neuzeichnen, keine Zahlen). Layout, Schriftgrößen, Container-Query und das Aussehen der Schriften sind ohne Browser nicht geprüft; das deckt der Test im Vault ab.
- Echter Test durch den Nutzer im Vault auf PC und Handy (Checkliste der Bauanleitung).

## Notes for the AI

- Nie `innerHTML` mit Notizinhalt; nur `createEl`/`createDiv`/`setText`.
- Timer für Rückgängig über `window.setTimeout`, beim Schließen der Ansicht aufräumen.
- Keine Übergänge oder Animationen; der Pfeil dreht ohne Übergang.
- Annahme ohne Vorgabe: keine aktiven Ziele zeigt auf neutralem Grund "Noch keine aktiven Ziele" und den Hinweis, in einer Notiz im Ziele-Ordner `aktiv: true` zu setzen. Begründung: "keine leere Ansicht ohne Halt".
- Annahme ohne Vorgabe: "Worum geht's?" erscheint nur, wenn es einen offenen Schritt gibt; bei "ist erledigt" und "Noch keine Schritte" entfällt es (weniger zeigen).
- Annahme ohne Vorgabe: der Link bei "Noch keine Schritte" öffnet die Notiz in einem neuen Tab, damit Anchor offen bleibt.
- Annahme: Schalter PC/Handy über die Breite der Ansicht (Container-Query, Grenze 600 px), damit auch ein schmaler Tab am PC passt.
- Nach dem Test am Handy: Obsidians schwebende Navigationsleiste verdeckte unten „Erledigt“. Die Ansicht misst jetzt, wie weit `.mobile-navbar` / `.mobile-toolbar` in sie hineinragt, und hält unten so viel Platz frei (`--anchor-bottom-inset`). Test-Version 0.2.1.
- Zweiter Handy-Test: „Worum geht’s?“ klebte an „Erledigt“. Ursache: `.anchor-focus button { margin: 0 }` war spezifischer als `.anchor-done` und löschte dessen Abstand (auch am PC). Regel auf `.anchor-focus .anchor-done` angehoben. Test-Version 0.2.2.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":13048,"specSha256":"cbb1b8b15820194e50f9ea1b51ee943796cdd7c16185dfffec34ea5db78cac1f","branch":"refs/heads/feature/fokusansicht","head":"c78d3a40d52db3b14de21ddcb3323857335004e1","baseRef":"refs/heads/main","baseCommit":"cc1b962e7904a9b0b94ae5f7a2136450a5f5010c","sourceTree":"8a05e0f34f3a77af1a22758223c5872372de376d","landing":"local-merge","absentOptional":[]} -->

## Findings

### 2/F-01 [P2] closed - Checkbox below a plain sub-bullet of a step counts as its own step

**File:** src/goals.ts:95
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** `readSteps` skips a checkbox only when its direct parent is a task. In `- [ ] A` / `  - Notiz` / `    - [ ] Unter`, "Unter" is an indented sub-point of step A but becomes a step (scratch run: steps `A, Unter, B`). After A is done the focus view shows "Unter" as the current step, against docs/bauanleitung.md:62 ("Unterpunkte unter einer Checkbox (eingerückte Zeilen) gehören zum Schritt und werden in der Fokusansicht nicht gezeigt"). The spec's data contract says "Elterneintrag kein Task", which is narrower than the quoted requirement. Writes are not affected: the line check still guards every write.
**Suggested fix:** Walk the parent chain (map line to item) and skip a task item when any ancestor is a task. Update the spec contract wording to "kein Vorfahr ist ein Task". No current requirement lost.
**Resolution:** Fixed in the repair checkpoint: `readSteps` walks the whole parent chain and skips a checkbox when any ancestor is a task; spec contract reworded to "kein Vorfahr ist ein Task"; scratch check covers `A / Notiz / Unter / B` -> steps A, B.
Closed 2026-12-19 by independent /audit (fresh subagent): src/goals.ts:90 walks the full parent chain with a cycle guard; scratch run of `A / Notiz / Unter / B / C` gives steps A, B, C without Unter. Spec data contract reads "kein Vorfahr". No new defect.

### 2/F-02 [P3] closed - Every vault change anywhere redraws the focus view

**File:** src/main.ts:47
**Found:** 2026-12-19 by /audit (scope: current; lens: performance)
**Why it matters:** `metadataCache` `resolved` fires after each modification in the vault, not only at startup, so editing any unrelated note re-reads all goal notes and rebuilds the focus view DOM about every autosave. Cost is small for a few goal notes (unverified, no profiling), but a redraw landing between pointer down and up on a button can swallow that tap.
**Suggested fix:** Handle `resolved` once (for example `this.app.workspace.onLayoutReady` or unsubscribe after the first `resolved`), and rely on `changed`/`delete`/`rename` filtered by folder afterwards. No current requirement lost.
**Resolution:** Fixed: the `resolved` handler unsubscribes itself after the first event; later updates come only from folder-filtered `changed`, `delete` and `rename`.
Closed 2026-12-19 by independent /audit (fresh subagent): src/main.ts:48-52 calls `offref` inside the first `resolved` handler; the ref stays registered for unload, where a second `offref` is harmless. No new defect.

### 2/F-03 [P3] closed - Fixed element id for the info box repeats across focus views

**File:** src/views/focus-view.ts:166
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** With two open focus views both info boxes use `id="anchor-info-box"`, so `aria-controls` on line 153 can point at the other view's box. Minor accessibility issue.
**Suggested fix:** Give each view a unique id (for example a counter per view instance) or drop `aria-controls` and keep `aria-expanded`. No current requirement lost.
**Resolution:** Fixed: each focus view gets its own id (`anchor-info-box-<n>`) for the box and `aria-controls`.
Closed 2026-12-19 by independent /audit (fresh subagent): src/views/focus-view.ts:36 assigns a per-instance id used at :157 and :170. No new defect.

### 2/F-04 [P3] closed - Rückgängig button is 36 px high, below the 44 px minimum

**File:** styles.css:271
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** docs/bauanleitung.md:148 and the spec require "Knöpfe mindestens 44 px hoch". `.anchor-undo-button` sets `min-height: 36px`; the 44 px toast around it is not clickable, so on the phone the tap target for a 5-second action is 36 px.
**Suggested fix:** Set `.anchor-undo-button` to `min-height: 44px` (border-radius 22px) and let the button define the toast height. No current requirement lost.
**Resolution:** Fixed: `.anchor-undo-button` now has `min-height: 44px` (radius 22px); the hint grows to 44 px with it.
Closed 2026-12-19 by independent /audit (fresh subagent): styles.css:270-273 gives `.anchor-undo-button` `min-height: 44px` and radius 22px inside the 44 px `.anchor-undo` hint; the phone container query keeps the same button. No new defect.

### 2/F-05 [P3] closed - Focus restore reads the main window's document, so it fails in a popout window

**File:** src/views/focus-view.ts:268
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** `focusedKey` uses the global `document.activeElement`. When the focus view is moved to an Obsidian popout window (desktop), the active element lives in the popout's document, `contentEl.contains` is false, and every redraw (Erledigt, "Worum geht's?", goal switch) drops keyboard focus. That weakens "Bedienbar mit Tastatur" and the Step 3 done-when "Fokus bleibt auf dem gleichen Knopf" in that case. The main window is unaffected.
**Suggested fix:** Use `this.contentEl.doc.activeElement` (or Obsidian's `activeDocument`). No current requirement lost.
**Resolution:** Fixed: `focusedKey` reads `this.contentEl.doc.activeElement` and checks it with `instanceOf(HTMLElement)`, so it also works in a popout window.
Closed 2026-12-19 by independent /audit (fresh subagent): src/views/focus-view.ts:268-269 reads the view's own document and uses Obsidian's cross-window `instanceOf`; `npm run build` typechecks it. No new defect.

## Independent review

**Status:** passed
**Target commit:** c78d3a40d52db3b14de21ddcb3323857335004e1
**Base commit:** cc1b962e7904a9b0b94ae5f7a2136450a5f5010c
**Base ref:** main
**Spec hash:** cbb1b8b15820194e50f9ea1b51ee943796cdd7c16185dfffec34ea5db78cac1f
**Prepared by:** claude
**Builder model:** claude-opus-5-5
**Requested reviewer:** claude
**Requested model:** claude-opus-5-5
**Requested execution:** automatic
**Requested at:** 2026-12-19T23:18:36Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** claude
**Reviewer model:** claude-opus-5-5
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-19T23:20:03Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

### Handoff

Review the active spec and the complete `cc1b962e7904a9b0b94ae5f7a2136450a5f5010c..c78d3a40d52db3b14de21ddcb3323857335004e1` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

### Commands

- `npm run build`: pass (tsc and esbuild production)
- `npm run lint`: pass (0 errors, 11 sentence-case warnings that misread German nouns)
- `npm test`: unavailable (no test command configured)

### Evidence

- Freshness: HEAD = target, `git merge-base main HEAD` = base, spec sha256 matches, only review.md and findings.md differ (ignored local docs are outside Git).
- Note writes: `writeLine` (src/views/focus-view.ts) runs `replaceLine` inside `app.vault.process`; it replaces only line `step.line`, only when it still equals the line read, keeps `\r\n`, and returns data unchanged with a Notice otherwise. Scratch run of `replaceLine`/`withCheckbox` confirmed one-line change, `\r\n` kept, mismatch and missing line give `null`.
- Undo writes the inverse with the same exact-line check; timer cleared on close and on a new Erledigt.
- `updateBottomInset` measures `.mobile-navbar`/`.mobile-toolbar` overlap in the view's own document and feeds `--anchor-bottom-inset` into the bottom padding and the desktop undo hint; zero on desktop.
- `.anchor-focus .anchor-done` (0,2,0) now beats `.anchor-focus button` (0,1,1), restoring its margin; the phone container rule uses the same selector so it still overrides. No other button class relies on a margin.
- Versions 0.2.2 agree in manifest.json, package.json, package-lock.json top level and versions.json (see F-07 for the lockfile root entry).
- No `innerHTML`; note text goes through `createEl`/`setText`. Frontmatter and data.json are type-checked before use.

### Findings

- F-06 [P3] open: checkboxes in blockquotes or callouts are not read as steps
- F-07 [P3] open: package-lock.json root package version still 0.1.0
- F-01 to F-05: already closed, unchanged

### Remaining risk

- No test command configured; logic was checked only by a reviewer scratch script.
- Check was not required and not run; layout, container query, fonts and the mobile navigation-bar inset were not seen in a real Obsidian or browser.
- `updateBottomInset` assumes the mobile bars sit at the bottom of the screen; a bar entirely above the view would produce an oversized inset (unverified, no such layout known).

## Try it now

Run or do:

Anchor in BRAT auf Version 0.2.2 aktualisieren, die Ansicht über die Zielscheibe öffnen und bei „Website“ auf „Erledigt“ tippen.

Expected:

Groß steht „Die Texte für die Startseite stehen“ auf Teal. Nach „Erledigt“ kommt sofort „Der Call-to-Action ist festgelegt“, unten erscheint 5 Sekunden lang „Erledigt · Rückgängig“, und in `Ziele/Website.md` ist genau diese eine Zeile `[x]`. „Rückgängig“ setzt sie zurück auf `[ ]`. Am Handy stehen „Worum geht’s?“ und „Erledigt“ mit Abstand über Obsidians Leiste.

This proves: Aufgabe, Umschalten, Erledigt, Rückgängig und das Schreiben in genau die richtige Zeile funktionieren auf PC und Handy.
