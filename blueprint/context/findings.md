# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-01 [P1] closed - "Öffnen" legt für einen unauflösbaren Notiz-Link eine neue, leere Notiz an

**File:** src/views/view-dom.ts:61
**Found:** 2026-12-24 by /audit (scope: current; lens: all)
**Why it matters:** Alles ohne `schema:` wird als Notiz-Link gelesen (`src/goals.ts:361` `targetLink`, `src/goals.ts:435` `readGoalLink`). Kopiert der Nutzer eine Adresse ohne `https://`, z. B. `link: claude.ai/code/abc` oder `[Chat](claude.ai/code/abc)`, ruft „Öffnen“ `workspace.openLinkText` mit einem Ziel auf, das keine Notiz ist. Obsidian legt für einen unaufgelösten Link eine neue Notiz an, hier `claude.ai/code/abc.md` samt Ordnern. Anchor schreibt damit ungefragt Dateien in den Vault, obwohl es laut Projektplan nur Checkboxen und `status` schreibt. Belegt durch den Code-Pfad und das bekannte Verhalten von `openLinkText`; in Obsidian selbst nicht ausgeführt.
**Suggested fix:** In `openWorkLink` das Ziel vorher mit `app.metadataCache.getFirstLinkpathDest(getLinkpath(link.target), sourcePath)` auflösen; ohne Treffer nichts öffnen und einen `Notice` zeigen („„…“ wurde nicht gefunden.“). Optional: Text der Form `domain.tld/…` als `https://`-Adresse lesen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `openWorkLink` (src/views/view-dom.ts) löst Notiz-Links vorher mit `getFirstLinkpathDest(getLinkpath(…))` auf und zeigt ohne Treffer nur „„…“ wurde nicht gefunden.“. Text ohne Schema mit `www.` oder Pfad (`claude.ai/code/abc`) wird als `https://` gelesen (`schemelessUrl`, src/goals.ts), `Buch.Kapitel` und `….md` bleiben Notizen. Erneut geprüft am 2026-12-25 durch /audit current (Nachprüfung der Reparatur, beide Dateien vollständig gelesen): Browserprüfung `[[Fehlt]]` → kein Öffnen, Hinweis; `[[Arabisch]]` → Notiz geöffnet; `claude.ai/code/abc` → https-Adresse. Kein neuer Fehler gefunden. Geschlossen.

### F-02 [P3] closed - Schließende Klammer am Ende einer bloßen Adresse wird abgeschnitten

**File:** src/goals.ts:340
**Found:** 2026-12-24 by /audit (scope: current; lens: all)
**Why it matters:** `trimUrl` entfernt jedes `)` am Ende. Eine bloße Adresse wie `https://de.wikipedia.org/wiki/Anker_(Begriffsklärung)` öffnet dann eine falsche Seite. Selten bei Chat-Links, aber möglich.
**Suggested fix:** `)` nur entfernen, wenn die Adresse mehr `)` als `(` enthält. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `trimUrl` entfernt `)` nur, wenn es mehr `)` als `(` gibt, auch nach Satzzeichen. Erneut geprüft am 2026-12-25 durch /audit current: Fälle `…/Anker_(Begriff)`, `(siehe https://a.de/x)` und `https://a.de/x).` liefern die richtige Adresse. Kein neuer Fehler gefunden. Geschlossen.

### F-03 [P3] fixed - Markdown-Link mit Klammern in der Adresse öffnet eine abgeschnittene Adresse und lässt „)“ im Schritttext

**File:** src/goals.ts:333
**Found:** 2026-12-25 by /audit (scope: current; lens: all; independent review)
**Why it matters:** `MARKDOWN_LINK` liest das Ziel mit `[^)\s>]+` und endet am ersten `)`. Für `- [ ] Lesen [x](https://de.wikipedia.org/wiki/Anker_(Begriff))` liefert `findLink` die Adresse `https://de.wikipedia.org/wiki/Anker_(Begriff` (falsche Seite), und `cleanStepText` zeigt „Lesen x)“, weil auch `TRAILING_MARKDOWN_LINK` (Zeile 435) nicht greift. Gleiches gilt für ein Ziel in spitzen Klammern mit Leerzeichen, `[x](<Meine Notiz.md>)`: kein Link, Rohtext bleibt sichtbar. Per Skript gegen den gebauten `src/goals.ts` belegt. Selten bei Chat-Links, daher P3 (wie F-02 für bloße Adressen).
**Suggested fix:** Im Ziel eine Ebene ausgeglichener Klammern zulassen, z. B. `((?:[^()\s]|\([^()\s]*\))+)`, und `<…>` mit Leerzeichen als eigene Alternative `<([^>]+)>`; dieselbe Form in `TRAILING_MARKDOWN_LINK` übernehmen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `LINK_TARGET` in src/goals.ts erlaubt `<Ziel mit Leerzeichen>` und eine Ebene `(…)` in der Adresse; `MARKDOWN_LINK` und `TRAILING_MARKDOWN_LINK` nutzen ihn. Skriptfälle: `[x](https://de.wikipedia.org/wiki/Anker_(Begriff))` → ganze Adresse, Schritttext „Lesen“; `[x](<Meine Notiz.md>)` → Notiz „Meine Notiz“. Wartet auf erneute Prüfung.

### F-04 [P3] fixed - Am Handy steht „Öffnen“ über „Erledigt“, die Tab-Reihenfolge aber andersherum

**File:** styles.css:1489
**Found:** 2026-12-25 by /audit (scope: current; lens: all; independent review)
**Why it matters:** In der Fokusansicht wird „Öffnen“ im DOM nach „Erledigt“ angelegt (src/views/focus-view.ts:147) und unter 600 px nur per `flex-direction: column-reverse` nach oben gestellt. Mit Tastatur (Tablet, schmaler PC-Tab) springt der Fokus zuerst auf den unteren Knopf, dann nach oben; sichtbare und Fokus-Reihenfolge weichen ab (WCAG 2.4.3). Funktion bleibt erreichbar, daher P3.
**Suggested fix:** „Öffnen“ vor „Erledigt“ in `.anchor-actions` einfügen und am PC mit `order` (oder `flex-direction: row-reverse`) rechts zeigen, oder die Reihenfolge in beiden Layouts gleich lassen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: „Öffnen“ steht in src/views/focus-view.ts vor „Erledigt“, `.anchor-actions` am Handy `flex-direction: column` statt `column-reverse`. Browserprüfung: Tab-Reihenfolge Öffnen → Erledigt, am Handy oben → unten, am PC links → rechts. Wartet auf erneute Prüfung.
