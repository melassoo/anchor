# Feature: Ziel-Seite

**From build-plan:** feature 3
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/ziel-seite`

## Goal

Eine helle, ruhige Seite je Ziel: oben der Sinn (Kurzname, Ziel, Warum, Geschafft
wenn, Gehört zu), daneben der Weg (Gerade dran mit "Jetzt arbeiten", Schon
geschafft, Was danach kommt). "Jetzt arbeiten" öffnet die Fokusansicht für dieses
Ziel im selben Tab.

## Design reference

Artboards "Ziel-Seite · PC" (`project/GoalPage.dc.html`, 1280 x 800) und
"Ziel-Seite · Handy" (`project/GoalPagePhone.dc.html`, 390 x 844) in der
[Design-Arbeitsfläche](https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj).
Daraus übernommen: Grund `#F6F4EF`, Innenabstand PC 40/56 px, Handy 24 px seitlich und oben (Bauanleitung: "Handy 24 px"; das Design hat seitlich 20 px), unten 28 px;
Link "‹ Übersicht" 14 px/600 in Zielfarbe; Label 12 px/600, Großbuchstaben,
Sperrung 0,8 px, `#5E6369`; Kurzname Space Grotesk 600, PC 64 px (Sperrung -1,5 px),
Handy 44 px (-1 px), Zeilenhöhe 1; Ziel-Satz PC 22 px, Handy 16 px, `#3A3F45`,
max. 620 px; Warum-Karte helle Zielfarbe, Radius 22 px, Innen 22/24 px, Label in
Zielfarbe, Text PC 19 px, Handy 15 px; kleine Karten weiß, Rand `#E6E2DA`,
Radius 18 px, zwei gleich breite Spalten mit 16 px Abstand; Spalten-Abstand 56 px,
rechte Spalte 460 px; Karte "Gerade dran" weiß, Radius 22 px, Schatten
`0 1px 2px rgba(0,0,0,.04), 0 6px 20px rgba(31,35,40,.06)`, Schritt Space Grotesk
600 PC 26 px, Handy 21 px, Pfad 14 px leise; Knopf "Jetzt arbeiten →" in
Zielfarbe, weiß, ganz rund, PC 52 px, Handy 48 px hoch; Aufklapp-Knöpfe weiß,
Rand `#E6E2DA`, Radius 14 px, mind. 44 px, 15 px/600, Pfeil dreht sich ohne
Übergang; erledigte Schritte mit Häkchen in Zielfarbe, `#3A3F45`; künftige mit
leerem Kreis (8 px, Rand `#9AA0A6`), `#5E6369`; Handy "Mehr zum Ziel" mit
"Geschafft, wenn: …" und "Gehört zu: …" als fette Vorsilbe.

## Requirements

Aus `docs/bauanleitung.md`, wörtlich:

