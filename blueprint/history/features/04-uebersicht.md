# Feature: Übersicht

**From build-plan:** feature 4
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/uebersicht`

## Goal

Eine helle, ruhige Übersicht: die aktiven Ziele (höchstens 3) als Kacheln mit
Farbpunkt, Kurzname und dünnem Fortschrittsbalken. Ein Klick auf eine Kachel
öffnet die Ziel-Seite im selben Tab. Am PC steht darunter eine große Fläche mit
dem aktuellen Schritt des zuletzt gewählten Ziels, die zur Fokusansicht führt.
Ziel-Seite und Fokusansicht bekommen den Weg zurück zur Übersicht.

## Design reference

Artboard "C · Große Ziele, ein nächster Schritt" (`project/Focus.dc.html`,
1280 x 800) in der
[Design-Arbeitsfläche](https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj).
Daraus übernommen: Grund `#F6F4EF`, Innenabstand 48/56 px, 28 px zwischen
Kachelreihe und Fläche; Label 13 px/600, Großbuchstaben, Sperrung 0,8 px,
`#5E6369`, 14 px über den Kacheln; Raster mit 3 gleich breiten Spalten, 20 px
Abstand; Kachel weiß, Radius 20 px, Innen 18/20 px, 10 px Abstand, Rand 2 px
(in Zielfarbe beim zuletzt gewählten Ziel, sonst unsichtbar); Farbpunkt 12 px;
Kurzname Space Grotesk 600, 19 px; Balken 6 px hoch, Radius 3 px, Spur helle
Zielfarbe, Füllung Zielfarbe; große Fläche in Zielfarbe, Radius 32 px, Innen
48/56 px, Schritt Space Grotesk 600, 56 px, Zeilenhöhe 1,1, Sperrung -1 px, max.
900 px, weiß.
Nicht übernommen (Bauanleitung verbietet es oder verlangt es nicht): "Jetzt dran ·
für …", Schrittkette, "Schritt x von y", "Danach: …", Erledigt-Knopf auf der
Fläche, abgedunkelte nicht gewählte Kacheln.
Handy: kein eigenes Design; Kacheln untereinander im Look der übrigen Ansichten,
Innenabstand 24 px wie Ziel-Seite.

## Requirements

Aus `docs/bauanleitung.md`, wörtlich:

