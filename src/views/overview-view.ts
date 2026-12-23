import { ItemView, setIcon, WorkspaceLeaf } from 'obsidian';
import type AnchorPlugin from '../main';
import { loadGoals } from '../goal-source';
import { currentStep, Goal, goalColor, otherGoals, progress, selectActiveGoals, ShownGoal } from '../goals';
import { findByKey, focusedKey, updateBottomInset } from './view-dom';
import { VIEW_TYPE_FOCUS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW } from './view-types';

/** Below this width the overview uses the phone layout, also in a narrow desktop tab. */
const NARROW_MAX_WIDTH = 600;

// Gives the "Weitere Ziele" list of each open overview its own element id for aria-controls.
let othersCount = 0;

/** The active goals at a glance, each leading to its goal page. */
export class OverviewView extends ItemView {
	private goals: ShownGoal[] = [];
	private others: Goal[] = [];
	/** "Weitere Ziele" starts closed and keeps its state across redraws. */
	private othersOpen = false;
	private readonly othersId = `anchor-others-${++othersCount}`;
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
		return VIEW_TYPE_OVERVIEW;
	}

	getDisplayText(): string {
		return 'Übersicht';
	}

	getIcon(): string {
		return 'layout-grid';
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
		this.goals = selectActiveGoals(goals);
		this.others = otherGoals(goals, this.goals);
		this.hasLoaded = true;
		this.render();
	}

	/** The goal last chosen in the focus view, else the first; the focus view shows the same one. */
	private chosenGoal(): ShownGoal | null {
		const last = this.plugin.settings.letztesZiel;
		return this.goals.find((goal) => goal.file === last) ?? this.goals[0] ?? null;
	}

	// Listeners sit on elements that each render throws away, so plain addEventListener is enough.
	private render(): void {
		if (!this.hasLoaded) return;
		const key = focusedKey(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width > 0) this.narrow = width < NARROW_MAX_WIDTH;

		this.contentEl.empty();
		const root = this.contentEl.createDiv({ cls: 'anchor-overview' });
		if (this.narrow) root.addClass('is-narrow');
		const chosen = this.chosenGoal();
		if (!chosen) {
			this.renderNoGoals(root);
		} else {
			this.renderTiles(root, chosen);
			if (!this.narrow) this.renderStage(root, chosen);
		}
		this.renderOthers(root);
		if (key !== null) findByKey(this.contentEl, key)?.focus();
		updateBottomInset(this.contentEl);
	}

	private renderNoGoals(root: HTMLElement): void {
		root.createEl('h1', { cls: 'anchor-overview-empty', text: 'Noch keine aktiven Ziele' });
		root.createDiv({
			cls: 'anchor-overview-hint',
			text: `Setze in einer Notiz im Ordner „${this.plugin.settings.zieleOrdner}“ im Frontmatter status: aktiv.`,
		});
	}

	private renderTiles(root: HTMLElement, chosen: ShownGoal): void {
		const section = root.createDiv({ cls: 'anchor-overview-goals' });
		section.createEl('h1', { cls: 'anchor-label', text: 'Deine großen Ziele' });
		const grid = section.createDiv({ cls: 'anchor-tiles' });
		for (const goal of this.goals) {
			const tile = grid.createEl('button', {
				cls: `anchor-tile anchor-color-${goal.color}`,
				attr: { 'data-anchor-key': `tile:${goal.file}` },
			});
			if (!this.narrow && goal.file === chosen.file) tile.addClass('is-chosen');
			const head = tile.createDiv({ cls: 'anchor-tile-head' });
			head.createSpan({ cls: 'anchor-tile-dot' });
			head.createSpan({ cls: 'anchor-tile-name', text: goal.kurzname });
			const bar = tile.createDiv({ cls: 'anchor-tile-bar', attr: { 'aria-hidden': 'true' } });
			bar.createDiv({ cls: 'anchor-tile-fill' }).setCssProps({
				'--anchor-progress': `${Math.round(progress(goal) * 100)}%`,
			});
			tile.addEventListener('click', () => void this.openGoalPage(goal));
		}
	}

	private renderStage(root: HTMLElement, goal: ShownGoal): void {
		const step = currentStep(goal);
		const text = step
			? step.text
			: goal.steps.length > 0
				? `„${goal.kurzname}“ ist erledigt.`
				: 'Noch keine Schritte';
		const stage = root.createEl('button', {
			cls: `anchor-stage anchor-color-${goal.color}`,
			attr: { 'aria-label': `Fokusansicht öffnen: ${text}`, 'data-anchor-key': 'stage' },
		});
		stage.createSpan({ cls: 'anchor-stage-step', text });
		setIcon(stage.createSpan({ cls: 'anchor-stage-icon', attr: { 'aria-hidden': 'true' } }), 'arrow-right');
		stage.addEventListener('click', () => void this.leaf.setViewState({ type: VIEW_TYPE_FOCUS, active: true }));
	}

	/** The goals not shown above, on tap only, with a quiet line on who chose the ones above. */
	private renderOthers(root: HTMLElement): void {
		if (this.others.length === 0) return;
		const wrap = root.createDiv({ cls: 'anchor-others' });
		const button = wrap.createEl('button', {
			cls: 'anchor-others-button',
			attr: {
				'aria-expanded': String(this.othersOpen),
				'aria-controls': this.othersId,
				'data-anchor-key': 'others',
			},
		});
		button.createSpan({ text: 'Weitere Ziele' });
		setIcon(button.createSpan({ cls: 'anchor-others-chevron' }), this.othersOpen ? 'chevron-up' : 'chevron-down');
		button.addEventListener('click', () => {
			this.othersOpen = !this.othersOpen;
			this.render();
		});
		if (!this.othersOpen) return;
		const list = wrap.createDiv({ cls: 'anchor-others-list', attr: { id: this.othersId } });
		list.createDiv({ cls: 'anchor-others-hint', text: 'Oben stehen deine Ziele mit status: aktiv, höchstens drei.' });
		for (const goal of this.others) {
			const item = list.createEl('button', {
				cls: `anchor-others-item anchor-color-${goalColor(goal, this.goals)}`,
				attr: { 'data-anchor-key': `other:${goal.file}` },
			});
			item.createSpan({ cls: 'anchor-tile-dot' });
			item.createSpan({ text: goal.kurzname });
			item.addEventListener('click', () => void this.openGoalPage(goal));
		}
	}

	private async openGoalPage(goal: Goal): Promise<void> {
		await this.leaf.setViewState({ type: VIEW_TYPE_GOAL, state: { file: goal.file }, active: true });
	}
}