- "**Ziel-Seite** mit „Jetzt arbeiten“."
- "**Ziel-Seite**: Sinn und Weg eines Ziels. Der Knopf „Jetzt arbeiten“ öffnet die Fokusansicht für dieses Ziel."
- "Die Ziel-Seite zeigt Sinn und Weg eines Ziels, hell und ruhig. Vorlage: Artboards „Ziel-Seite · PC“ und „Ziel-Seite · Handy“."
- "1. Link „‹ Übersicht“ zurück zur Übersicht."
- "2. Kleines Label „Ziel“, darunter groß der `kurzname`, darunter der Satz aus `ziel`."
- "3. Karte „Warum mir das wichtig ist“ mit `warum`, in der hellen Zielfarbe hinterlegt. Das ist der wichtigste Block."
- "4. Zwei kleine Karten: „Geschafft, wenn“ (`geschafft_wenn`) und „Gehört zu“ (`gehoert_zu`, als Link auf die Notiz)."
- "5. Karte „Gerade dran“: der aktuelle Schritt groß, darunter klein sein Pfad ohne den Kurznamen (Inhalte erstellen › Startseite fertig), darunter der Knopf **„Jetzt arbeiten →“**. Er öffnet die Fokusansicht für dieses Ziel."
- "6. Aufklappbar **„Schon geschafft“**: die erledigten Schritte mit Häkchen."
- "7. Aufklappbar **„Was danach kommt“**: die nächsten offenen Schritte, höchstens 3, mit leerem Kreis. Standard: zu."
- "PC: zwei Spalten. Links Punkt 2–4 (Sinn), rechts Punkt 5–7 (Weg), rechte Spalte 460 px breit. „Schon geschafft“ ist beim Öffnen aufgeklappt."
- "Handy: eine Spalte in obiger Reihenfolge. „Geschafft, wenn“ und „Gehört zu“ wandern in einen dritten aufklappbaren Bereich „Mehr zum Ziel“. Alle drei Bereiche sind beim Öffnen zu."
- "Fehlt ein Feld, entfällt sein Block ohne Lücke. Ein Klick auf den Kurznamen öffnet die Notiz selbst."
- "Aufrufbar über ein Symbol in der linken Leiste (Zielscheibe), einen Befehl „Anchor öffnen“ und den Knopf „Jetzt arbeiten“ der Ziel-Seite."
- "**Navigation**: Übersicht → (Kachel) → Ziel-Seite → (Jetzt arbeiten) → Fokusansicht. Jede Ansicht ist ein eigener Tab; sie lösen sich gegenseitig ab, statt immer neue Tabs zu öffnen."
- "**Änderungen von außen**: Wird die Notiz im Editor oder durch Sync geändert, aktualisiert sich jede offene Ansicht von selbst."
- "Einstellungen: Ziele-Ordner (Standard `Ziele`), „Schon geschafft“ am PC offen ja/nein."
- "Grund Ziel-Seite und Übersicht `#F6F4EF`" / "Text dunkel / leise `#1F2328` / `#5E6369`" / "Kurzname Ziel-Seite PC 64 px, Handy 44 px" / "Ecken Karten 18–22 px, Knöpfe ganz rund" / "Knöpfe mindestens 44 px hoch" / "Innenabstand Handy 24 px, PC 40–56 px"
- Helle Zielfarben: teal `#E3EEEC`, braun `#F5E6DA`, blau `#E4E8F5`.
- "keine Fälligkeiten, Prioritäten, roten Warnungen oder „überfällig“" / "keine Liste aller offenen Schritte; künftige Schritte nur auf Tipp und höchstens 3" / "keine Animationen, die nicht nötig sind; Systemeinstellung „Bewegung reduzieren“ wird beachtet"
- "Bedienbar mit Tastatur: echte `<button>`-Elemente, sichtbarer Fokusrahmen, `aria-label` an Knöpfen ohne Text."
- "Auf dem Handy passt alles ohne Scrollen auf einen Bildschirm."

## In scope

- Frontmatter `ziel`, `warum`, `geschafft_wenn`, `gehoert_zu` lesen (falsch typisiert = fehlt)
- Reine Helfer: erledigte Schritte, nächste offene Schritte nach dem aktuellen (höchstens 3), Farbe eines Ziels, `gehoert_zu` in Link-Ziel und Anzeigetext zerlegen
- `GoalView` (`anchor-ziel`) nach Design, PC zweispaltig, schmal einspaltig mit "Mehr zum Ziel"
- Aufklapp-Zustand: beim Öffnen PC "Schon geschafft" nach Einstellung, sonst alles zu; bleibt beim Neuzeichnen erhalten
- "Jetzt arbeiten" merkt das Ziel als `letztesZiel` und zeigt die Fokusansicht im selben Tab
- Befehl "Ziel-Seite öffnen" (für das zuletzt gewählte aktive Ziel), damit die Seite vor Feature 4 erreichbar ist
- Neu zeichnen bei Änderungen an Ziel-Notizen; das Ziel bleibt beim Neustart von Obsidian erhalten (View-State)
- Sonderfälle: alle erledigt, keine Schritte, Notiz gelöscht oder umbenannt

## Out of scope

- Übersicht und der Link "‹ Übersicht" (Feature 4; der Link kommt dort mit dem Ziel, auf das er zeigt)
- Weg von der Fokusansicht zur Ziel-Seite oder Übersicht (offene Frage im Projektplan, vor Feature 4)
- Bearbeiten von Feldern oder Schritten auf der Ziel-Seite, Abhaken auf der Ziel-Seite

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in
`blueprint/config.json`: `feature` produces one review packet after all steps,
while `every` pauses for review after each step. Offer checkpoint commits only
when `workflow.checkpointCommits` is enabled. `/complete` makes the final feature
commit. Never accept a review packet you have not read; split any diff that is
too large to review.

## Build steps

