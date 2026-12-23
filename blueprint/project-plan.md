# Project Plan

**Requirements source:** docs/bauanleitung.md

**Earlier plans:** none

## 1. Problem

Ziele und Schritte stehen in Obsidian, aber Listen, Zahlen und zu viel
Information setzen unter Druck. Anchor liest Ziele aus normalen Notizen und zeigt
sie in drei ruhigen Ansichten. Im Mittelpunkt steht die eine Aufgabe, die jetzt
dran ist.

Leitsatz: Im Zweifel weniger zeigen, und den Rest auf Tipp.

## 2. Users

Version 1 ist nur für mich, auf PC und Handy. Die Texte sind deutsch.
Nicht nötig: Übersetzungen, Hilfe für den ersten Start, Veröffentlichung als
Community-Plugin.

## 3. Features

- **Grundgerüst**: Plugin lädt auf PC und Handy, Symbol in der linken Leiste,
  Einstellungen, drei Beispiel-Ziele
- **Fokusansicht** (Hauptansicht): eine Aufgabe groß auf der Zielfarbe, Umschalten
  zwischen Zielen, "Worum geht's?", Erledigt mit Rückgängig
- **Ziel-Seite**: Sinn und Weg eines Ziels, Knopf "Jetzt arbeiten"
- **Übersicht**: höchstens 3 aktive Ziele, Klick führt zur Ziel-Seite
- **Alle Ziele**: ruhige Liste aller Ziele; ein Schalter je Ziel setzt `status: aktiv`
  oder `status: pausiert`, höchstens 3 aktiv

Weg: Übersicht -> Ziel-Seite -> Fokusansicht. Die Ansichten lösen sich im Tab ab,
statt immer neue Tabs zu öffnen.

### Bewusst weglassen

- keine Schrittzahlen; keine Prozentzahlen und kein "Jetzt dran" in der
  Fokusansicht
- keine Liste aller offenen Schritte; künftige nur auf Tipp, höchstens 3
- keine Fälligkeiten, Prioritäten, roten Warnungen oder "überfällig"
- kein Timer und keine Notizfelder in der Fokusansicht
- keine unnötigen Animationen; "Bewegung reduzieren" wird beachtet

### Später, nicht jetzt

- Alltag-Bereich (Zuhause, Unterwegs, Am Schreibtisch, "Wartet auf seinen Tag")
- Schnelleingabe von außerhalb Obsidian

## 4. Data

Die Markdown-Notizen sind die einzige Quelle für Ziele und Schritte.

- **Ziel**: eine Notiz im Ordner `Ziele/` (änderbar). Frontmatter: `kurzname`,
  `ziel`, `warum`, `geschafft_wenn`, `gehoert_zu`, `farbe`, `aktiv`, `reihenfolge`
- **Fehlende Felder**: ohne `kurzname` gilt der Dateiname, ohne `farbe` vergibt das
  Plugin eine; auf der Ziel-Seite entfällt der Block ohne Lücke
- **Schritt**: eine Checkbox-Zeile; die Überschriften darüber bilden den Pfad.
  Eingerückte Unterpunkte gehören zum Schritt und bleiben in der Fokusansicht
  verborgen
- **Aktueller Schritt**: die erste offene Checkbox von oben
- **Erledigt**: ändert nur `[ ]` zu `[x]` in genau dieser Zeile, nachdem geprüft
  ist, dass sie noch der erwartete Schritt ist. 5 Sekunden lang rückgängig machbar
- **Änderungen von außen**: offene Ansichten aktualisieren sich selbst
- **Plugin-Daten**: zuletzt gewähltes Ziel und Einstellungen (Ziele-Ordner, "Schon
  geschafft" am PC offen ja/nein)

Sonderfälle in der Fokusansicht: Sind alle Schritte erledigt, steht dort
"'Kurzname' ist erledigt." ohne Erledigt-Knopf. Ohne Schritte steht dort "Noch
keine Schritte" mit einem Link zur Notiz.

## 5. Tech

- TypeScript, esbuild und npm, auf Basis des offiziellen Beispiel-Plugins
- Plugin-ID `anchor`, `isDesktopOnly: false`, keine Node- oder Electron-Module
- jede Ansicht ist eine eigene `ItemView`
- Lesen über `metadataCache`, Abhaken nur über `app.vault.process`, Aktiv-Schalter
  nur über `app.fileManager.processFrontMatter`
- kein Netzwerk, keine externen Dienste, keine KI

## 6. Monetize

Nicht geplant.

## 7. UI/UX

Ruhig und mit eigenem Look, unabhängig vom Obsidian-Theme. Farben, Schriften
(Space Grotesk, Inter) und Maße stehen in der Bauanleitung.

Designvorlage: https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj
Für die Übersicht am Handy gibt es kein eigenes Design; sie folgt dem Look der
übrigen Ansichten.

Zugänglichkeit: bedienbar mit Tastatur, sichtbarer Fokusrahmen, Knöpfe mindestens
44 px hoch, Textkontrast auf Zielfarben mindestens 4,5 : 1.

## 8. Deployment

Kein Server. `npm run build` erzeugt `main.js`. Diese Datei kommt mit
`manifest.json` und `styles.css` nach `<Vault>/.obsidian/plugins/anchor/`.

## 9. Usage model and constraints

Ein Nutzer, höchstens 3 gezeigte aktive Ziele. Nach jedem Bauschritt wird im
echten Vault getestet, bevor der nächste beginnt.

### Offen

- TODO: Symbol und Befehl öffnen die Fokusansicht. Es fehlt ein Weg von dort zur
  Übersicht. Vorschlag: ein eigener Befehl "Anchor: Übersicht öffnen" und ein
  kleiner Link in der Fokusansicht.
- TODO: Wie kommen Plugin und Notizen aufs Handy (Obsidian Sync oder anders)?