- "**Übersicht** mit Klick zur Ziel-Seite."
- "**Übersicht**: die aktiven Ziele (höchstens 3) nebeneinander. Ein Klick auf ein Ziel öffnet seine Ziel-Seite."
- "Die Übersicht zeigt die aktiven Ziele auf einen Blick und führt per Klick zur Ziel-Seite. Vorlage: Artboard „C · Große Ziele, ein nächster Schritt“."
- "Kleines Label oben: „Deine großen Ziele“."
- "Darunter die aktiven Ziele als **Kacheln nebeneinander** (Raster mit 3 gleich breiten Spalten). Jede Kachel zeigt: Farbpunkt des Ziels, Kurzname, einen dünnen Fortschrittsbalken in der Zielfarbe."
- "Darunter eine große Fläche in der Farbe des zuletzt gewählten Ziels mit seinem aktuellen Schritt, groß. Kein „Jetzt dran“, keine Schrittzahl."
- "**Klick auf eine Kachel → Ziel-Seite dieses Ziels.** Klick auf die große Fläche → Fokusansicht dieses Ziels."
- "Die Kacheln stehen **untereinander**, jede volle Breite, mindestens 72 px hoch: Farbpunkt, Kurzname, Fortschrittsbalken."
- "Keine große Fläche darunter; das Handy bleibt ruhig."
- "Klick auf eine Kachel → Ziel-Seite."
- "Für diese Handy-Version gibt es noch kein eigenes Design; sie folgt dem Look der übrigen Ansichten."
- "1. Link „‹ Übersicht“ zurück zur Übersicht." (Ziel-Seite)
- "**Navigation**: Übersicht → (Kachel) → Ziel-Seite → (Jetzt arbeiten) → Fokusansicht. Jede Ansicht ist ein eigener Tab; sie lösen sich gegenseitig ab, statt immer neue Tabs zu öffnen."
- "**Änderungen von außen**: Wird die Notiz im Editor oder durch Sync geändert, aktualisiert sich jede offene Ansicht von selbst."
- "Jede Ansicht ist eine eigene `ItemView` (`registerView`), z. B. `anchor-uebersicht`, `anchor-ziel`, `anchor-fokus`."
- "Grund Ziel-Seite und Übersicht `#F6F4EF`" / "Text dunkel / leise `#1F2328` / `#5E6369`" / "Ecken Karten 18–22 px, Knöpfe ganz rund" / "Knöpfe mindestens 44 px hoch" / "Innenabstand Handy 24 px, PC 40–56 px"
- "keine Schrittzahlen wie „Schritt 2 von 3“, keine Prozentzahlen in der Fokusansicht" / "keine Animationen, die nicht nötig sind; Systemeinstellung „Bewegung reduzieren“ wird beachtet"
- "Bedienbar mit Tastatur: echte `<button>`-Elemente, sichtbarer Fokusrahmen, `aria-label` an Knöpfen ohne Text."
- "Auf dem Handy passt alles ohne Scrollen auf einen Bildschirm."
- Entscheidung [4] in `decisions.md`: kleiner, leiser Link „‹ Übersicht“ oben links in der Fokusansicht, dazu der Befehl „Übersicht öffnen“.
- Entscheidung [4] in `decisions.md`: zugeklappter Bereich „Weitere Ziele“ mit den übrigen Zielen und dem Hinweis „Oben stehen deine Ziele mit status: aktiv, höchstens drei.“; kein Aktiv-Schalter.

## Out of scope

- Erledigt oder Abhaken in der Übersicht (nur Anzeige und Navigation)
- Alltag-Bereich, Schnelleingabe (später)
- Änderungen am Symbol und am Befehl „Öffnen“ (öffnen weiter die Fokusansicht)
- Entfernen des Befehls „Ziel-Seite öffnen“ aus Feature 3 (bleibt, schadet nicht)

## Build steps

- [x] 1. Gemeinsame View-Typen in `src/views/view-types.ts`; Übersicht als `ItemView` `anchor-uebersicht` mit Label, Kacheln (Farbpunkt, Kurzname, Fortschrittsbalken), großer Fläche am PC, Handy-Anordnung, Sonderfällen; registrieren, Befehl „Übersicht öffnen“, Neuzeichnen bei Änderungen; Look in `styles.css`. Fortschrittsanteil als reine Funktion in `goals.ts`.
- [x] 2. Wege zurück: Link „‹ Übersicht“ auf der Ziel-Seite (auch bei „nicht gefunden“) und in der Fokusansicht oben links, beide im selben Tab.
- [x] 3. Prüfung mit Obsidian-Attrappe und Schein-DOM, Build, Lint, Test-Version vorbereiten (Versionsnummer 0.4.0, ohne Push).
- [x] 4. Zugeklappter Bereich „Weitere Ziele“ unter den Kacheln (Entscheidung [4] vom 2026-12-23): alle übrigen Ziele, Tipp öffnet die Ziel-Seite, leiser Hinweis, wer oben steht. Test-Version 0.4.1.

## Files

- `src/views/view-types.ts` - neu, die drei View-Typ-Namen
- `src/views/overview-view.ts` - neu, die Übersicht
- `src/goals.ts` - `progress(goal)`
- `src/main.ts` - registrieren, Befehl, Neuzeichnen
- `src/views/goal-view.ts` - Link „‹ Übersicht“
- `src/views/focus-view.ts` - Link „‹ Übersicht“
- `styles.css` - Look der Übersicht und der Links
- `manifest.json`, `package.json`, `package-lock.json`, `versions.json` - 0.4.0, dann 0.4.1