- [x] **Step 1 - Felder und Helfer** - `Goal` bekommt `ziel`, `warum`, `geschafftWenn`, `gehoertZu` (Text oder `null`); in `src/goals.ts` die reinen Funktionen `doneSteps(goal)`, `upcomingSteps(goal, max)`, `goalColor(goal, activeGoals)` und `parseNoteLink(value)`. *Done when:* Build und Lint grün; Skript im Scratchpad zeigt für "Website": `warum` gelesen, "Schon geschafft" = ["Die Überschrift steht"], "Was danach kommt" = ["Der Call-to-Action ist festgelegt", "Ein Foto ist ausgewählt"], Farbe teal; `"[[KI-Workshop]]"` -> Ziel `KI-Workshop`, Text `KI-Workshop`; `"[[A|B]]"` -> Ziel `A`, Text `B`; Zahl, leerer Text oder Liste -> `null`; höchstens 3 künftige Schritte.
- [x] **Step 2 - Ziel-Seite zeichnen** - `src/views/goal-view.ts` mit Kopf (Label, Kurzname als Knopf, der die Notiz öffnet, Ziel-Satz), Warum-Karte, kleinen Karten, "Gerade dran" mit "Jetzt arbeiten →", "Schon geschafft", "Was danach kommt", schmal "Mehr zum Ziel"; Styles nach Design; Sonderfälle. Registrierung und Befehl "Ziel-Seite öffnen" in `main.ts`; `openView` nimmt einen View-State mit. *Done when:* Build und Lint grün; in der Schein-DOM-Ausführung erscheinen für "Website" alle Blöcke mit den Texten aus der Notiz, fehlende Felder erzeugen kein leeres Element, breit stehen Sinn und Weg in zwei Spalten mit "Schon geschafft" offen (Einstellung an) bzw. zu (aus), schmal sind alle drei Bereiche zu und "Mehr zum Ziel" enthält "Geschafft, wenn: " und "Gehört zu: "; Aufklappen und Zuklappen ändern `aria-expanded`; alle erledigt zeigt "„Website“ ist erledigt." ohne "Jetzt arbeiten"; keine Schrittzahl.
- [x] **Step 3 - Wege und Aktualisierung** - "Jetzt arbeiten" setzt `letztesZiel`, speichert und ersetzt die Ziel-Seite im selben Tab durch die Fokusansicht; Klick auf den Kurznamen und auf "Gehört zu" öffnen die Notiz in einem neuen Tab; `refreshViews` zeichnet auch Ziel-Seiten neu; Aufklapp-Zustand und Tastaturfokus bleiben beim Neuzeichnen; View-State `{ file }` übersteht einen Neustart. *Done when:* Build und Lint grün; in der Schein-DOM-Ausführung führt "Jetzt arbeiten" zu `setViewState({ type: 'anchor-fokus' })` auf demselben Blatt und `letztesZiel` = `Ziele/Website.md`; Änderung der Notiz (neuer erledigter Schritt) erscheint nach `refresh()` mit offenen Bereichen offen; gelöschte Notiz zeigt "Dieses Ziel wurde nicht gefunden." statt eines Fehlers.

## Files / areas

- `src/goals.ts` - neue Felder und reine Helfer
- `src/views/goal-view.ts` - die Ziel-Seite (neu)
- `src/views/view-dom.ts` - gemeinsames Messen der Handy-Leiste und Fokus-Helfer, aus `focus-view.ts` herausgezogen (neu)
- `src/views/focus-view.ts` - nutzt den gemeinsamen Helfer
- `src/main.ts` - Ansicht registrieren, Befehl, `openView` mit State, Neuzeichnen
- `styles.css` - Look der Ziel-Seite

## Data / contracts

- `Goal` neu: `ziel`, `warum`, `geschafftWenn`, `gehoertZu`: getrimmter Text oder `null`, wenn fehlend, leer oder kein Text.
- `parseNoteLink("[[Ziel|Text]]")` -> `{ target: 'Ziel', text: 'Text' }`; ohne `|` ist `text` = `target`; ein Text ohne `[[ ]]` gilt als Notizname (Obsidian schreibt Frontmatter-Links manchmal ohne Klammern); `#Abschnitt` bleibt im Ziel und fällt aus dem Text. Geöffnet wird mit `openLinkText(target, goal.file, 'tab')`; findet Obsidian die Notiz nicht, legt es sie wie bei jedem Link an (Obsidian-Standard).
- View-State der Ziel-Seite: `{ file: string }` (Vault-Pfad). Fehlt er oder ist er falsch typisiert, gilt das zuletzt gewählte aktive Ziel, sonst das erste aktive. Gibt es die Notiz nicht mehr: "Dieses Ziel wurde nicht gefunden."
- Farbe: ein aktives Ziel nimmt die Farbe aus `selectActiveGoals` (gleich wie in der Fokusansicht), ein nicht aktives `farbe` oder teal.
- Keine Schreibzugriffe auf Notizen. `data.json` ändert nur `letztesZiel` (bei "Jetzt arbeiten").

## Testing

