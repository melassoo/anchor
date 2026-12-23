import { ItemView, Notice, TFile, WorkspaceLeaf } from 'obsidian';
import type AnchorPlugin from '../main';
import { loadGoals } from '../goal-source';
import {
	Goal,
	goalColor,
	MAX_ACTIVE_GOALS,
	progress,
	selectActiveGoals,
	setActiveStatus,
	ShownGoal,
	sortGoals,
} from '../goals';
import { findByKey, focusedKey, renderOverviewLink, renderWorkNowButton, updateBottomInset } from './view-dom';
import { VIEW_TYPE_ALL_GOALS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW } from './view-types';

/** Below this width the page uses the phone layout, also in a narrow desktop tab. */
const NARROW_MAX_WIDTH = 600;

const LIMIT_HINT = 'Höchstens drei Ziele können aktiv sein. Schalte erst eins aus.';

/** A switch the user flipped; shown until the note's new state has been read back. */
interface PendingSwitch {
	active: boolean;
	written: boolean;
}

/** Going through the goals one at a time; the order is fixed when it starts. */
interface Review {
	files: string[];
	index: number;
}

/** Every goal as a gallery card, and a way to decide on each goal one at a time. */
export class AllGoalsView extends ItemView {
	private goals: Goal[] = [];
	private shown: ShownGoal[] = [];
	private readonly pending = new Map<string, PendingSwitch>();
	private review: Review | null = null;
	/** The goal whose card or review page last showed the limit hint, until the next decision. */
	private limitFile: string | null = null;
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

	private activeCount(): number {
		return this.goals.filter((goal) => this.isActive(goal)).length;
	}

	// Listeners sit on elements that each render throws away, so plain addEventListener is enough.
	private render(): void {
		if (!this.hasLoaded) return;
		const key = focusedKey(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width > 0) this.narrow = width < NARROW_MAX_WIDTH;

		this.contentEl.empty();
		if (this.review) this.renderReview(this.review);
		else this.renderGallery();
		if (key !== null) findByKey(this.contentEl, key)?.focus();
		updateBottomInset(this.contentEl);
	}

	private renderGallery(): void {
		const root = this.contentEl.createDiv({ cls: 'anchor-all-goals' });
		if (this.narrow) root.addClass('is-narrow');
		renderOverviewLink(root, () => void this.leaf.setViewState({ type: VIEW_TYPE_OVERVIEW, active: true }));

		const head = root.createDiv({ cls: 'anchor-all-head' });
		const titles = head.createDiv({ cls: 'anchor-all-titles' });
		titles.createEl('h1', { cls: 'anchor-all-title', text: 'Alle Ziele' });
		titles.createDiv({
			cls: 'anchor-all-hint',
			text: 'Aktive Ziele stehen in der Übersicht und in der Fokusansicht, höchstens drei.',
		});

		if (this.goals.length === 0) {
			root.createDiv({
				cls: 'anchor-all-hint',
				text: `Noch keine Ziele. Lege eine Notiz im Ordner „${this.plugin.settings.zieleOrdner}“ an oder setze im Frontmatter type: Ziel.`,
			});
			return;
		}
		const start = head.createEl('button', {
			cls: 'anchor-review-start',
			text: 'Ziele durchgehen →',
			attr: { 'data-anchor-key': 'review-start' },
		});
		start.addEventListener('click', () => this.startReview());

		const grid = root.createEl('ul', { cls: 'anchor-all-grid' });
		for (const goal of this.goals) this.renderCard(grid, goal);
		renderWorkNowButton(root, () => void this.plugin.startWork());
	}