## Data / contracts

- `progress(goal)` -> Zahl 0..1 = erledigte / alle Schritte; ohne Schritte 0. Nur als Balkenbreite benutzt, nie als Zahl gezeigt (auch nicht für Screenreader; der Balken ist `aria-hidden`).
- Gezeigte Ziele und Farben aus `selectActiveGoals` (gleich wie in der Fokusansicht).
- Zuletzt gewähltes Ziel: `settings.letztesZiel`, falls unter den gezeigten, sonst das erste. Die Übersicht ändert es nicht; Klick auf die Fläche öffnet die Fokusansicht, die dasselbe Ziel zeigt.
- Kachel-Klick: `leaf.setViewState({ type: 'anchor-ziel', state: { file }, active: true })` im selben Blatt. Fläche: `{ type: 'anchor-fokus' }`. „‹ Übersicht“: `{ type: 'anchor-uebersicht' }`.
- `otherGoals(goals, shown)` -> alle Ziele, die nicht gezeigt sind, sortiert wie die aktiven (reihenfolge, dann Name).
- Keine Schreibzugriffe auf Notizen und keine neuen Plugin-Daten.

## Done when

- Befehl „Anchor: Übersicht öffnen“ zeigt die Übersicht im Anchor-Tab (kein zweiter Tab).
- Am PC: Label „Deine großen Ziele“, darunter bis zu 3 Kacheln in 3 gleich breiten Spalten, jede mit Farbpunkt, Kurzname und Balken, der so weit gefüllt ist wie erledigte Schritte; darunter die große Fläche in der Farbe des zuletzt gewählten Ziels mit seinem aktuellen Schritt. Keine Zahlen, kein „Jetzt dran“.
- Am Handy (Breite unter 600 px): Kacheln untereinander, volle Breite, mindestens 72 px hoch, keine Fläche.
- Klick auf eine Kachel öffnet die Ziel-Seite dieses Ziels im selben Tab; Klick auf die Fläche die Fokusansicht dieses Ziels.
- Sind alle Schritte erledigt, zeigt die Fläche „„Kurzname“ ist erledigt.“; ohne Schritte „Noch keine Schritte“. Ohne aktive Ziele: „Noch keine aktiven Ziele“ mit Hinweis.
- Ziel-Seite: oben Link „‹ Übersicht“ in Zielfarbe; Fokusansicht: oben links kleiner, leiser Link „‹ Übersicht“; beide öffnen die Übersicht im selben Tab.
- Änderung einer Ziel-Notiz im Editor zeichnet eine offene Übersicht neu.
- Alles mit Tastatur erreichbar, sichtbarer Fokusrahmen, alle Knöpfe mindestens 44 px hoch.
- Gibt es weitere Ziele, steht unten ein zugeklappter Knopf „Weitere Ziele“. Aufgeklappt zeigt er den Hinweis und alle Ziele, die oben fehlen (nicht aktiv oder über drei), in derselben Reihenfolge; ein Tipp öffnet die Ziel-Seite im selben Tab. Der Zustand bleibt beim Neuzeichnen.
- `npm run build` und `npm run lint` laufen ohne Fehler.

## Testing

- Kein Test-Runner konfiguriert, Tests sind kein Gate. Logik und Ansicht mit einem Skript im Scratchpad prüfen (Obsidian-Attrappe und Schein-DOM in Node, wie bei Feature 2 und 3).
- Kein Playwright und kein Chromium auf dieser Maschine (geprüft am 2026-12-23). Layout, Schriftgrößen und Abstände sind damit nicht gesehen; das deckt der Test im Vault ab.
- Echter Test durch den Nutzer im Vault auf PC und Handy.

## Notes for the AI

