# Feature: Grundgerüst

**From build-plan:** feature 1
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/grundgeruest`

## Goal

Das Plugin lädt auf PC und Handy, hat ein Symbol in der linken Leiste, einen
Befehl, Einstellungen mit Ziele-Ordner und legt drei Beispiel-Ziele an. Damit
steht die Basis, auf der die Fokusansicht (Feature 2) aufbaut.

## Requirements

Aus `docs/bauanleitung.md`, wörtlich:

- "**Grundgerüst**: Plugin lädt auf PC und Handy, Symbol in der linken Leiste, Einstellungen mit Ziele-Ordner. Drei Beispiel-Ziele im Ordner anlegen (Website, KI-Workshop, SaaS-Idee) wie im Datenmodell."
- "Jedes Ziel ist eine Notiz im Ordner `Ziele/` (Ordnername in den Einstellungen änderbar). Oben steht Frontmatter, darunter die Schritte als Checkboxen."
- "Aufrufbar über ein Symbol in der linken Leiste (Zielscheibe), einen Befehl „Anchor öffnen“ und den Knopf „Jetzt arbeiten“ der Ziel-Seite."
- "Einstellungen: Ziele-Ordner (Standard `Ziele`), „Schon geschafft“ am PC offen ja/nein."
- "`isDesktopOnly: false` in `manifest.json`: das Plugin muss in der Handy-App laufen. Keine Node- oder Electron-Module verwenden."
- "Jede Ansicht ist eine eigene `ItemView` (`registerView`), z. B. `anchor-uebersicht`, `anchor-ziel`, `anchor-fokus`."
- "Jede Ansicht ist ein eigener Tab; sie lösen sich gegenseitig ab, statt immer neue Tabs zu öffnen."
- "PC: [...] „Schon geschafft“ ist beim Öffnen aufgeklappt."
- Frontmatter-Beispiel "Website" aus dem Datenmodell (kurzname, ziel, warum, geschafft_wenn, gehoert_zu `"[[KI-Workshop]]"`, farbe `teal`, aktiv `true`, reihenfolge `1`, Schritte unter `## Inhalte erstellen` / `### Startseite fertig` / `### Über-mich-Seite fertig`).

## In scope

- Beispielcode des Vorlage-Plugins entfernen, Klassen auf Anchor umbenennen
- Einstellungen: Ziele-Ordner (Standard `Ziele`), "Schon geschafft" am PC offen (Standard an)
- Symbol "Zielscheibe" (Lucide `target`) in der linken Leiste und Befehl "Anchor öffnen"; beide öffnen die Fokusansicht
- Platzhalter-`ItemView` `anchor-fokus` mit ruhigem Hinweistext (Feature 2 füllt sie)
- Öffnen nutzt einen bereits offenen Anchor-Tab wieder, statt einen neuen anzulegen
- Befehl "Beispiel-Ziele anlegen": legt Ordner und die drei Notizen an, überschreibt nie eine vorhandene Notiz

## Out of scope

- Lesen und Anzeigen der Ziele, Erledigt, Rückgängig (Feature 2)
- Zuletzt gewähltes Ziel merken (Feature 2)
- Schriften, Zielfarben, Ziel-Seite, Übersicht (Features 2-4)
- Weg zur Übersicht (offene Frage, vor Feature 4)

## Build steps

- [x] **Step 1 - Aufräumen und Einstellungen** - Beispielcode raus, `AnchorPlugin`, `AnchorSettings` mit `zieleOrdner` und `schonGeschafftOffen`, Einstellungs-Tab mit Textfeld und Schalter. *Done when:* `npm run build` und `npm run lint` sind grün; der Tab zeigt "Ziele-Ordner" (Standard `Ziele`) und "„Schon geschafft“ am PC offen"; ein leerer Ordnername fällt auf `Ziele` zurück.
- [x] **Step 2 - Symbol, Befehl, Platzhalter-Ansicht** - `anchor-fokus` registriert, Leisten-Symbol `target`, Befehl "Anchor öffnen", Wiederverwendung eines offenen Anchor-Tabs. *Done when:* Build und Lint grün; Symbol und Befehl öffnen einen Tab "Anchor"; erneutes Öffnen legt keinen zweiten Tab an.
- [x] **Step 3 - Beispiel-Ziele** - Befehl "Beispiel-Ziele anlegen" legt `Website.md`, `KI-Workshop.md`, `SaaS-Idee.md` im eingestellten Ordner an, mit Frontmatter und Schritten wie im Datenmodell. *Done when:* Build und Lint grün; nach dem Befehl liegen die drei Notizen im Ordner, eine Notice meldet das Ergebnis; ein zweiter Aufruf ändert keine vorhandene Datei.

## Files / areas

- `src/main.ts` - Lebenszyklus, Registrierung, Öffnen
- `src/settings.ts` - Einstellungen und Tab
- `src/views/focus-view.ts` - Platzhalter-Ansicht (Ordner `src/views/` für alle Ansichten)
- `src/example-goals.ts` - Inhalt und Anlegen der Beispiel-Ziele
- `styles.css` - Platzhalter-Stil

## Data / contracts

- `data.json` (über `loadData`/`saveData`): `{ zieleOrdner: string, schonGeschafftOffen: boolean }`. Fehlende oder falsch typisierte Werte fallen auf die Standards zurück. Feature 2 ergänzt das zuletzt gewählte Ziel.
- View-Typ `anchor-fokus`; Befehls-IDs `open`, `create-example-goals`.

## Testing

- Kein Test-Runner konfiguriert. Nachweis: `npm run build`, `npm run lint` und ein Smoke-Test mit einer Obsidian-Attrappe im Scratchpad (Beispiel-Ziele anlegen, zweiter Aufruf überschreibt nichts, Tab-Wiederverwendung).
- Echter Test durch den Nutzer im Vault auf PC und Handy.

## Notes for the AI

- Keine Node- oder Electron-Module; nur Obsidian-API.
- Dateien nur über `app.vault.create`/`createFolder` anlegen, nie vorhandene überschreiben.
- Ordnernamen mit `normalizePath` säubern.
- Entscheidung beim Bauen: der Befehl heißt intern "Öffnen"; Obsidian zeigt ihn als "Anchor: Öffnen" (Lint-Regel gegen doppelten Plugin-Namen).
- Entscheidung beim Bauen: `minAppVersion` auf 1.7.2 angehoben, weil `workspace.revealLeaf` das braucht.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":5014,"specSha256":"4c57d8ed67cbf332cc1f157521a48fb8707514bbf6caa64170390c031913cf54","branch":"refs/heads/feature/grundgeruest","head":"01d91c8d5af25e4b984f98c6b71ecfc4c56a61fa","baseRef":"refs/heads/main","baseCommit":"68b757d603e5bf27729c4cc6374753508c418f21","sourceTree":"1988b6545a26dc4e1858358f0ec332e97b9698df","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Anchor über BRAT installieren (`melassoo/anchor`, Version 0.1.0), dann den Befehl „Anchor: Beispiel-Ziele anlegen“ ausführen und auf die Zielscheibe in der linken Leiste tippen.

Expected:

Im Ordner `Ziele` liegen Website, KI-Workshop und SaaS-Idee. Die Zielscheibe öffnet einen Tab „Anchor“ mit „Hier entsteht die Fokusansicht.“; ein zweiter Tipp öffnet keinen zweiten Tab.

This proves: Plugin lädt, Symbol, Befehle und Beispiel-Ziele funktionieren.