	private renderCard(grid: HTMLElement, goal: Goal): void {
		const active = this.isActive(goal);
		const card = grid.createEl('li', {
			cls: `anchor-all-card anchor-color-${goalColor(goal, this.shown)}`,
		});
		if (!active) card.addClass('is-paused');

		const open = card.createEl('button', {
			cls: 'anchor-all-open',
			attr: { 'data-anchor-key': `card:${goal.file}` },
		});
		const name = open.createDiv({ cls: 'anchor-all-name' });
		name.createSpan({ cls: 'anchor-tile-dot', attr: { 'aria-hidden': 'true' } });
		name.createSpan({ text: goal.kurzname });
		if (goal.ziel) open.createDiv({ cls: 'anchor-all-ziel', text: goal.ziel });
		const bar = open.createDiv({ cls: 'anchor-tile-bar', attr: { 'aria-hidden': 'true' } });
		bar.createDiv({ cls: 'anchor-tile-fill' }).setCssProps({
			'--anchor-progress': `${Math.round(progress(goal) * 100)}%`,
		});
		open.addEventListener('click', () => void this.openGoalPage(goal));

		const toggle = card.createEl('button', {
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
		toggle.addEventListener('click', () => void this.decide(goal, !active));
		if (this.limitFile === goal.file) {
			card.createDiv({ cls: 'anchor-all-limit', text: LIMIT_HINT, attr: { role: 'status' } });
		}
	}

	private startReview(): void {
		this.limitFile = null;
		this.review = { files: this.goals.map((goal) => goal.file), index: 0 };
		this.render();
		findByKey(this.contentEl, 'review-yes')?.focus();
	}

	private endReview(): void {
		this.review = null;
		this.limitFile = null;
		this.render();
		findByKey(this.contentEl, 'review-start')?.focus();
	}

	/** One goal, large, with yes or no; a goal deleted meanwhile is skipped. */
	private renderReview(review: Review): void {
		while (review.index < review.files.length && !this.goalAt(review, review.index)) review.index++;
		const goal = this.goalAt(review, review.index);
		const root = this.contentEl.createDiv({ cls: 'anchor-review' });
		if (this.narrow) root.addClass('is-narrow');

		const top = root.createDiv({ cls: 'anchor-review-top' });
		const back = top.createEl('button', {
			cls: 'anchor-review-quiet',
			text: review.index > 0 && goal ? '‹ Zurück' : '‹ Alle Ziele',
			attr: { 'data-anchor-key': 'review-back' },
		});
		back.addEventListener('click', () => {
			if (review.index > 0 && goal) this.step(review, -1);
			else this.endReview();
		});
		if (goal) {
			const stop = top.createEl('button', {
				cls: 'anchor-review-quiet',
				text: 'Beenden',
				attr: { 'data-anchor-key': 'review-stop' },
			});
			stop.addEventListener('click', () => this.endReview());
		}

		if (!goal) {
			root.addClass('is-done');
			const body = root.createDiv({ cls: 'anchor-review-body' });
			body.createEl('h1', { cls: 'anchor-review-name', text: 'Alle Ziele durchgesehen.' });
			const actions = root.createDiv({ cls: 'anchor-review-actions' });
			const done = actions.createEl('button', {
				cls: 'anchor-review-yes',
				text: 'Fertig',
				attr: { 'data-anchor-key': 'review-done' },
			});
			done.addEventListener('click', () => this.endReview());
			return;
		}

		const active = this.isActive(goal);
		root.addClass(`anchor-color-${goalColor(goal, this.shown)}`);
		const body = root.createDiv({ cls: 'anchor-review-body' });
		body.createDiv({ cls: 'anchor-review-state', text: active ? 'Gerade aktiv' : 'Gerade pausiert' });
		body.createEl('h1', { cls: 'anchor-review-name', text: goal.kurzname });
		if (goal.ziel) body.createDiv({ cls: 'anchor-review-ziel', text: goal.ziel });
		if (goal.warum) {
			const why = body.createDiv({ cls: 'anchor-review-warum' });
			why.createDiv({ cls: 'anchor-review-label', text: 'Warum mir das wichtig ist' });
			why.createDiv({ text: goal.warum });
		}

		const actions = root.createDiv({ cls: 'anchor-review-actions' });
		if (this.limitFile === goal.file) {
			actions.createDiv({ cls: 'anchor-review-limit', text: LIMIT_HINT, attr: { role: 'status' } });
		}
		const busy = this.pending.has(goal.file);
		const yes = actions.createEl('button', {
			cls: 'anchor-review-yes',
			text: 'Ja, aktiv',
			attr: { 'data-anchor-key': 'review-yes' },
		});
		yes.disabled = busy;
		yes.addEventListener('click', () => void this.answer(review, goal, true));
		const no = actions.createEl('button', {
			cls: 'anchor-review-no',
			text: 'Nein, pausieren',
			attr: { 'data-anchor-key': 'review-no' },
		});
		no.disabled = busy;
		no.addEventListener('click', () => void this.answer(review, goal, false));
	}

	private goalAt(review: Review, index: number): Goal | null {
		const file = review.files[index];
		return this.goals.find((goal) => goal.file === file) ?? null;
	}

	/** Moves to the next or previous goal that still exists. */
	private step(review: Review, by: 1 | -1): void {
		let index = review.index + by;
		while (index > 0 && index < review.files.length && !this.goalAt(review, index)) index += by;
		review.index = Math.max(0, index);
		this.limitFile = null;
		this.render();
		findByKey(this.contentEl, review.index < review.files.length ? 'review-yes' : 'review-done')?.focus();
	}

	private async answer(review: Review, goal: Goal, active: boolean): Promise<void> {
		if (await this.decide(goal, active)) this.step(review, 1);
	}

	/**
	 * Sets a goal active or paused. Returns false when nothing was decided: the limit of
	 * three was reached, or the note could not be written.
	 */
	private async decide(goal: Goal, active: boolean): Promise<boolean> {
		if (this.pending.has(goal.file)) return false;
		if (active === this.isActive(goal)) {
			this.limitFile = null;
			return true;
		}
		if (active && this.activeCount() >= MAX_ACTIVE_GOALS) {
			this.limitFile = goal.file;
			this.render();
			return false;
		}
		const file = this.app.vault.getFileByPath(goal.file);
		if (!(file instanceof TFile)) {
			new Notice(`„${goal.kurzname}“ wurde nicht gefunden.`);
			return false;
		}
		this.limitFile = null;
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
			return false;
		}
		// The note's change event redraws every view; should it not come, read the notes anyway.
		this.contentEl.win.setTimeout(() => {
			if (this.pending.get(goal.file) === entry) void this.refresh();
		}, 2000);
		return true;
	}

	private async openGoalPage(goal: Goal): Promise<void> {
		await this.leaf.setViewState({ type: VIEW_TYPE_GOAL, state: { file: goal.file }, active: true });
	}
}