- Kein Test-Runner konfiguriert, Tests sind kein Gate. Logik mit einem Skript im Scratchpad prüfen (esbuild bündelt `src/goals.ts`).
- Kein Playwright und kein Chromium auf dieser Maschine (geprüft: `require('playwright')` schlägt fehl, `/opt/pw-browsers` fehlt). Wie bei Feature 2: Ansicht mit Obsidian-Attrappe und kleinem Schein-DOM in Node ausführen. Layout, Schriftgrößen und Container-Query sind damit nicht gesehen; das deckt der Test im Vault ab.
- Echter Test durch den Nutzer im Vault auf PC und Handy.

## Notes for the AI

- Nie `innerHTML` mit Notizinhalt; nur `createEl`/`createDiv`/`setText`.
- Der Pfeil dreht sich ohne Übergang; keine Animationen.
- Annahme ohne Vorgabe: Bis Feature 4 erreicht man die Ziel-Seite über den neuen Befehl "Ziel-Seite öffnen" (zuletzt gewähltes aktives Ziel). Der Link "‹ Übersicht" kommt mit Feature 4, weil es die Übersicht vorher nicht gibt.
- Annahme ohne Vorgabe: PC oder Handy entscheidet die Breite der Ansicht (Grenze 600 px wie in der Fokusansicht), gemessen beim Zeichnen. Die Anfangszustände der Bereiche gelten beim Öffnen; wechselt die Breite über die Grenze, wechselt die Anordnung, die Bereiche behalten ihren Zustand.
- Annahme ohne Vorgabe: Sind alle Schritte erledigt, steht in "Gerade dran" "„Kurzname“ ist erledigt." ohne "Jetzt arbeiten"; ohne Schritte steht "Noch keine Schritte" mit "Notiz öffnen" (wie in der Fokusansicht). Leere Bereiche ("Schon geschafft" ohne erledigte, "Was danach kommt" ohne weitere) entfallen.
- Annahme ohne Vorgabe: Ist das Ziel nicht (mehr) aktiv, entfällt "Jetzt arbeiten", weil die Fokusansicht nur aktive Ziele zeigt.
- Annahme: Kurzname und "Gehört zu" öffnen die Notiz in einem neuen Tab, damit Anchor offen bleibt (wie "Notiz öffnen" in der Fokusansicht).
- Tab-Titel der Ziel-Seite: der Kurzname.
- Beim Bauen geprüft (Schein-DOM, 39 Prüfungen grün): beide Anordnungen, Anfangszustände der Bereiche je nach Breite und Einstellung, Auf- und Zuklappen, fehlende Felder ohne leere Blöcke, alle erledigt, keine Schritte, gelöschte Notiz, nicht aktives Ziel, keine aktiven Ziele, "Jetzt arbeiten" im selben Blatt, Links in neuen Tab, Neuzeichnen mit erhaltenem Zustand und Fokus, Wechsel der Breite. Nicht gesehen: echtes Layout, Schriften und Abstände (kein Browser).
- Erster Test im Vault (0.3.2): Ziel-Seite blieb schwarz. Ursache: das Feld `open` überschrieb die interne Methode `View.open`, mit der Obsidian eine Ansicht startet. Felder umbenannt (`openSections`, `hasLoaded`, `goalFile`); die Attrappe ruft jetzt wie Obsidian `open()` auf. Test-Version 0.3.3.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":13034,"specSha256":"dbc2a63583ac90bdad0400d92068ecfcf95d2b349e8208ed0cbd02c4a9a81d06","branch":"refs/heads/feature/ziel-seite","head":"49356a99f53707a11254e1b24d58dfb92f150a83","baseRef":"refs/heads/main","baseCommit":"8e6ceb7a87e08cd70d4b32fa4bab7a6c06d8c226","sourceTree":"95056615290b1991f9f35e7a37fb5e3c764e28e5","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Anchor in BRAT auf 0.3.3 aktualisieren, in der Befehlspalette „Anchor: Ziel-Seite öffnen“ wählen und auf „Jetzt arbeiten →“ tippen.

Expected:

Die Ziel-Seite des zuletzt gewählten aktiven Ziels erscheint hell (`#F6F4EF`) mit Kurzname, Ziel-Satz, Warum-Karte in heller Zielfarbe und „Gerade dran“ mit dem aktuellen Schritt und seinem Pfad. Am PC stehen Sinn und Weg in zwei Spalten und „Schon geschafft“ ist offen; am Handy ist alles eine Spalte und „Schon geschafft“, „Was danach kommt“ und „Mehr zum Ziel“ sind zu. „Jetzt arbeiten →“ ersetzt die Seite im selben Tab durch die Fokusansicht dieses Ziels.

This proves: Ziel-Seite, ihre Anordnung auf PC und Handy und der Weg zur Fokusansicht funktionieren.
