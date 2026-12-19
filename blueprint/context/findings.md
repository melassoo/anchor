# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-01 [P2] closed - Checkbox below a plain sub-bullet of a step counts as its own step

**File:** src/goals.ts:95
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** `readSteps` skips a checkbox only when its direct parent is a task. In `- [ ] A` / `  - Notiz` / `    - [ ] Unter`, "Unter" is an indented sub-point of step A but becomes a step (scratch run: steps `A, Unter, B`). After A is done the focus view shows "Unter" as the current step, against docs/bauanleitung.md:62 ("Unterpunkte unter einer Checkbox (eingerückte Zeilen) gehören zum Schritt und werden in der Fokusansicht nicht gezeigt"). The spec's data contract says "Elterneintrag kein Task", which is narrower than the quoted requirement. Writes are not affected: the line check still guards every write.
**Suggested fix:** Walk the parent chain (map line to item) and skip a task item when any ancestor is a task. Update the spec contract wording to "kein Vorfahr ist ein Task". No current requirement lost.
**Resolution:** Fixed in the repair checkpoint: `readSteps` walks the whole parent chain and skips a checkbox when any ancestor is a task; spec contract reworded to "kein Vorfahr ist ein Task"; scratch check covers `A / Notiz / Unter / B` -> steps A, B.
Closed 2026-12-19 by independent /audit (fresh subagent): src/goals.ts:90 walks the full parent chain with a cycle guard; scratch run of `A / Notiz / Unter / B / C` gives steps A, B, C without Unter. Spec data contract reads "kein Vorfahr". No new defect.

### F-02 [P3] closed - Every vault change anywhere redraws the focus view

**File:** src/main.ts:47
**Found:** 2026-12-19 by /audit (scope: current; lens: performance)
**Why it matters:** `metadataCache` `resolved` fires after each modification in the vault, not only at startup, so editing any unrelated note re-reads all goal notes and rebuilds the focus view DOM about every autosave. Cost is small for a few goal notes (unverified, no profiling), but a redraw landing between pointer down and up on a button can swallow that tap.
**Suggested fix:** Handle `resolved` once (for example `this.app.workspace.onLayoutReady` or unsubscribe after the first `resolved`), and rely on `changed`/`delete`/`rename` filtered by folder afterwards. No current requirement lost.
**Resolution:** Fixed: the `resolved` handler unsubscribes itself after the first event; later updates come only from folder-filtered `changed`, `delete` and `rename`.
Closed 2026-12-19 by independent /audit (fresh subagent): src/main.ts:48-52 calls `offref` inside the first `resolved` handler; the ref stays registered for unload, where a second `offref` is harmless. No new defect.

### F-03 [P3] closed - Fixed element id for the info box repeats across focus views

**File:** src/views/focus-view.ts:166
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** With two open focus views both info boxes use `id="anchor-info-box"`, so `aria-controls` on line 153 can point at the other view's box. Minor accessibility issue.
**Suggested fix:** Give each view a unique id (for example a counter per view instance) or drop `aria-controls` and keep `aria-expanded`. No current requirement lost.
**Resolution:** Fixed: each focus view gets its own id (`anchor-info-box-<n>`) for the box and `aria-controls`.
Closed 2026-12-19 by independent /audit (fresh subagent): src/views/focus-view.ts:36 assigns a per-instance id used at :157 and :170. No new defect.

### F-04 [P3] fixed - Rückgängig button is 36 px high, below the 44 px minimum

**File:** styles.css:271
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** docs/bauanleitung.md:148 and the spec require "Knöpfe mindestens 44 px hoch". `.anchor-undo-button` sets `min-height: 36px`; the 44 px toast around it is not clickable, so on the phone the tap target for a 5-second action is 36 px.
**Suggested fix:** Set `.anchor-undo-button` to `min-height: 44px` (border-radius 22px) and let the button define the toast height. No current requirement lost.
**Resolution:** Fixed: `.anchor-undo-button` now has `min-height: 44px` (radius 22px); the hint grows to 44 px with it.

### F-05 [P3] fixed - Focus restore reads the main window's document, so it fails in a popout window

**File:** src/views/focus-view.ts:268
**Found:** 2026-12-19 by /audit independent (scope: current; lens: quality)
**Why it matters:** `focusedKey` uses the global `document.activeElement`. When the focus view is moved to an Obsidian popout window (desktop), the active element lives in the popout's document, `contentEl.contains` is false, and every redraw (Erledigt, "Worum geht's?", goal switch) drops keyboard focus. That weakens "Bedienbar mit Tastatur" and the Step 3 done-when "Fokus bleibt auf dem gleichen Knopf" in that case. The main window is unaffected.
**Suggested fix:** Use `this.contentEl.doc.activeElement` (or Obsidian's `activeDocument`). No current requirement lost.
**Resolution:** Fixed: `focusedKey` reads `this.contentEl.doc.activeElement` and checks it with `instanceOf(HTMLElement)`, so it also works in a popout window.
