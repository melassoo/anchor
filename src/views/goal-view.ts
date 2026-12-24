import { ItemView, setIcon, ViewStateResult, WorkspaceLeaf } from 'obsidian';
import type AnchorPlugin from '../main';
import { loadGoals } from '../goal-source';
import {
	currentStep,
	doneSteps,
	Goal,
	GoalColor,
	goalColor,
	NoteLink,
	parseNoteLink,
	selectActiveGoals,
	ShownGoal,
	upcomingSteps,
	workLink,
} from '../goals';
import {
	findByKey,
	focusedKey,
	renderOpenButton,
	renderOverviewLink,
	renderWorkNowButton,
	updateBottomInset,
} from './view-dom';
import { VIEW_TYPE_FOCUS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW } from './view-types';

/** Below this width the page uses the phone layout, also in a narrow desktop tab. */
const NARROW_MAX_WIDTH = 600;
const UPCOMING_MAX = 3;

type Section = 'done' | 'next' | 'more';
type OpenSections = Record<Section, boolean>;

// Gives each section of each open goal page its own element id for aria-controls.
let sectionCount = 0;

/** Sense and path of one goal, light and calm. */
export class GoalView extends ItemView {
	private goalFile: string | null = null;
	private goal: Goal | null = null;
	private color: GoalColor = 'teal';
	private isActive = false;
	private hasActiveGoals = false;
	private hasLoaded = false;
	private narrow = false;
	/** Null until the page was first drawn at a known width; then kept across redraws. */
	private openSections: OpenSections | null = null;
	private loadCount = 0;
	private readonly idPrefix = `anchor-goal-${++sectionCount}`;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: AnchorPlugin,
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_GOAL;
	}

	getDisplayText(): string {
		return this.goal?.kurzname ?? 'Ziel';
	}

	getIcon(): string {
		return 'flag';
	}

	getState(): Record<string, unknown> {
		return { ...super.getState(), file: this.goalFile };
	}

	async setState(state: unknown, result: ViewStateResult): Promise<void> {
		const file = typeof state === 'object' && state !== null ? (state as Record<string, unknown>).file : null;
		const next = typeof file === 'string' ? file : null;
		if (next === null || next !== this.goalFile) {
			this.goalFile = next;
			this.openSections = null;
		}
		await this.refresh();
		await super.setState(state, result);
	}

	async onOpen(): Promise<void> {
		this.contentEl.addClass('anchor-content');
		this.registerDomEvent(this.contentEl.win, 'resize', () => this.onResize());
		await this.refresh();
	}

	onResize(): void {
		updateBottomInset(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width === 0) return;
		if ((width < NARROW_MAX_WIDTH) !== this.narrow || this.openSections === null) this.render();
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}

	/** Re-reads the goal notes and redraws; a newer call wins over a slower older one. */
	async refresh(): Promise<void> {
		const count = ++this.loadCount;
		const goals = await loadGoals(this.app, this.plugin.settings.zieleOrdner);
		if (count !== this.loadCount) return;
		const active = selectActiveGoals(goals);
		if (this.goalFile === null) this.goalFile = this.fallbackFile(active);
		this.goal = goals.find((goal) => goal.file === this.goalFile) ?? null;
		this.isActive = active.some((goal) => goal.file === this.goalFile);
		this.hasActiveGoals = active.length > 0;
		this.color = this.goal ? goalColor(this.goal, active) : 'teal';
		this.hasLoaded = true;
		this.render();
	}

	private fallbackFile(active: ShownGoal[]): string | null {
		const last = this.plugin.settings.letztesZiel;
		return active.find((goal) => goal.file === last)?.file ?? active[0]?.file ?? null;
	}

	private initialOpen(narrow: boolean): OpenSections {
		return { done: !narrow && this.plugin.settings.schonGeschafftOffen, next: false, more: false };
	}

	// Listeners sit on elements that each render throws away, so plain addEventListener is enough.
	private render(): void {
		if (!this.hasLoaded) return;
		const key = focusedKey(this.contentEl);
		const width = this.contentEl.clientWidth;
		if (width > 0) {
			this.narrow = width < NARROW_MAX_WIDTH;
			this.openSections ??= this.initialOpen(this.narrow);
		}
		const open = this.openSections ?? this.initialOpen(this.narrow);

		this.contentEl.empty();
		const root = this.contentEl.createDiv({ cls: `anchor-goal-page anchor-color-${this.color}` });
		if (this.narrow) root.addClass('is-narrow');
		renderOverviewLink(root, () => void this.leaf.setViewState({ type: VIEW_TYPE_OVERVIEW, active: true }));
		const goal = this.goal;
		if (!goal) {
			this.renderMissing(root);
		} else if (this.narrow) {
			this.renderHead(root, goal);
			this.renderWhy(root, goal);
			this.renderNow(root, goal);
			this.renderDone(root, goal, open);
			this.renderNext(root, goal, open);
			this.renderMore(root, goal, open);
		} else {
			const columns = root.createDiv({ cls: 'anchor-goal-columns' });
			const sense = columns.createDiv({ cls: 'anchor-goal-sense' });
			this.renderHead(sense, goal);
			this.renderWhy(sense, goal);
			this.renderFacts(sense, goal);
			const way = columns.createDiv({ cls: 'anchor-goal-way' });
			this.renderNow(way, goal);
			this.renderDone(way, goal, open);
			this.renderNext(way, goal, open);
		}
		// The "Gerade dran" card already has its own "Jetzt arbeiten" for this goal; never show two.
		const hasOwnWorkButton = goal !== null && this.isActive && currentStep(goal) !== null;
		if (!hasOwnWorkButton) renderWorkNowButton(root, () => void this.plugin.startWork());
		if (key !== null) findByKey(this.contentEl, key)?.focus();
		updateBottomInset(this.contentEl);
	}

	private renderMissing(root: HTMLElement): void {
		const text = this.goalFile === null && !this.hasActiveGoals
			? 'Noch keine aktiven Ziele'
			: 'Dieses Ziel wurde nicht gefunden.';
		root.createEl('h1', { cls: 'anchor-goal-name', text });
	}

	private renderHead(parent: HTMLElement, goal: Goal): void {
		const head = parent.createDiv({ cls: 'anchor-goal-head' });
		head.createSpan({ cls: 'anchor-label', text: 'Ziel' });
		const title = head.createEl('h1', { cls: 'anchor-goal-name' });
		const button = title.createEl('button', {
			cls: 'anchor-goal-name-button',
			text: goal.kurzname,
			attr: { 'data-anchor-key': 'name', title: 'Notiz öffnen' },
		});
		button.addEventListener('click', () => void this.app.workspace.openLinkText(goal.file, '', 'tab'));
		if (goal.ziel) head.createEl('p', { cls: 'anchor-goal-sentence', text: goal.ziel });
	}

	private renderWhy(parent: HTMLElement, goal: Goal): void {
		if (!goal.warum) return;
		const card = parent.createDiv({ cls: 'anchor-why' });
		card.createSpan({ cls: 'anchor-label', text: 'Warum mir das wichtig ist' });
		card.createDiv({ cls: 'anchor-why-text', text: goal.warum });
	}

	private renderFacts(parent: HTMLElement, goal: Goal): void {
		const link = parseNoteLink(goal.gehoertZu);
		if (!goal.geschafftWenn && !link) return;
		const facts = parent.createDiv({ cls: 'anchor-facts' });
		if (goal.geschafftWenn) {
			const card = facts.createDiv({ cls: 'anchor-fact' });
			card.createSpan({ cls: 'anchor-label', text: 'Geschafft, wenn' });
			card.createDiv({ text: goal.geschafftWenn });
		}
		if (link) {
			const card = facts.createDiv({ cls: 'anchor-fact' });
			card.createSpan({ cls: 'anchor-label', text: 'Gehört zu' });
			this.renderParentLink(card.createDiv(), goal, link);
		}
	}

	private renderParentLink(parent: HTMLElement, goal: Goal, link: NoteLink): void {
		const a = parent.createEl('a', {
			cls: 'anchor-parent-link',
			text: link.text,
			href: link.target,
			attr: { 'data-anchor-key': 'parent' },
		});
		a.addEventListener('click', (event) => {
			event.preventDefault();
			void this.app.workspace.openLinkText(link.target, goal.file, 'tab');
		});
	}

	private renderNow(parent: HTMLElement, goal: Goal): void {
		const card = parent.createDiv({ cls: 'anchor-now' });
		card.createSpan({ cls: 'anchor-label', text: 'Gerade dran' });
		const step = currentStep(goal);
		const link = workLink(goal, step);
		if (!step) {
			const text = goal.steps.length > 0 ? `„${goal.kurzname}“ ist erledigt.` : 'Noch keine Schritte';
			card.createDiv({ cls: 'anchor-now-step', text });
			if (goal.steps.length === 0) this.renderNoteLink(card, goal);
			if (link) renderOpenButton(card.createDiv({ cls: 'anchor-now-actions' }), this.app, link, goal.file);
			return;
		}
		card.createDiv({ cls: 'anchor-now-step', text: step.text });
		const path = step.path.slice(1);
		if (path.length > 0) card.createDiv({ cls: 'anchor-now-path', text: path.join(' › ') });
		if (!this.isActive && !link) return;
		const actions = card.createDiv({ cls: 'anchor-now-actions' });
		if (this.isActive) {
			const button = actions.createEl('button', {
				cls: 'anchor-work',
				attr: { 'data-anchor-key': 'work' },
			});
			button.createSpan({ text: 'Jetzt arbeiten' });
			setIcon(button.createSpan({ cls: 'anchor-work-icon' }), 'arrow-right');
			button.addEventListener('click', () => void this.startWork(goal));
		}
		if (link) renderOpenButton(actions, this.app, link, goal.file);
	}

	private renderNoteLink(parent: HTMLElement, goal: Goal): void {
		const link = parent.createEl('a', {
			cls: 'anchor-goal-note-link',
			text: 'Notiz öffnen',
			href: goal.file,
			attr: { 'data-anchor-key': 'note' },
		});
		link.addEventListener('click', (event) => {
			event.preventDefault();
			void this.app.workspace.openLinkText(goal.file, '', 'tab');
		});
	}

	private renderDone(parent: HTMLElement, goal: Goal, open: OpenSections): void {
		const steps = doneSteps(goal);
		if (steps.length === 0) return;
		const list = this.renderSection(parent, 'done', 'Schon geschafft', open);
		if (!list) return;
		for (const step of steps) {
			const item = list.createDiv({ cls: 'anchor-list-item is-done' });
			setIcon(item.createSpan({ cls: 'anchor-list-check' }), 'check');
			item.createSpan({ text: step.text });
		}
	}

	private renderNext(parent: HTMLElement, goal: Goal, open: OpenSections): void {
		const steps = upcomingSteps(goal, UPCOMING_MAX);
		if (steps.length === 0) return;
		const list = this.renderSection(parent, 'next', 'Was danach kommt', open);
		if (!list) return;
		for (const step of steps) {
			const item = list.createDiv({ cls: 'anchor-list-item' });
			item.createSpan({ cls: 'anchor-list-circle' });
			item.createSpan({ text: step.text });
		}
	}

	private renderMore(parent: HTMLElement, goal: Goal, open: OpenSections): void {
		const link = parseNoteLink(goal.gehoertZu);
		if (!goal.geschafftWenn && !link) return;
		const list = this.renderSection(parent, 'more', 'Mehr zum Ziel', open);
		if (!list) return;
		list.addClass('is-more');
		if (goal.geschafftWenn) {
			const row = list.createDiv();
			row.createSpan({ cls: 'anchor-more-label', text: 'Geschafft, wenn: ' });
			row.appendText(goal.geschafftWenn);
		}
		if (link) {
			const row = list.createDiv();
			row.createSpan({ cls: 'anchor-more-label', text: 'Gehört zu: ' });
			this.renderParentLink(row, goal, link);
		}
	}

	/** Draws a collapsible section and returns its list element when open. */
	private renderSection(parent: HTMLElement, section: Section, title: string, open: OpenSections): HTMLElement | null {
		const isOpen = open[section];
		const id = `${this.idPrefix}-${section}`;
		const wrap = parent.createDiv({ cls: 'anchor-section' });
		const button = wrap.createEl('button', {
			cls: 'anchor-section-button',
			attr: { 'aria-expanded': String(isOpen), 'aria-controls': id, 'data-anchor-key': `section:${section}` },
		});
		button.createSpan({ text: title });
		const chevron = button.createSpan({ cls: 'anchor-section-chevron' });
		setIcon(chevron, isOpen ? 'chevron-up' : 'chevron-down');
		button.addEventListener('click', () => {
			this.openSections = { ...open, [section]: !isOpen };
			this.render();
		});
		return isOpen ? wrap.createDiv({ cls: 'anchor-section-list', attr: { id } }) : null;
	}

	private async startWork(goal: Goal): Promise<void> {
		this.plugin.settings.letztesZiel = goal.file;
		await this.plugin.saveSettings();
		await this.leaf.setViewState({ type: VIEW_TYPE_FOCUS, active: true });
		this.plugin.refreshViews();
	}
}
