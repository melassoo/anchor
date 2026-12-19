# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-01 [P2] fixed - Checkbox below a plain sub-bullet of a step counts as its own step

**File:** src/goals.ts:95
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** `readSteps` skips a checkbox only when its direct parent is a task. In `- [ ] A` / `  - Notiz` / `    - [ ] Unter`, "Unter" is an indented sub-point of step A but becomes a step (scratch run: steps `A, Unter, B`). After A is done the focus view shows "Unter" as the current step, against docs/bauanleitung.md:62 ("Unterpunkte unter einer Checkbox (eingerückte Zeilen) gehören zum Schritt und werden in der Fokusansicht nicht gezeigt"). The spec's data contract says "Elterneintrag kein Task", which is narrower than the quoted requirement. Writes are not affected: the line check still guards every write.
**Suggested fix:** Walk the parent chain (map line to item) and skip a task item when any ancestor is a task. Update the spec contract wording to "kein Vorfahr ist ein Task". No current requirement lost.
**Resolution:** Fixed in the repair checkpoint: `readSteps` walks the whole parent chain and skips a checkbox when any ancestor is a task; spec contract reworded to "kein Vorfahr ist ein Task"; scratch check covers `A / Notiz / Unter / B` -> steps A, B.

### F-02 [P3] fixed - Every vault change anywhere redraws the focus view

**File:** src/main.ts:47
**Found:** 2026-12-19 by /audit (scope: current; lens: performance)
**Why it matters:** `metadataCache` `resolved` fires after each modification in the vault, not only at startup, so editing any unrelated note re-reads all goal notes and rebuilds the focus view DOM about every autosave. Cost is small for a few goal notes (unverified, no profiling), but a redraw landing between pointer down and up on a button can swallow that tap.
**Suggested fix:** Handle `resolved` once (for example `this.app.workspace.onLayoutReady` or unsubscribe after the first `resolved`), and rely on `changed`/`delete`/`rename` filtered by folder afterwards. No current requirement lost.
**Resolution:** Fixed: the `resolved` handler unsubscribes itself after the first event; later updates come only from folder-filtered `changed`, `delete` and `rename`.

### F-03 [P3] fixed - Fixed element id for the info box repeats across focus views

**File:** src/views/focus-view.ts:166
**Found:** 2026-12-19 by /audit (scope: current; lens: quality)
**Why it matters:** With two open focus views both info boxes use `id="anchor-info-box"`, so `aria-controls` on line 153 can point at the other view's box. Minor accessibility issue.
**Suggested fix:** Give each view a unique id (for example a counter per view instance) or drop `aria-controls` and keep `aria-expanded`. No current requirement lost.
**Resolution:** Fixed: each focus view gets its own id (`anchor-info-box-<n>`) for the box and `aria-controls`.
