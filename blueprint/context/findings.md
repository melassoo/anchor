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

### F-03 [P3] closed - Markdown-Link mit Klammern in der Adresse öffnet eine abgeschnittene Adresse und lässt „)“ im Schritttext

**File:** src/goals.ts:333
**Found:** 2026-12-25 by /audit (scope: current; lens: all; independent review)
**Why it matters:** `MARKDOWN_LINK` liest das Ziel mit `[^)\s>]+` und endet am ersten `)`. Für `- [ ] Lesen [x](https://de.wikipedia.org/wiki/Anker_(Begriff))` liefert `findLink` die Adresse `https://de.wikipedia.org/wiki/Anker_(Begriff` (falsche Seite), und `cleanStepText` zeigt „Lesen x)“, weil auch `TRAILING_MARKDOWN_LINK` (Zeile 435) nicht greift. Gleiches gilt für ein Ziel in spitzen Klammern mit Leerzeichen, `[x](<Meine Notiz.md>)`: kein Link, Rohtext bleibt sichtbar. Per Skript gegen den gebauten `src/goals.ts` belegt. Selten bei Chat-Links, daher P3 (wie F-02 für bloße Adressen).
**Suggested fix:** Im Ziel eine Ebene ausgeglichener Klammern zulassen, z. B. `((?:[^()\s]|\([^()\s]*\))+)`, und `<…>` mit Leerzeichen als eigene Alternative `<([^>]+)>`; dieselbe Form in `TRAILING_MARKDOWN_LINK` übernehmen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `LINK_TARGET` in src/goals.ts erlaubt `<Ziel mit Leerzeichen>` und eine Ebene `(…)` in der Adresse; `MARKDOWN_LINK` und `TRAILING_MARKDOWN_LINK` nutzen ihn. Skriptfälle: `[x](https://de.wikipedia.org/wiki/Anker_(Begriff))` → ganze Adresse, Schritttext „Lesen“; `[x](<Meine Notiz.md>)` → Notiz „Meine Notiz“. Wartet auf erneute Prüfung. Erneut geprüft am 2026-12-25 durch /audit independent current (frische Prüfung des ganzen Deltas 47185be..85ade43, Skript gegen den gebauten src/goals.ts): `[x](https://de.wikipedia.org/wiki/Anker_(Begriff))` → ganze Adresse, Text „Lesen“; `(siehe [x](https://a.de/x_(y)))` → `https://a.de/x_(y)`, Text „Text (siehe x)“; `[x](<Meine Notiz.md#Teil>)` → Notiz „Meine Notiz#Teil“; `[x](<javascript:alert(1)>)` bleibt gesperrt; `[x](a(b(c)))` (zwei Ebenen) bleibt wie vorgesehen Rohtext. Die neue Zielform ist linear (Alternativen schließen sich aus; 5000 × `(b` in 0,1 ms). Kein neuer Fehler durch die Reparatur; die langsame Leerzeichen-Vorsilbe von `TRAILING_MARKDOWN_LINK` stammt aus 539273a und steht als F-05. Geschlossen.

### F-04 [P3] closed - Am Handy steht „Öffnen“ über „Erledigt“, die Tab-Reihenfolge aber andersherum

**File:** styles.css:1489
**Found:** 2026-12-25 by /audit (scope: current; lens: all; independent review)
**Why it matters:** In der Fokusansicht wird „Öffnen“ im DOM nach „Erledigt“ angelegt (src/views/focus-view.ts:147) und unter 600 px nur per `flex-direction: column-reverse` nach oben gestellt. Mit Tastatur (Tablet, schmaler PC-Tab) springt der Fokus zuerst auf den unteren Knopf, dann nach oben; sichtbare und Fokus-Reihenfolge weichen ab (WCAG 2.4.3). Funktion bleibt erreichbar, daher P3.
**Suggested fix:** „Öffnen“ vor „Erledigt“ in `.anchor-actions` einfügen und am PC mit `order` (oder `flex-direction: row-reverse`) rechts zeigen, oder die Reihenfolge in beiden Layouts gleich lassen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: „Öffnen“ steht in src/views/focus-view.ts vor „Erledigt“, `.anchor-actions` am Handy `flex-direction: column` statt `column-reverse`. Browserprüfung: Tab-Reihenfolge Öffnen → Erledigt, am Handy oben → unten, am PC links → rechts. Wartet auf erneute Prüfung. Erneut geprüft am 2026-12-25 durch /audit independent current: src/views/focus-view.ts:139-148 legt `.anchor-actions` mit „Öffnen“ vor „Erledigt“ an; styles.css:1443-1499 zeigt die Gruppe am PC als Zeile (links → rechts) und unter 600 px mit `flex-direction: column` (oben → unten), DOM-, Bild- und Tab-Reihenfolge sind also gleich. `.anchor-focus .anchor-actions .anchor-done` setzt `margin-top: 0` mit höherer Spezifität als die Handy-Regel; der Fokusrahmen kommt aus `.anchor-focus button:focus-visible`. Ziel-Seite: „Jetzt arbeiten“ vor „Öffnen“ wie in der Spec. Kein neuer Fehler. Geschlossen.

