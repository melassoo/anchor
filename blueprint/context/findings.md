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
