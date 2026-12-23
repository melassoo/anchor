# Feature: Jetzt arbeiten

**From build-plan:** feature 6
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/jetzt-arbeiten`

## Goal

Ein leiser Knopf „Jetzt arbeiten“ ist in jeder Anchor-Ansicht da. Ein Tipp öffnet
die Fokusansicht sofort mit einem Ziel, das Anchor selbst auswählt, damit der
Nutzer nichts entscheiden muss.

## Requirements

Aus `blueprint/context/decisions.md`, wörtlich:

- [6] Ein Knopf „Jetzt arbeiten“ ist in jeder Ansicht da und entscheidet selbst, welches Ziel: „ich will halt so wenig wie möglich selbst entscheiden“. Angenommener Vorschlag („Ja“): das zuletzt in der Fokusansicht gewählte Ziel; ist es fertig oder nicht mehr aktiv, das nächste aktive Ziel; ohne Verlauf das erste aktive; ist keins aktiv, öffnet sich „Alle Ziele“. Der Knopf sitzt leise unten in Übersicht, Ziel-Seite und „Alle Ziele“, nicht in der Fokusansicht; dazu ein Befehl „Jetzt arbeiten“ und das Symbol in der Seitenleiste.

Aus `blueprint/project-plan.md`: „Knöpfe mindestens 44 px hoch“, bedienbar mit
Tastatur und sichtbarem Fokusrahmen, die Ansichten lösen sich im Tab ab.

## In scope

- Reine Funktion `workGoal(active, last)` in `src/goals.ts`:
  1. `last` ist aktiv und hat einen offenen Schritt → dieses Ziel.
  2. sonst das nächste aktive Ziel mit offenem Schritt, in der Reihenfolge der
     aktiven Ziele nach `last` (am Ende wieder von vorn); ohne `last` das erste
     mit offenem Schritt.
  3. hat kein aktives Ziel einen offenen Schritt → `last`, wenn aktiv, sonst das
     erste aktive (die Fokusansicht zeigt dann „ist erledigt“ bzw. „Noch keine
     Schritte“ wie bisher).
  4. keine aktiven Ziele → `null`.
- `startWork()` im Plugin: Ziele lesen, `workGoal` wählen, `letztesZiel` speichern,
  Fokusansicht im Anchor-Tab öffnen. Bei `null` öffnet sich „Alle Ziele“ mit
  einem kurzen Hinweis „Noch kein Ziel aktiv. Schalte hier eins ein.“
  Fehler beim Lesen oder Speichern zeigen einen `Notice`.
- Befehl „Jetzt arbeiten“ (id `work-now`). Das vorhandene Symbol in der
  Seitenleiste ruft dasselbe auf und heißt „Jetzt arbeiten“; es öffnet weiter die
  Fokusansicht. Der Befehl „Öffnen“ bleibt unverändert.
- Knopf „Jetzt arbeiten →“ unten in Übersicht, „Alle Ziele“ (Galerie, nicht beim
  Durchgehen) und Ziel-Seite. Er klebt beim Scrollen am unteren Rand (über der
  Navigationsleiste am Handy), rechts, weiß mit feinem Rand, mindestens 44 px hoch.
- Ziel-Seite: Hat die Karte „Gerade dran“ schon ihren eigenen Knopf „Jetzt
  arbeiten“ (Ziel aktiv, offener Schritt), entfällt der schwebende Knopf, damit
  nicht zwei gleich benannte Knöpfe verschiedenes tun.

## Out of scope

- Fokusansicht bekommt keinen Knopf (Ziele wechseln gibt es dort schon).
- Keine neue Einstellung, keine Tastenkombination vorbelegt.

## Unhappy paths

- Gemerktes Ziel gelöscht, umbenannt oder pausiert → Regel 2/3.
- Alle aktiven Ziele fertig → Fokusansicht mit „ist erledigt“, kein Fehler.
- Keine aktiven Ziele → „Alle Ziele“ mit Hinweis.
- Speichern scheitert → `Notice`, Fokusansicht öffnet trotzdem.

## Build loop

stepReview `feature`, checkpointCommits disabled. Kein Testrunner; Nachweis über
`npm run build`, `npm run lint` und Browserprüfung der gerenderten Ansichten.

## Build steps

- [x] 1. `workGoal` in `src/goals.ts`, `startWork()` und Befehl in `src/main.ts`,
  Symbol ruft `startWork()` auf. Done when: Build und Lint grün; die vier Regeln
  von `workGoal` mit einem kurzen Skript gegen das gebaute Modul geprüft.
- [x] 2. Knopf in Übersicht, „Alle Ziele“ und Ziel-Seite über einen Helfer in
  `view-dom.ts`, Stil in `styles.css`. Done when: Build und Lint grün; in einer
  nachgebauten Ansicht am Handy (360 px) und am PC sichtbar, klebt unten, nichts
  zu breit, Fokusrahmen sichtbar.
- [x] 3. Version 0.6.0 in `manifest.json`, `package.json`, `versions.json`.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":3934,"specSha256":"5975fed2b658348b2a481a17c3b0089f58f31e53f26d9649ce6ec07d88989ba6","branch":"refs/heads/feature/jetzt-arbeiten","head":"19b73c96627812062ec0420d971b34a042f58ad6","baseRef":"refs/heads/main","baseCommit":"7a3a4f63a12030a86f99012587d6e7c917bae33f","sourceTree":"ac29d6ab1d2a252a27fd258c7d9efa126365a954","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Anchor in BRAT auf 0.6.0 aktualisieren, die Übersicht öffnen und unten rechts „Jetzt arbeiten →“ antippen.

Expected:

Die Fokusansicht öffnet sich mit dem zuletzt gewählten Ziel. Ist es fertig oder pausiert, kommt das nächste aktive Ziel mit offenem Schritt; ist keins aktiv, öffnet sich „Alle Ziele“ mit Hinweis. Der Knopf steht auch in „Alle Ziele“ und auf der Ziel-Seite, wenn dort kein eigener „Jetzt arbeiten“-Knopf ist.