### F-05 [P2] fixed - Lange Leerzeichenfolge in einer Schrittzeile friert Obsidian ein

**File:** src/goals.ts:437
**Found:** 2026-12-25 by /audit (scope: current; lens: performance; independent review)
**Why it matters:** `TRAILING_MARKDOWN_LINK` ist nicht verankert und beginnt mit `\s*[-–—:|]?\s*`. Ohne passenden Link am Ende probiert die Engine jede Startstelle einer Leerzeichenfolge mit jeder Aufteilung auf die beiden `\s*` durch: kubischer Aufwand. Gemessen gegen den gebauten src/goals.ts mit `'a' + ' '.repeat(n) + 'b'`: `cleanStepText` braucht bei 1000 Leerzeichen 0,25 s, bei 2000 1,9 s, bei 5000 über 30 s. `cleanStepText` läuft für jeden Schritt bei jedem Neueinlesen der Ziele im Hauptthread; solange eine solche Zeile (z. B. eingefügter Text mit vielen Leer- oder Tabzeichen) in einer Ziel-Notiz steht, friert die App bei jeder Änderung ein, am Handy länger. Eingabe selten, daher P2. Die Vorsilbe besteht seit 539273a; die F-03-Reparatur hat sie nicht eingeführt.
**Suggested fix:** Die Vorsilbe eindeutig machen, z. B. `\s*(?:[-–—:|]\s*)?`, oder nur ersetzen, wenn die Zeile auf `)` endet. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `TRAILING_MARKDOWN_LINK` hat keine `\s*`-Vorsilbe mehr, Trennzeichen schneidet `trimSeparators` mit einer Schleife ab, ebenso am Ende von `cleanStepText`; `LINK_END` ersetzt die sich überlappenden Leerzeichen-Läufe in `MARKDOWN_LINK`; das Schema in `BARE_URL` ist auf 32 Zeichen begrenzt. Skript: 1000, 5000 und 50000 Leer- bzw. Tabzeichen in fünf Formen je unter 200 ms. Wartet auf erneute Prüfung.

### F-06 [P2] fixed - Markdown-Link auf eine Überschrift einer Notiz öffnet eine Webadresse

**File:** src/goals.ts:362
**Found:** 2026-12-25 by /audit (scope: current; lens: quality; independent review)
**Why it matters:** `schemelessUrl` hält nur Text mit `.md` am Ende für eine Notiz. Ein Markdown-Link auf eine Überschrift oder einen Block, wie Obsidian ihn bei abgeschalteten Wikilinks selbst schreibt, `[x](Plan.md#Abschnitt)` oder `[x](Plan.md#^block)`, passt auf `SCHEMELESS_ADDRESS` (`.md` gilt als Länderendung, `#…` als Pfad). Per Skript belegt: `findLink('Lesen [x](Plan.md#Abschnitt)')` → `https://Plan.md#Abschnitt`; ebenso `01.Projekte/Plan.md#Abschnitt` und die Property `link: 1.Projekte/Plan`. „Öffnen“ startet dann den Browser auf einer fremden Domain statt die Notiz in einem Tab zu öffnen, und der Notizname geht als Hostname nach außen. Das bricht die Zusage aus der F-01-Reparatur („….md bleiben Notizen“) und die Spec („Notizen in einem neuen Tab“). Betrifft nur Notizen ohne Leerzeichen im Namen, daher P2.
**Suggested fix:** In `schemelessUrl` `.md` auch vor `#` oder `?` als Notiz werten (`/\.md(?:[#?]|$)/i`); optional zuerst `getFirstLinkpathDest` versuchen und nur ohne Treffer als Adresse lesen. Kein bestehendes Verhalten geht verloren.
**Resolution:** Repariert am 2026-12-25: `schemelessUrl` wertet `.md` auch vor `#`, `?` oder `|` als Notiz; die Endung nach dem letzten Punkt muss klein geschrieben sein, `01.Projekte/Plan` bleibt also eine Notiz. Adressen ohne Schema merken sich ihren Text (`note`), und `openWorkLink` öffnet zuerst eine Notiz dieses Namens, sonst die Webadresse. Skript: `[x](Plan.md#Abschnitt)`, `#^block`, `01.Projekte/Plan.md#Teil`, `link: 1.Projekte/Plan` → Notiz; `claude.ai/code/abc` → https. Wartet auf erneute Prüfung.
