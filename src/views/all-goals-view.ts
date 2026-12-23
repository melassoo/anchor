import { ItemView, Notice, TFile, WorkspaceLeaf } from 'obsidian';
import type AnchorPlugin from '../main';
import { loadGoals } from '../goal-source';
import { Goal, goalColor, MAX_ACTIVE_GOALS, selectActiveGoals, setActiveStatus, ShownGoal, sortGoals } from '../goals';
import { findByKey, focusedKey, renderOverviewLink, updateBottomInset } from './view-dom';
import { VIEW_TYPE_ALL_GOALS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW } from './view-types';

/** Below this width the page uses the phone layout, also in a narrow desktop tab. */
const NARROW_MAX_WIDTH = 600;

const LIMIT_HINT = 'Höchstens drei Ziele können aktiv sein. Schalte erst eins aus.';

/** A switch the user flipped; shown until the note's new state has been read back. */
interface PendingSwitch {
	active: boolean;
	written: boolean;
}

/** Every goal in one calm list, with a switch for which ones are active. */
export class AllGoalsView extends ItemView {
	private goals: Goal[] = [];
	private shown: ShownGoal[] = [];
	private readonly pending = new Map<string, PendingSwitch>();
	private hasLoaded = false;
	private narrow = false;
	private loadCount = 0;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: AnchorPlugin,
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_ALL_GOALS;
	}

	getDisplayText(): string {
		return 'Alle Ziele';
	}

	getIcon(): string {
		return 'list';
	}

	async onOpen(): Promise<void> {
		this.contentEl.addClass('anchor-content');
		this.registerDomEvent(this.contentEl.win, 'resize', () => this.onResize());
		await this.refresh();
	}

	onResize(): void {
		updateBottomInset(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width > 0 && (width < NARROW_MAX_WIDTH) !== this.narrow) this.render();
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}

	/** Re-reads the goal notes and redraws; a newer call wins over a slower older one. */
	async refresh(): Promise<void> {
		const count = ++this.loadCount;
		const goals = await loadGoals(this.app, this.plugin.settings.zieleOrdner);
		if (count !== this.loadCount) return;
		this.goals = sortGoals(goals);
		this.shown = selectActiveGoals(goals);
		// A switch already written now shows what the note says.
		for (const [file, entry] of this.pending) {
			if (entry.written) this.pending.delete(file);
		}
		this.hasLoaded = true;
		this.render();
	}

	private isActive(goal: Goal): boolean {
		return this.pending.get(goal.file)?.active ?? goal.aktiv;
	}

	// Listeners sit on elements that each render throws away, so plain addEventListener is enough.
	private render(): void {
		if (!this.hasLoaded) return;
		const key = focusedKey(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width > 0) this.narrow = width < NARROW_MAX_WIDTH;

		this.contentEl.empty();
		const root = this.contentEl.createDiv({ cls: 'anchor-all-goals' });
		if (this.narrow) root.addClass('is-narrow');
		renderOverviewLink(root, () => void this.leaf.setViewState({ type: VIEW_TYPE_OVERVIEW, active: true }));

		const head = root.createDiv({ cls: 'anchor-all-head' });
		head.createEl('h1', { cls: 'anchor-all-title', text: 'Alle Ziele' });
		head.createDiv({
			cls: 'anchor-all-hint',
			text: 'Aktive Ziele stehen in der Übersicht und in der Fokusansicht, höchstens drei.',
		});

		if (this.goals.length === 0) {
			root.createDiv({
				cls: 'anchor-all-hint',
				text: `Noch keine Ziele. Lege eine Notiz im Ordner „${this.plugin.settings.zieleOrdner}“ an oder setze im Frontmatter type: Ziel.`,
			});
		} else {
			const list = root.createEl('ul', { cls: 'anchor-all-list' });
			for (const goal of this.goals) this.renderRow(list, goal);
		}
		if (key !== null) findByKey(this.contentEl, key)?.focus();
		updateBottomInset(this.contentEl);
	}

	private renderRow(list: HTMLElement, goal: Goal): void {
		const active = this.isActive(goal);
		const row = list.createEl('li', {
			cls: `anchor-all-row anchor-color-${goalColor(goal, this.shown)}`,
		});
		if (!active) row.addClass('is-paused');
		const line = row.createDiv({ cls: 'anchor-all-line' });

		const name = line.createEl('button', {
			cls: 'anchor-all-name',
			attr: { 'data-anchor-key': `name:${goal.file}` },
		});
		name.createSpan({ cls: 'anchor-tile-dot', attr: { 'aria-hidden': 'true' } });
		name.createSpan({ text: goal.kurzname });
		name.addEventListener('click', () => void this.openGoalPage(goal));

		const toggle = line.createEl('button', {
			cls: 'anchor-switch',
			attr: {
				role: 'switch',
				'aria-checked': String(active),
				'aria-label': `${goal.kurzname} aktiv`,
				'data-anchor-key': `switch:${goal.file}`,
			},
		});
		toggle.createSpan({ cls: 'anchor-switch-text', text: active ? 'Aktiv' : 'Pausiert', attr: { 'aria-hidden': 'true' } });
		toggle.createSpan({ cls: 'anchor-switch-track', attr: { 'aria-hidden': 'true' } }).createSpan({ cls: 'anchor-switch-thumb' });
		if (this.pending.has(goal.file)) toggle.disabled = true;
		toggle.addEventListener('click', () => void this.flip(goal, row));
	}

	private async flip(goal: Goal, row: HTMLElement): Promise<void> {
		if (this.pending.has(goal.file)) return;
		const active = !this.isActive(goal);
		if (active && this.goals.filter((g) => this.isActive(g)).length >= MAX_ACTIVE_GOALS) {
			this.showLimitHint(row);
			return;
		}
		const file = this.app.vault.getFileByPath(goal.file);
		if (!(file instanceof TFile)) {
			new Notice(`„${goal.kurzname}“ wurde nicht gefunden.`);
			return;
		}
		const entry: PendingSwitch = { active, written: false };
		this.pending.set(goal.file, entry);
		this.render();
		try {
			await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
				setActiveStatus(fm, active);
			});
			entry.written = true;
		} catch (error) {
			console.error(`Anchor: Status von „${goal.file}“ konnte nicht gespeichert werden`, error);
			this.pending.delete(goal.file);
			new Notice(`„${goal.kurzname}“ konnte nicht geändert werden.`);
			await this.refresh();
			return;
		}
		// The note's change event redraws every view; should it not come, read the notes anyway.
		this.contentEl.win.setTimeout(() => {
			if (this.pending.get(goal.file) === entry) void this.refresh();
		}, 2000);
	}

	/** The quiet line under the row; it stays until the next redraw. */
	private showLimitHint(row: HTMLElement): void {
		for (const old of Array.from(this.contentEl.querySelectorAll('.anchor-all-limit'))) old.remove();
		row.createDiv({ cls: 'anchor-all-limit', text: LIMIT_HINT, attr: { role: 'status' } });
	}

	private async openGoalPage(goal: Goal): Promise<void> {
		await this.leaf.setViewState({ type: VIEW_TYPE_GOAL, state: { file: goal.file }, active: true });
	}
}
