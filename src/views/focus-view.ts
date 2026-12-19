import { ItemView, Notice, setIcon, TFile, WorkspaceLeaf } from 'obsidian';
import type AnchorPlugin from '../main';
import { loadGoals } from '../goal-source';
import {
	currentStep,
	nextStep,
	replaceLine,
	selectActiveGoals,
	ShownGoal,
	Step,
	withCheckbox,
} from '../goals';

export const VIEW_TYPE_FOCUS = 'anchor-fokus';

const UNDO_MS = 5000;

// Gives each open focus view its own element id for aria-controls.
let infoBoxCount = 0;

interface UndoInfo {
	file: string;
	line: number;
	openLine: string;
	doneLine: string;
}

/** The work place: one step, large, on the colour of its goal. */
export class FocusView extends ItemView {
	private goals: ShownGoal[] = [];
	private infoOpen = false;
	private busy = false;
	private undo: UndoInfo | null = null;
	private undoTimer: number | null = null;
	private loadCount = 0;
	private readonly infoBoxId = `anchor-info-box-${++infoBoxCount}`;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: AnchorPlugin,
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_FOCUS;
	}

	getDisplayText(): string {
		return 'Anchor';
	}

	getIcon(): string {
		return 'target';
	}

	async onOpen(): Promise<void> {
		this.contentEl.addClass('anchor-content');
		this.registerDomEvent(this.contentEl.win, 'resize', () => this.updateBottomInset());
		await this.refresh();
	}

	onResize(): void {
		this.updateBottomInset();
	}

	/**
	 * On phones Obsidian's navigation bar floats over the bottom of the view, and its
	 * height differs by version and setting, so measure how far it reaches in.
	 */
	private updateBottomInset(): void {
		const bottom = this.contentEl.getBoundingClientRect().bottom;
		let overlap = 0;
		const bars = this.contentEl.doc.querySelectorAll<HTMLElement>('.mobile-navbar, .mobile-toolbar');
		for (const bar of Array.from(bars)) {
			const rect = bar.getBoundingClientRect();
			if (rect.height === 0 || rect.top >= bottom) continue;
			overlap = Math.max(overlap, bottom - rect.top);
		}
		this.contentEl.setCssProps({ '--anchor-bottom-inset': `${Math.ceil(overlap)}px` });
	}

	async onClose(): Promise<void> {
		this.clearUndo();
		this.contentEl.empty();
	}

	/** Re-reads the goal notes and redraws; a newer call wins over a slower older one. */
	async refresh(): Promise<void> {
		const count = ++this.loadCount;
		const goals = await loadGoals(this.app, this.plugin.settings.zieleOrdner);
		if (count !== this.loadCount) return;
		this.goals = selectActiveGoals(goals);
		this.render();
	}

	private selectedGoal(): ShownGoal | null {
		const wanted = this.plugin.settings.letztesZiel;
		return this.goals.find((goal) => goal.file === wanted) ?? this.goals[0] ?? null;
	}

	// Listeners sit on elements that each render throws away, so plain addEventListener is enough.
	private render(): void {
		const focusedKey = this.focusedKey();
		const { contentEl } = this;
		contentEl.empty();
		const goal = this.selectedGoal();
		const root = contentEl.createDiv({ cls: 'anchor-focus' });
		root.addClass(goal ? `anchor-color-${goal.color}` : 'anchor-color-none');

		if (!goal) {
			this.renderNoGoals(root);
		} else {
			this.renderGoalButtons(root, goal);
			this.renderGoal(root, goal);
		}
		this.renderUndo(root);
		this.restoreFocus(focusedKey);
		this.updateBottomInset();
	}

	private renderNoGoals(root: HTMLElement): void {
		root.createEl('h1', { cls: 'anchor-task', text: 'Noch keine aktiven Ziele' });
		root.createDiv({
			cls: 'anchor-hint',
			text: `Setze in einer Notiz im Ordner „${this.plugin.settings.zieleOrdner}“ im Frontmatter aktiv: true.`,
		});
	}

	private renderGoalButtons(root: HTMLElement, selected: ShownGoal): void {
		const group = root.createDiv({ cls: 'anchor-goals', attr: { role: 'group', 'aria-label': 'Deine Ziele' } });
		for (const goal of this.goals) {
			const isSelected = goal.file === selected.file;
			const button = group.createEl('button', {
				cls: `anchor-goal-button anchor-color-${goal.color}`,
				text: goal.kurzname,
				attr: { 'aria-pressed': String(isSelected), 'data-anchor-key': `goal:${goal.file}` },
			});
			if (isSelected) button.addClass('is-selected');
			button.addEventListener('click', () => void this.selectGoal(goal.file));
		}
	}

	private renderGoal(root: HTMLElement, goal: ShownGoal): void {
		const step = currentStep(goal);
		if (step) {
			this.renderInfo(root, goal, step);
			root.createEl('h1', { cls: 'anchor-task', text: step.text });
			const done = root.createEl('button', {
				cls: 'anchor-done',
				attr: { 'data-anchor-key': 'done' },
			});
			setIcon(done.createSpan({ cls: 'anchor-done-icon' }), 'check');
			done.createSpan({ text: 'Erledigt' });
			done.addEventListener('click', () => void this.complete(goal, step));
		} else if (goal.steps.length > 0) {
			root.createEl('h1', { cls: 'anchor-task', text: `„${goal.kurzname}“ ist erledigt.` });
		} else {
			root.createEl('h1', { cls: 'anchor-task', text: 'Noch keine Schritte' });
			const link = root.createEl('a', {
				cls: 'anchor-note-link',
				text: 'Notiz öffnen',
				href: goal.file,
				attr: { 'data-anchor-key': 'note' },
			});
			link.addEventListener('click', (event) => {
				event.preventDefault();
				void this.app.workspace.openLinkText(goal.file, '', 'tab');
			});
		}
	}

	private renderInfo(root: HTMLElement, goal: ShownGoal, step: Step): void {
		const wrap = root.createDiv({ cls: 'anchor-info' });
		const button = wrap.createEl('button', {
			cls: 'anchor-info-button',
			attr: {
				'aria-expanded': String(this.infoOpen),
				'aria-controls': this.infoBoxId,
				'data-anchor-key': 'info',
			},
		});
		setIcon(button.createSpan({ cls: 'anchor-info-icon' }), 'target');
		button.createSpan({ text: 'Worum geht’s?' });
		const chevron = button.createSpan({ cls: 'anchor-info-chevron' });
		setIcon(chevron, this.infoOpen ? 'chevron-up' : 'chevron-down');
		button.addEventListener('click', () => {
			this.infoOpen = !this.infoOpen;
			this.render();
		});
		if (!this.infoOpen) return;
		const box = wrap.createDiv({ cls: 'anchor-info-box', attr: { id: this.infoBoxId } });
		box.createDiv({ text: step.path.join(' › ') });
		const after = nextStep(goal);
		const lastPart = step.path[step.path.length - 1] ?? goal.kurzname;
		box.createDiv({ text: after ? `Danach: ${after.text}` : `Danach ist „${lastPart}“ fertig.` });
	}

	private renderUndo(root: HTMLElement): void {
		if (!this.undo) return;
		const toast = root.createDiv({ cls: 'anchor-undo', attr: { role: 'status' } });
		toast.createSpan({ text: 'Erledigt · ' });
		const button = toast.createEl('button', {
			cls: 'anchor-undo-button',
			text: 'Rückgängig',
			attr: { 'data-anchor-key': 'undo' },
		});
		button.addEventListener('click', () => void this.revert());
	}

	private async selectGoal(file: string): Promise<void> {
		if (this.plugin.settings.letztesZiel === file && this.selectedGoal()?.file === file) return;
		this.plugin.settings.letztesZiel = file;
		this.infoOpen = false;
		this.render();
		await this.plugin.saveSettings();
	}

	private async complete(goal: ShownGoal, step: Step): Promise<void> {
		if (this.busy) return;
		const doneLine = withCheckbox(step.lineText, true);
		const written = await this.writeLine(goal.file, step.line, step.lineText, doneLine);
		if (!written) return;
		step.done = true;
		this.showUndo({ file: goal.file, line: step.line, openLine: step.lineText, doneLine });
	}

	private async revert(): Promise<void> {
		const undo = this.undo;
		if (!undo || this.busy) return;
		this.clearUndo();
		const written = await this.writeLine(undo.file, undo.line, undo.doneLine, undo.openLine);
		if (!written) return;
		const step = this.goals
			.find((goal) => goal.file === undo.file)
			?.steps.find((s) => s.line === undo.line);
		if (step) step.done = false;
		this.render();
	}

	/** Writes one line through vault.process, only if it still holds what the view showed. */
	private async writeLine(path: string, line: number, expected: string, replacement: string): Promise<boolean> {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (!(file instanceof TFile)) {
			new Notice('Die Notiz zu diesem Ziel wurde nicht gefunden.');
			void this.refresh();
			return false;
		}
		this.busy = true;
		let changed = false;
		try {
			await this.app.vault.process(file, (data) => {
				const result = replaceLine(data, line, expected, replacement);
				if (result === null) return data;
				changed = true;
				return result;
			});
		} catch (error) {
			console.error('Anchor: Schritt konnte nicht gespeichert werden', error);
			new Notice('Der Schritt konnte nicht gespeichert werden.');
			return false;
		} finally {
			this.busy = false;
		}
		if (!changed) {
			new Notice('Die Notiz hat sich inzwischen geändert. Anchor zeigt jetzt den aktuellen Stand.');
			void this.refresh();
		}
		return changed;
	}

	private showUndo(undo: UndoInfo): void {
		this.clearUndo();
		this.undo = undo;
		this.undoTimer = window.setTimeout(() => {
			this.undoTimer = null;
			this.undo = null;
			this.render();
		}, UNDO_MS);
		this.render();
	}

	private clearUndo(): void {
		if (this.undoTimer !== null) window.clearTimeout(this.undoTimer);
		this.undoTimer = null;
		this.undo = null;
	}

	private focusedKey(): string | null {
		const active = this.contentEl.doc.activeElement;
		if (!active?.instanceOf(HTMLElement) || !this.contentEl.contains(active)) return null;
		return active.dataset.anchorKey ?? null;
	}

	/** Redrawing replaces the buttons; put keyboard focus back on the matching one. */
	private restoreFocus(key: string | null): void {
		if (key === null) return;
		const target =
			this.findByKey(key) ?? (key === 'undo' ? this.findByKey('done') : null);
		target?.focus();
	}

	private findByKey(key: string): HTMLElement | null {
		for (const el of Array.from(this.contentEl.querySelectorAll<HTMLElement>('[data-anchor-key]'))) {
			if (el.dataset.anchorKey === key) return el;
		}
		return null;
	}
}