- Nie `innerHTML` mit Notizinhalt; nur `createEl`/`createDiv`/`setText`.
- Keine Felder namens `open`, `load` o. ä. in Views (Feature 3: `open` überschrieb `View.open`).
- PC oder Handy entscheidet die Breite der Ansicht (Grenze 600 px wie in den anderen Ansichten), gemessen beim Zeichnen und bei Größenänderung.
- Annahme ohne Vorgabe: Die Kachel des zuletzt gewählten Ziels trägt am PC einen Rand in Zielfarbe (wie im Design), damit sichtbar ist, zu welchem Ziel die große Fläche gehört. Andere Kacheln werden nicht abgedunkelt (Kontrast).
- Annahme ohne Vorgabe: Die Fläche ist ein Knopf; sein Name für Screenreader ist „Fokusansicht öffnen: <Schritt>“. Ein kleiner Pfeil unten rechts zeigt, dass sie klickbar ist.
- Annahme ohne Vorgabe: Tab-Titel „Übersicht“, Symbol `layout-grid`.
- Weg zurück: "‹ Übersicht" ist ein `<button>` mit Link-Aussehen (44 px Tippfläche, nach oben gezogen, damit er wenig Platz nimmt), gemeinsamer Helfer `renderOverviewLink` in `view-dom.ts`.
- Beim Bauen geprüft (Schein-DOM, 46 Prüfungen grün): Label, höchstens 3 Kacheln in Reihenfolge, nicht aktive weg, Farben, Balkenbreiten (25 %, 100 %, 0 %), keine Ziffern im Text, kein "Jetzt dran", Rand am zuletzt gewählten Ziel, große Fläche mit Schritt, "ist erledigt." und "Noch keine Schritte", Rückfall aufs erste Ziel, Kachel öffnet Ziel-Seite und Fläche Fokusansicht im selben Blatt, `letztesZiel` bleibt unverändert, Fokus bleibt nach Neuzeichnen, Neuzeichnen nach Änderung der Notiz, Handy ohne Fläche und Rand, zurück zur breiten Anordnung, keine aktiven Ziele, "‹ Übersicht" auf Ziel-Seite (PC, Handy, nicht gefunden) und Fokusansicht (mit und ohne Ziele). Nicht gesehen: echtes Layout, Schriften und Abstände (kein Browser).
- `npm run build` grün, `npm run lint` 0 Fehler, 14 Warnungen (deutsche Großschreibung und Einstellungssuche, wie vorher; keine neue Art).
- Versionsnummer 0.4.0 in `manifest.json`, `package.json`, `package-lock.json`, `versions.json`; noch kein Commit, Push oder Tag.
- Nachtrag "Weitere Ziele" (0.4.1): Schein-DOM jetzt 59 Prüfungen grün (zu, auf, aria-expanded/-controls, Liste Viertes und Ruht in Reihenfolge, Hinweis, keine Ziffern, Zustand bleibt beim Neuzeichnen, Tipp öffnet Ziel-Seite, Handy, ohne weitere Ziele kein Bereich). Build grün, Lint 0 Fehler. Aussehen nicht gesehen (kein Browser).


<!-- blueprint:completion {"schemaVersion":2,"specBytes":11319,"specSha256":"f9b92277db37a4a7546f08d13b0ae1dc872ae11e6f5470797772f355bbea07d1","branch":"refs/heads/feature/uebersicht","head":"ad5b0be59fef542668a2c61c8b80360b3a0ec7ea","baseRef":"refs/heads/main","baseCommit":"a3d68282b5ab533c8c481eb1e0ee5fc0b584b2e7","sourceTree":"9418c8fdeef142f74866e9bf83317d18451b1291","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Anchor in BRAT auf 0.4.1 aktualisieren, in der Befehlspalette „Anchor: Übersicht öffnen“ wählen und auf eine Kachel tippen.

Expected:

Die Ziel-Seite dieses Ziels erscheint im selben Tab; oben steht „‹ Übersicht“ und führt zurück. Unter den Kacheln klappt „Weitere Ziele“ die übrigen Ziele mit dem Hinweis zu status: aktiv auf.
