# Bauanleitung: Obsidian-Plugin „Anchor“

Dec 19, 2026

## Worum es geht

Ein Obsidian-Plugin namens **Anchor**, das Ziele aus normalen Notizen liest und sie in drei ruhigen Ansichten zeigt, auf PC und Handy. Die Daten bleiben Markdown-Notizen im Vault; das Plugin ist nur die Ansicht und hakt Checkboxen ab.

Die drei Ansichten und der Weg zwischen ihnen:

1. **Übersicht**: die aktiven Ziele (höchstens 3) nebeneinander. Ein Klick auf ein Ziel öffnet seine Ziel-Seite.
2. **Ziel-Seite**: Sinn und Weg eines Ziels. Der Knopf „Jetzt arbeiten“ öffnet die Fokusansicht für dieses Ziel.
3. **Fokusansicht**: der Arbeitsplatz. Groß nur die eine Aufgabe, die jetzt dran ist.

Die Fokusansicht ist die Hauptansicht und muss als Erstes funktionieren. Die Ziel-Seite und die Übersicht folgen.

Die Designs liegen hier (Ansichten „Ziele zum Umschalten“, „Ziel-Seite“ und „C · Große Ziele“): [Design-Arbeitsfläche](https://claude.ai/artifact/TRi6p8pwUPyHBBuLrk8Mpj). Sie sind die Vorlage für Aussehen und Verhalten.

## Datenmodell

Jedes Ziel ist eine Notiz im Ordner `Ziele/` (Ordnername in den Einstellungen änderbar). Oben steht Frontmatter, darunter die Schritte als Checkboxen.

```markdown
---
kurzname: Website
ziel: Eine Website für meinen KI-Workshop ist online, und man kann sich darüber anmelden.
warum: Damit Leute meinen KI-Workshop finden, ohne dass ich jeden einzeln ansprechen muss.
geschafft_wenn: die erste Anmeldung über die Website kommt.
gehoert_zu: "[[KI-Workshop]]"
farbe: teal
aktiv: true
reihenfolge: 1
---

## Inhalte erstellen
### Startseite fertig
- [x] Die Überschrift steht
- [ ] Die Texte für die Startseite stehen
- [ ] Der Call-to-Action ist festgelegt

### Über-mich-Seite fertig
- [ ] Ein Foto ist ausgewählt
```

| Feld | Pflicht | Bedeutung |
| --- | --- | --- |
| `kurzname` | ja | 1–2 Wörter, steht auf Knöpfen und Kacheln. Fehlt es, gilt der Dateiname. |
| `ziel` | nein | Das ganze Ziel in einem Satz, für die Ziel-Seite. |
| `warum` | nein | Der Sinn, auf der Ziel-Seite hervorgehoben. |
| `geschafft_wenn` | nein | Woran man merkt, dass es erreicht ist. |
| `gehoert_zu` | nein | Link auf ein übergeordnetes Ziel. |
| `farbe` | nein | `teal`, `braun` oder `blau` (siehe Design). Fehlt es, vergibt das Plugin der Reihe nach. |
| `aktiv` | nein | `true` = erscheint in Übersicht und Fokusansicht. Höchstens 3 aktive Ziele werden gezeigt. |
| `reihenfolge` | nein | Reihenfolge der aktiven Ziele, klein zuerst. |

Regeln für die Schritte:

- Ein Schritt ist eine Checkbox-Zeile `- [ ]` bzw. `- [x]` irgendwo im Text der Notiz.
- Die **Überschriften über einem Schritt bilden seinen Pfad**: Notiz-Kurzname › `##` › `###` … Beispiel: Website › Inhalte erstellen › Startseite fertig.
- Die Reihenfolge der Schritte ist die Reihenfolge im Text.
- Schritte werden als Ergebnis formuliert („Die Überschrift steht“). Das Plugin zeigt den Text unverändert.
- Unterpunkte unter einer Checkbox (eingerückte Zeilen) gehören zum Schritt und werden in der Fokusansicht nicht gezeigt.

## Ansicht 1: Übersicht

Die Übersicht zeigt die aktiven Ziele auf einen Blick und führt per Klick zur Ziel-Seite. Vorlage: Artboard „C · Große Ziele, ein nächster Schritt“.

**PC (Querformat)**

- Kleines Label oben: „Deine großen Ziele“.
- Darunter die aktiven Ziele als **Kacheln nebeneinander** (Raster mit 3 gleich breiten Spalten). Jede Kachel zeigt: Farbpunkt des Ziels, Kurzname, einen dünnen Fortschrittsbalken in der Zielfarbe.
- Darunter eine große Fläche in der Farbe des zuletzt gewählten Ziels mit seinem aktuellen Schritt, groß. Kein „Jetzt dran“, keine Schrittzahl.
- **Klick auf eine Kachel → Ziel-Seite dieses Ziels.** Klick auf die große Fläche → Fokusansicht dieses Ziels.

**Handy (Hochformat)**

- Die Kacheln stehen **untereinander**, jede volle Breite, mindestens 72 px hoch: Farbpunkt, Kurzname, Fortschrittsbalken.
- Keine große Fläche darunter; das Handy bleibt ruhig.
- Klick auf eine Kachel → Ziel-Seite.

Für diese Handy-Version gibt es noch kein eigenes Design; sie folgt dem Look der übrigen Ansichten.

## Ansicht 2: Ziel-Seite

Die Ziel-Seite zeigt Sinn und Weg eines Ziels, hell und ruhig. Vorlage: Artboards „Ziel-Seite · PC“ und „Ziel-Seite · Handy“.

Inhalt, von oben nach unten:

1. Link „‹ Übersicht“ zurück zur Übersicht.
2. Kleines Label „Ziel“, darunter groß der `kurzname`, darunter der Satz aus `ziel`.
3. Karte „Warum mir das wichtig ist“ mit `warum`, in der hellen Zielfarbe hinterlegt. Das ist der wichtigste Block.
4. Zwei kleine Karten: „Geschafft, wenn“ (`geschafft_wenn`) und „Gehört zu“ (`gehoert_zu`, als Link auf die Notiz).
5. Karte „Gerade dran“: der aktuelle Schritt groß, darunter klein sein Pfad ohne den Kurznamen (Inhalte erstellen › Startseite fertig), darunter der Knopf **„Jetzt arbeiten →“**. Er öffnet die Fokusansicht für dieses Ziel.
6. Aufklappbar **„Schon geschafft“**: die erledigten Schritte mit Häkchen.
7. Aufklappbar **„Was danach kommt“**: die nächsten offenen Schritte, höchstens 3, mit leerem Kreis. Standard: zu.

PC: zwei Spalten. Links Punkt 2–4 (Sinn), rechts Punkt 5–7 (Weg), rechte Spalte 460 px breit. „Schon geschafft“ ist beim Öffnen aufgeklappt.

Handy: eine Spalte in obiger Reihenfolge. „Geschafft, wenn“ und „Gehört zu“ wandern in einen dritten aufklappbaren Bereich „Mehr zum Ziel“. Alle drei Bereiche sind beim Öffnen zu.

Fehlt ein Feld, entfällt sein Block ohne Lücke. Ein Klick auf den Kurznamen öffnet die Notiz selbst.

## Ansicht 3: Fokusansicht

Die Fokusansicht ist der Arbeitsplatz: eine Aufgabe, groß, auf der Farbe ihres Ziels. Vorlage: Artboards „Ziele zum Umschalten · PC“ und „… · Handy“.

Inhalt:

- **Ziel-Knöpfe oben**: die aktiven Ziele (höchstens 3) als runde Knöpfe mit ihrem Kurznamen. Das gewählte ist weiß mit Text in Zielfarbe, die anderen halbtransparent. Ein Tipp schaltet um.
- **Hintergrund** der ganzen Ansicht = Farbe des gewählten Ziels.
- **Die Aufgabe**: der aktuelle Schritt, sehr groß, linksbündig, vertikal zentriert. Nichts darüber, keine Zahl.
- **„Worum geht’s?“**: kleiner Knopf (Handy unten über Erledigt, PC oben rechts). Ein Tipp klappt ein Kästchen auf mit dem Pfad (Website › Inhalte erstellen › Startseite fertig) und der Zeile „Danach: …“. Ein zweiter Tipp schließt es.
- **Erledigt**: großer weißer Knopf mit Häkchen. Handy: volle Breite unten. PC: unter der Aufgabe.
- Sind alle Schritte eines Ziels erledigt: Text „‚Kurzname‘ ist erledigt.“ statt der Aufgabe, kein Erledigt-Knopf.

Aufrufbar über ein Symbol in der linken Leiste (Zielscheibe), einen Befehl „Anchor öffnen“ und den Knopf „Jetzt arbeiten“ der Ziel-Seite. Auf dem Handy füllt sie den ganzen Bildschirm.

## Verhalten

- **Aktueller Schritt** = die erste offene Checkbox `- [ ]` in der Notiz, von oben gelesen.
- **Erledigt** ersetzt in genau dieser Zeile `[ ]` durch `[x]`, direkt in der Datei. Danach zeigt die Ansicht sofort den nächsten offenen Schritt. Kein Dialog, keine Bestätigung.
- **Rückgängig**: Nach Erledigt erscheint für 5 Sekunden unten ein kleiner Hinweis „Erledigt · Rückgängig“. Ein Tipp setzt `[x]` zurück auf `[ ]`.
- **Änderungen von außen**: Wird die Notiz im Editor oder durch Sync geändert, aktualisiert sich jede offene Ansicht von selbst.
- **Gemerkt wird**: das zuletzt gewählte Ziel in der Fokusansicht. Beim nächsten Öffnen steht es wieder da.
- **Navigation**: Übersicht → (Kachel) → Ziel-Seite → (Jetzt arbeiten) → Fokusansicht. Jede Ansicht ist ein eigener Tab; sie lösen sich gegenseitig ab, statt immer neue Tabs zu öffnen.
- **Ziel ohne Schritte**: Fokusansicht zeigt „Noch keine Schritte“ und einen Link, der die Notiz öffnet.

## Design

Das Plugin bringt seinen eigenen Look mit und hängt nicht vom Obsidian-Theme ab, außer bei den Rändern des Tabs.

| Zielfarbe | Kräftig (Hintergrund Fokus) | Hell (Warum-Karte) |
| --- | --- | --- |
| teal | `#2F6F6A` | `#E3EEEC` |
| braun | `#9A5528` | `#F5E6DA` |
| blau | `#4B5FA8` | `#E4E8F5` |

| Element | Wert |
| --- | --- |
| Grund Ziel-Seite und Übersicht | `#F6F4EF` |
| Text dunkel / leise | `#1F2328` / `#5E6369` |
| Text auf Zielfarbe | `#FFFFFF`, leise: weiß mit 85–90 % Deckkraft |
| Überschriften und Aufgabe | Space Grotesk, 600 |
| Fließtext und Knöpfe | Inter, 400 / 600 |
| Aufgabe Fokus | PC 80–88 px, Handy 44–46 px, Zeilenhöhe 1,1 |
| Kurzname Ziel-Seite | PC 64 px, Handy 44 px |
| Ecken | Karten 18–22 px, Knöpfe ganz rund |
| Knöpfe | mindestens 44 px hoch; Erledigt 60–64 px |
| Innenabstand | Handy 24 px, PC 40–56 px |

Die Schriften dürfen mit dem Plugin ausgeliefert werden (beide sind frei lizenziert), damit es offline gleich aussieht. Text auf den Zielfarben muss einen Kontrast von mindestens 4,5 : 1 haben; die drei Farben oben erfüllen das mit Weiß.

## Bewusst weglassen

Das Plugin ist für jemanden gebaut, den Listen, Zahlen und zu viel Information unter Druck setzen. Diese Dinge kommen deshalb **nicht** in die Ansichten, auch nicht als „kleine Hilfe“:

- keine Schrittzahlen wie „Schritt 2 von 3“, keine Prozentzahlen in der Fokusansicht
- kein „Jetzt dran“ über der Aufgabe in der Fokusansicht
- keine Liste aller offenen Schritte; künftige Schritte nur auf Tipp und höchstens 3
- keine Fälligkeiten, Prioritäten, roten Warnungen oder „überfällig“
- kein Timer, keine Notizfelder in der Fokusansicht
- keine Animationen, die nicht nötig sind; Systemeinstellung „Bewegung reduzieren“ wird beachtet
- keine leere Ansicht ohne Halt: das Ziel bleibt in der Fokusansicht über die Knöpfe oben immer sichtbar

Im Zweifel: weniger zeigen, und den Rest auf Tipp.

## Technik-Hinweise für Claude Code

- Basis: das offizielle Obsidian-Beispiel-Plugin (TypeScript, esbuild). Plugin-ID `anchor`, Name „Anchor“.
- `isDesktopOnly: false` in `manifest.json`: das Plugin muss in der Handy-App laufen. Keine Node- oder Electron-Module verwenden.
- Jede Ansicht ist eine eigene `ItemView` (`registerView`), z. B. `anchor-uebersicht`, `anchor-ziel`, `anchor-fokus`.
- Ziele finden: alle Markdown-Dateien im Ziele-Ordner; Frontmatter über `metadataCache.getFileCache(file).frontmatter`, Überschriften und Checkboxen über `headings` und `listItems` des Caches.
- Abhaken nur über `app.vault.process(file, fn)` und nur die eine Zeile ändern; vorher prüfen, dass die Zeile noch der erwartete offene Schritt ist.
- Auf `metadataCache.on('changed')` hören, um offene Ansichten neu zu zeichnen.
- Gemerkter Zustand (zuletzt gewähltes Ziel) über `loadData` / `saveData`.
- Einstellungen: Ziele-Ordner (Standard `Ziele`), „Schon geschafft“ am PC offen ja/nein.
- Kein Netzwerk, keine externen Dienste, keine KI.
- CSS in `styles.css`, alle Klassen mit Präfix `anchor-`, damit das Theme nichts überschreibt.
- Bedienbar mit Tastatur: echte `<button>`-Elemente, sichtbarer Fokusrahmen, `aria-label` an Knöpfen ohne Text.

## Bauschritte und Test

Gebaut wird in vier Schritten; nach jedem wird im echten Vault getestet, bevor der nächste beginnt.

1. **Grundgerüst**: Plugin lädt auf PC und Handy, Symbol in der linken Leiste, Einstellungen mit Ziele-Ordner. Drei Beispiel-Ziele im Ordner anlegen (Website, KI-Workshop, SaaS-Idee) wie im Datenmodell.
2. **Fokusansicht** komplett: Umschalten, Aufgabe, „Worum geht’s?“, Erledigt mit Rückgängig, Zielfarben.
3. **Ziel-Seite** mit „Jetzt arbeiten“.
4. **Übersicht** mit Klick zur Ziel-Seite.

Test nach jedem Schritt:

- [ ] Erledigt hakt genau die richtige Zeile in der Notiz ab.
- [ ] Eine Änderung im Editor erscheint sofort in der Ansicht.
- [ ] Auf dem Handy passt alles ohne Scrollen auf einen Bildschirm.
- [ ] Nirgends steht eine Schrittzahl oder „Jetzt dran“ in der Fokusansicht.

**Später, nicht jetzt:** der Alltag-Bereich (Zuhause, Unterwegs, Am Schreibtisch, „Wartet auf seinen Tag“) und die Schnelleingabe von außerhalb Obsidian mit Zuordnung über Stichwörter.
