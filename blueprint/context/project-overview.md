# Anchor - Project Overview

<!-- blueprint:source-hash 8150c896f24fcfa29963782ee7c96e78b5795be06124dc8f1921c05bf04600e6 -->

> Ein Obsidian-Plugin, das Ziele aus normalen Notizen liest und sie in drei ruhigen Ansichten zeigt, auf PC und Handy.

**Requirements source:** docs/bauanleitung.md

## Problem

Ziele und Schritte stehen in Obsidian, aber Listen, Zahlen und zu viel
Information setzen unter Druck. Anchor stellt die eine Aufgabe in den
Mittelpunkt, die jetzt dran ist. Leitsatz: Im Zweifel weniger zeigen, und den Rest
auf Tipp.

## Users

- **Einziger Nutzer** - nur ich, Version 1, auf PC und Handy, mit deutschen Texten

## Usage model

- Ein Nutzer, höchstens 3 gezeigte aktive Ziele
- Nach jedem Feature wird im echten Vault auf PC und Handy getestet, bevor das
  nächste beginnt
- Nicht nötig: Übersetzungen, Hilfe für den ersten Start, Veröffentlichung als
  Community-Plugin

## Features

1. **Grundgerüst** - Plugin lädt auf PC und Handy, mit Symbol, Befehl,
   Einstellungen und drei Beispiel-Zielen.
2. **Fokusansicht** (Hauptansicht) - zeigt die aktuelle Aufgabe groß, schaltet
   zwischen Zielen um, erklärt auf Tipp den Zusammenhang und hakt mit Rückgängig ab.
3. **Ziel-Seite** - zeigt Sinn und Weg eines Ziels und führt zur Fokusansicht.
4. **Übersicht** - zeigt die aktiven Ziele als Kacheln und führt zur Ziel-Seite.
5. **Alle Ziele** - ruhige Liste aller Ziele; ein Schalter je Ziel bestimmt, welche
   aktiv sind (höchstens 3).

### Nicht in den Ansichten

- keine Schrittzahlen; keine Prozentzahlen und kein "Jetzt dran" in der
  Fokusansicht
- keine Liste aller offenen Schritte; künftige nur auf Tipp, höchstens 3
- keine Fälligkeiten, Prioritäten, roten Warnungen oder "überfällig"
- kein Timer und keine Notizfelder in der Fokusansicht
- keine unnötigen Animationen

### Später

- Alltag-Bereich
- Schnelleingabe von außerhalb Obsidian

## Data model

Markdown-Notizen sind die einzige Quelle für Ziele und Schritte. `Goal` und `Step`
werden daraus gelesen und nie doppelt gespeichert. Die Modellnamen sind
Arbeitsnamen für den Code.

### Goal (eine Notiz im Ziele-Ordner)

- `file` (Notiz im Vault) - Identität des Ziels
- `kurzname` (Text) - Ersatz ist der Dateiname
- `ziel`, `warum`, `geschafft_wenn` (Text, optional)
- `gehoert_zu` (Link auf eine Notiz, optional) - übergeordnetes Ziel
- `farbe` (`teal` | `braun` | `blau`, optional) - fehlt sie, vergibt das Plugin eine
- `status` (Text, optional) - `aktiv` zeigt das Ziel in Übersicht und Fokusansicht;
  „Alle Ziele“ schreibt `aktiv` oder `pausiert`. Das ältere `aktiv: true` zählt weiter
- `reihenfolge` (Zahl, optional) - kleine Werte zuerst
- hat viele `Step`, in Textreihenfolge

### Step (eine Checkbox-Zeile in der Notiz)

- `text` (Text) - wird unverändert gezeigt
- `done` (Boolean) - `[x]` oder `[ ]`
- `path` (Liste von Texten) - Kurzname des Ziels und die Überschriften darüber
- `line` (Zahl) - Zeile in der Datei, nur gültig, solange sie den erwarteten Text enthält
- gehört zu genau einem `Goal`; eingerückte Zeilen gehören zum Schritt

Abgeleitet: Der aktuelle Schritt ist der erste mit `done = false`.

### PluginData (`loadData` / `saveData`)

- Ziele-Ordner (Text, Standard `Ziele`)
- "Schon geschafft" am PC offen (Boolean)
- zuletzt gewähltes Ziel (Verweis auf eine Notiz, optional)

> Feste Verträge: die Frontmatter-Namen und das Checkbox-Format. Alle Ansichten
> bauen darauf auf.

### Regeln beim Schreiben

- Abhaken und Rückgängig ändern nur die eine Zeile, nachdem ihr Inhalt geprüft ist
- Der Schalter in „Alle Ziele“ ändert nur die Property `status` (und ein altes
  `aktiv: true` auf `false`), über `app.fileManager.processFrontMatter`
- Offene Ansichten aktualisieren sich bei Änderungen von außen selbst

## Tech stack

- **TypeScript** - Sprache, strict
- **Obsidian API** - je Ansicht eine `ItemView`, Lesen über `metadataCache`,
  Schreiben über `app.vault.process`, Frontmatter über `app.fileManager.processFrontMatter`
- **esbuild** - bündelt nach `main.js`
- **npm** - Paketmanager

Keine Node- oder Electron-Module, kein Netzwerk, keine externen Dienste, keine KI.

## Monetization

Nicht geplant.

## UI/UX

Ruhig und mit eigenem Look, unabhängig vom Obsidian-Theme. Werte für Farben,
Schriften und Maße stehen nur in der Requirements source.

- **Übersicht** -> **Ziel-Seite** -> **Fokusansicht**; die Ansichten lösen sich im
  Tab ab
- Designvorlage: https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj
- Übersicht am Handy: kein eigenes Design, folgt dem Look der übrigen Ansichten
- Bedienbar mit Tastatur, sichtbarer Fokusrahmen, "Bewegung reduzieren" wird beachtet

## Deployment

- Kein Server, keine Umgebungsvariablen
- Plugin-ID `anchor`, `isDesktopOnly: false`
- `npm run build` erzeugt `main.js`
- `main.js`, `manifest.json` und `styles.css` kommen nach
  `<Vault>/.obsidian/plugins/anchor/`

## Open questions

> TODO: Symbol und Befehl öffnen die Fokusansicht. Es fehlt ein Weg von dort zur
> Übersicht. Vorschlag im Projektplan: eigener Befehl und kleiner Link. Spätestens
> vor Feature 4 klären.

> TODO: Wie kommen Plugin und Notizen aufs Handy? Für den Test von Feature 1 klären.
