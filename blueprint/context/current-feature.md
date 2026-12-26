# Feature: Link-Knopf

**From build-plan:** feature 7
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/link-knopf`

## Goal

Hat der aktuelle Schritt oder sein Ziel einen Link, bringt ein Knopf „Öffnen“
den Nutzer mit einem Tipp in den Chat, das Dokument oder die Notiz, wo an dem
Schritt gearbeitet wird, ohne zu suchen.

## Requirements

Aus `blueprint/context/decisions.md`, wörtlich:

- [7] Ein Schritt kann einen Link haben, im Schritt selbst oder eingerückt darunter; ein Ziel kann eine Property `link` als festen Arbeitsort haben. Hat der aktuelle Schritt einen Link, zeigt die Fokusansicht neben „Erledigt“ einen Knopf „Öffnen →“, sonst mit dem Link des Ziels: „Ich öffne das Ziel … und ich kann von dort aus schon direkt an dem Projekt … weiterarbeiten, oder ein Link bringt mich sofort dahin“. Angenommener Vorschlag („ja“). Ein Chat wird nicht in Anchor eingebaut.

Aus `blueprint/project-plan.md`: Knöpfe mindestens 44 px hoch, Tastatur und
sichtbarer Fokusrahmen; eingerückte Unterpunkte bleiben in der Fokusansicht
verborgen; kein Netzwerk durch Anchor selbst (ein Link öffnet sich im Browser
oder in seiner App).

## In scope

- `Step.link` und `Goal.link` in `src/goals.ts`. Erkannt werden `[Text](Adresse)`,
  `[[Notiz|Text]]` und bloße `schema://`-Adressen; der erste Link der
  Schrittzeile, sonst der erste in den Zeilen darunter, die tiefer eingerückt sind
  (gleiche Zitat-Ebene, Leerzeilen übersprungen). Property `link` (beliebige
  Schreibweise) als Adresse, `[[Notiz]]`, Notizname oder Liste (erster Eintrag).
- `javascript:`, `data:` und `vbscript:` werden nie geöffnet.
- Schritttext ohne Link-Syntax: `[Chat](…)` und bloße Adressen am Ende fallen
  samt Trennzeichen davor weg, bloße Adressen im Satz ohne Trennzeichen, ein Link mitten im Satz zeigt seinen Text, `[[Notiz]]` ihren Namen.
- Knopf „Öffnen“ in der Fokusansicht vor „Erledigt“ (am PC links, am Handy darüber) und auf
  der Ziel-Seite in der Karte „Gerade dran“ nach „Jetzt arbeiten“. Adressen öffnen
  über `window.open`, Notizen in einem neuen Tab neben Anchor. `aria-label`
  „Öffnen: <Linktext oder Host>“.

## Out of scope

- Kein eingebauter Chat, keine Link-Vorschau, kein Abruf von Seiten.
- Links eingeben gehört zu Feature 9.

## Build steps

- [x] 1. Link erkennen und Schritttext bereinigen in `src/goals.ts`. Done when:
  tsc grün; Skript prüft Markdown-, Wiki- und bloße Links, gesperrte Schemata,
  eingerückte Zeilen, Zitat-Ebenen, Property als Text, Liste und falscher Typ.
- [x] 2. Knopf in Fokusansicht und Ziel-Seite über `renderOpenButton` in
  `view-dom.ts`, Stil in `styles.css`. Done when: Build und Lint ohne Fehler; in
  nachgebauten Ansichten bei 360 px, quer und PC sichtbar, mindestens 48 px hoch,
  nichts zu breit, Klick öffnet den Link des Schritts bzw. des Ziels; ohne Link
  kein Knopf.
- [x] 3. Version 0.7.0 in `manifest.json`, `package.json`, `package-lock.json`,
  `versions.json`.
