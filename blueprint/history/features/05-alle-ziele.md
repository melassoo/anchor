# Feature: Alle Ziele

**From build-plan:** feature 5
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/alle-ziele`

## Goal

Eine eigene, ruhige Ansicht „Alle Ziele“ zeigt jedes Ziel. Ein Schalter je Ziel
legt fest, ob es aktiv ist (höchstens 3). Die Übersicht verliert den
aufklappbaren Bereich „Weitere Ziele“ und bekommt stattdessen einen leisen Link
zu „Alle Ziele“. Die große Fläche der Übersicht füllt nicht mehr den Platz bis
unten.

## Requirements

Aus `blueprint/context/decisions.md`, wörtlich:

- [4, 5] Die Übersicht zeigt statt des Bereichs „Weitere Ziele“ einen leisen Link zur eigenen Ansicht „Alle Ziele“ … Ersetzt den zugeklappten Bereich „Weitere Ziele“ und das „Kein Aktiv-Schalter“ von vorher.
- [5] Einschalten in „Alle Ziele“ schreibt `status: aktiv`, Ausschalten schreibt `status: pausiert` („status: pausiert“). Anchor schreibt damit außer Checkboxen nur diese eine Property.
- [5] Sind schon 3 Ziele aktiv, lässt sich kein viertes einschalten; der Schalter bleibt aus und ein leiser Hinweis erscheint („Geht nicht, leiser Hinweis“).
- [4] Die große Fläche mit der nächsten Aufgabe in der Übersicht füllt nicht mehr den Platz bis unten, sondern hat immer die kleinere Größe wie bei aufgeklapptem „Weitere Ziele“.
- [2, 3, 4] Alle Property-Namen und -Werte gelten unabhängig von Groß- und Kleinschreibung.

Aus `docs/bauanleitung.md`: „Knöpfe mindestens 44 px hoch“, „Bedienbar mit
Tastatur: echte `<button>`-Elemente, sichtbarer Fokusrahmen“, „Grund Ziel-Seite und
Übersicht `#F6F4EF`“, „Innenabstand Handy 24 px, PC 40–56 px“, Ansichten lösen sich
im Tab ab, offene Ansichten aktualisieren sich bei Änderungen von außen.

## In scope

- Neue `ItemView` `anchor-alle-ziele` mit Titel „Alle Ziele“, Link „‹ Übersicht“,
  Liste aller Ziele (Farbpunkt, Kurzname, Schalter „Aktiv“). Tipp auf den Namen
  öffnet die Ziel-Seite.
- Befehl „Alle Ziele öffnen“.
- Schalter schreibt über `app.fileManager.processFrontMatter`: bestehenden
  `status`-Schlüssel in seiner Schreibweise behalten, Wert `aktiv` bzw. `pausiert`.
  Beim Ausschalten wird ein altes `aktiv: true` zu `aktiv: false`.
- Grenze 3: zählt alle Ziele mit aktiv; beim vierten kein Schreiben, leiser
  Hinweis (aria-live) „Höchstens drei Ziele können aktiv sein. Schalte erst eins aus.“
- Übersicht: Bereich „Weitere Ziele“ entfällt, leiser Link „Alle Ziele ›“ unten,
  auch ohne aktive Ziele. Fläche: kein Auffüllen mehr, feste Mindesthöhe.

- Nachtrag nach Test 0.5.0: statt Liste Galeriekarten (Farbpunkt, Kurzname,
  `ziel`, Fortschrittsbalken, Schalter). Knopf „Ziele durchgehen →“: ein Ziel
  groß auf seiner Farbe (Kurzname, `ziel`, `warum`), „Ja, aktiv“ / „Nein,
  pausieren“ schreibt und zeigt das nächste; „‹ Zurück“, „Beenden“, am Ende
  „Alle Ziele durchgesehen.“ mit „Fertig“. Grenze 3 zeigt dort denselben Hinweis.

## Out of scope

- Reihenfolge ändern, Ziele anlegen oder löschen, andere Properties schreiben.

## Build loop

stepReview `feature`, checkpointCommits disabled.

## Build steps

1. [x] Logik: `activeStatusPatch` in `goals.ts` (rein, ohne Obsidian).
   Done when: `npm run build` und `npm run lint` laufen.
2. [x] Ansicht `AllGoalsView`, Registrierung, Befehl, Refresh.
   Done when: Build und Lint laufen.
3. [x] Übersicht: Link statt „Weitere Ziele“, Fläche ohne Auffüllen; CSS.
   Done when: Build und Lint laufen.

## Files / areas

`src/goals.ts`, `src/views/all-goals-view.ts`, `src/views/overview-view.ts`,
`src/views/view-types.ts`, `src/main.ts`, `styles.css`.

## Data / contracts

Frontmatter `status`: `aktiv` | `pausiert` (geschrieben). Ein Listenwert wird
durch den einzelnen Text ersetzt.

## Testing

Kein Testbefehl eingerichtet. Build, Lint; Test im echten Vault über BRAT.

## Notes for the AI

Keine Animation am Schalter. Während des Schreibens ist der Schalter gesperrt;
Fehler zeigen eine Notice.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":4023,"specSha256":"d7c3f45b2bfe4ca6c3fad8cbca804685d17c319ac0a0bd5a7b412872815df1d0","branch":"refs/heads/feature/alle-ziele","head":"58abea1b56657af534018fb194d4da5d5700f548","baseRef":"refs/heads/main","baseCommit":"715749296ace2bba3fc462af8d07a4af1417f346","sourceTree":"1fe4b7c9daf181670d3432238329224062eb4b16","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Anchor in BRAT auf 0.5.3 aktualisieren, „Anchor: Alle Ziele öffnen“ wählen, einen Schalter umlegen und „Ziele durchgehen →“ antippen.

Expected:

Alle Ziele erscheinen als Karten; der Schalter schreibt status: aktiv bzw. pausiert. Ein viertes aktives Ziel geht nicht, ein leiser Hinweis erscheint. Beim Durchgehen kommt ein Ziel nach dem anderen.