- [x] 4. Reparatur F-01 und F-02 aus /audit current: unauflösbare Notiz-Links legen
  keine Notiz an, Adressen ohne Schema (`www.…`, `host/pfad`) gelten als
  `https://`, `)` am Adressende nur ohne passende `(` abschneiden; Version
  0.7.1. Done when: Skriptfälle und Browserprüfung grün, Build und Lint ohne Fehler.
- [x] 5. Reparatur F-03 und F-04 aus der unabhängigen Prüfung: Markdown-Ziele mit
  `<…>` und einer Ebene `(…)`; „Öffnen“ steht vor „Erledigt“, am PC links, am
  Handy darüber, gleiche Tab-Reihenfolge; Version 0.7.2. Done when: Skriptfälle,
  Tab-Reihenfolge im Browser, Build und Lint ohne Fehler.
- [x] 6. Reparatur F-05 und F-06 aus der zweiten unabhängigen Prüfung: kein
  langsames Muster bei langen Leerzeichenfolgen; `….md#Teil` und Ordnerpfade wie
  `01.Projekte/Plan` bleiben Notizen, eine Adresse ohne Schema öffnet zuerst eine
  gleichnamige Notiz; Version 0.7.3. Done when: Skriptfälle mit Zeitgrenze,
  Browserprüfung, Build und Lint ohne Fehler.
- [x] 7. Reparatur F-07 und F-08 aus der dritten unabhängigen Prüfung: feste
  Obergrenzen in allen Link-Mustern; Trennzeichen nur nach einem weggefallenen
  Link am Ende abschneiden; Version 0.7.4. Done when: Skriptfälle mit Zeitgrenze,
  Browserprüfung, Build und Lint ohne Fehler.
- [x] 8. Reparatur F-09 und F-10 aus der vierten unabhängigen Prüfung: Links einer
  Zeile werden einmal erkannt (`linkTokens`); nur Links, die die Zeile beenden,
  fallen weg, Satzzeichen nach einem Link bleiben; Version 0.7.5. Done when:
  Skriptfälle mit Zeitgrenze, Vergleich gegen den Stand vor F-08, Browserprüfung,
  Build und Lint ohne Fehler.
- [x] 9. Reparatur F-11 und F-12 aus der fünften unabhängigen Prüfung: bloße
  Adressen nur außerhalb anderer Links und ohne ihre Satzzeichen, Satzzeichen
  bleiben stehen; überlappende Links zählen einmal; Version 0.7.6. Done when:
  Skriptfälle, Vergleich, Zeitskript, Browserprüfung, Build und Lint ohne Fehler.
- [x] 10. Reparatur F-13 und F-14 aus der sechsten unabhängigen Prüfung: steht
  eine bloße Adresse am Anfang, fallen Satzzeichen davor weg; leere Klammern oder
  Anführungszeichen um eine entfernte Adresse gehen mit; `trimUrl` zählt einmal
  und läuft linear; Version 0.7.7. Done when: Skriptfälle, Vergleich, Zeitskript,
  Browserprüfung, Build und Lint ohne Fehler.
- [x] 11. Reparatur F-15 und F-16 aus der siebten unabhängigen Prüfung:
  schließende „“ ‘ « » gehören nicht zur Adresse, ihre Hüllen gehen mit; vor den
  Wörtern fällt nach einer Adresse am Anfang (auch in Klammern) nur allein
  stehende Zeichensetzung weg; Version 0.7.8. Done when: Skriptfälle, Vergleich,
  Zeitskript, Browserprüfung, Build und Lint ohne Fehler.
- [x] 12. Reparatur F-17 und F-18 aus der achten unabhängigen Prüfung: „“ ‘ « »
  zählen auch als Satzzeichen am Schrittende; vor den Wörtern fallen alle allein
  stehenden Zeichengruppen weg; Version 0.7.9. Done when: Skriptfälle, Vergleich,
  Zeitskript, Browserprüfung, Build und Lint ohne Fehler.
