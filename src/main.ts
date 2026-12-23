import { debounce, Notice, Plugin, TAbstractFile, WorkspaceLeaf } from 'obsidian';
import { createExampleGoals } from './example-goals';
import { goalFiles, isGoalFile, loadGoals } from './goal-source';
import { selectActiveGoals, ShownGoal, workGoal } from './goals';
import { AnchorSettings, AnchorSettingTab, readSettings } from './settings';
import { AllGoalsView } from './views/all-goals-view';
import { FocusView } from './views/focus-view';
import { GoalView } from './views/goal-view';
import { OverviewView } from './views/overview-view';
import { VIEW_TYPE_ALL_GOALS, VIEW_TYPE_FOCUS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW } from './views/view-types';

const ANCHOR_VIEW_TYPES = [VIEW_TYPE_FOCUS, VIEW_TYPE_GOAL, VIEW_TYPE_OVERVIEW, VIEW_TYPE_ALL_GOALS];

export default class AnchorPlugin extends Plugin {
	settings!: AnchorSettings;
	/** Goal notes at the last redraw, so a note that stops being a goal still triggers one. */
	private goalPaths = new Set<string>();

	/** Coalesces bursts of vault events, e.g. a sync touching several notes. */
	private readonly scheduleRefresh = debounce(() => this.refreshViews(), 150, true);

	async onload() {
		await this.loadSettings();

		this.registerView(VIEW_TYPE_FOCUS, (leaf) => new FocusView(leaf, this));
		this.registerView(VIEW_TYPE_GOAL, (leaf) => new GoalView(leaf, this));
		this.registerView(VIEW_TYPE_OVERVIEW, (leaf) => new OverviewView(leaf, this));
		this.registerView(VIEW_TYPE_ALL_GOALS, (leaf) => new AllGoalsView(leaf, this));

		this.addRibbonIcon('target', 'Jetzt arbeiten', () => void this.startWork());
		this.addCommand({
			id: 'work-now',
			name: 'Jetzt arbeiten',
			callback: () => void this.startWork(),
		});
		this.addCommand({
			id: 'open',
			name: 'Öffnen',
			callback: () => void this.openView(VIEW_TYPE_FOCUS),
		});

		this.addCommand({
			id: 'open-overview',
			name: 'Übersicht öffnen',
			callback: () => void this.openView(VIEW_TYPE_OVERVIEW),
		});

		this.addCommand({
			id: 'open-all-goals',
			name: 'Alle Ziele öffnen',
			callback: () => void this.openView(VIEW_TYPE_ALL_GOALS),
		});

		// Opens the goal page of the goal last chosen, without the way through the overview.
		this.addCommand({
			id: 'open-goal-page',
			name: 'Ziel-Seite öffnen',
			callback: () => void this.openView(VIEW_TYPE_GOAL, {}),
		});

		this.addCommand({
			id: 'create-example-goals',
			name: 'Beispiel-Ziele anlegen',
			callback: () => void this.addExampleGoals(),
		});

		this.addSettingTab(new AnchorSettingTab(this.app, this));
		this.watchGoalNotes();
	}

	private watchGoalNotes() {
		const touchesGoals = (path: string) => {
			if (this.goalPaths.has(path)) return true;
			const file = this.app.vault.getFileByPath(path);
			return file !== null && isGoalFile(this.app, file, this.settings.zieleOrdner);
		};
		this.registerEvent(
			this.app.metadataCache.on('changed', (file) => {
				if (touchesGoals(file.path)) this.scheduleRefresh();
			}),
		);
		// Startup indexing may finish after a restored view first drew. Later `resolved`
		// events follow every vault change, so listen only for the first one.
		const onFirstResolved = this.app.metadataCache.on('resolved', () => {
			this.app.metadataCache.offref(onFirstResolved);
			this.scheduleRefresh();
		});
		this.registerEvent(onFirstResolved);
		this.registerEvent(
			this.app.vault.on('delete', (file: TAbstractFile) => {
				if (touchesGoals(file.path)) this.scheduleRefresh();
			}),
		);
		this.registerEvent(
			this.app.vault.on('rename', (file: TAbstractFile, oldPath: string) => {
				if (touchesGoals(file.path) || touchesGoals(oldPath)) this.scheduleRefresh();
			}),
		);
	}

	/** Redraws every open Anchor view from the notes. */
	refreshViews() {
		this.goalPaths = new Set(goalFiles(this.app, this.settings.zieleOrdner).map((file) => file.path));
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_FOCUS)) {
			if (leaf.view instanceof FocusView) void leaf.view.refresh();
		}
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_GOAL)) {
			if (leaf.view instanceof GoalView) void leaf.view.refresh();
		}
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_OVERVIEW)) {
			if (leaf.view instanceof OverviewView) void leaf.view.refresh();
		}
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_ALL_GOALS)) {
			if (leaf.view instanceof AllGoalsView) void leaf.view.refresh();
		}
	}

	/** Opens the focus view on a goal Anchor picks itself; without active goals, "Alle Ziele". */
	async startWork() {
		let goal: ShownGoal | null;
		try {
			const goals = await loadGoals(this.app, this.settings.zieleOrdner);
			goal = workGoal(selectActiveGoals(goals), this.settings.letztesZiel);
		} catch (error) {
			console.error('Anchor: Ziele konnten nicht gelesen werden', error);
			new Notice('Die Ziele konnten nicht gelesen werden.');
			return;
		}
		if (!goal) {
			await this.openView(VIEW_TYPE_ALL_GOALS);
			new Notice('Noch kein Ziel aktiv. Schalte hier eins ein.');
			return;
		}
		if (goal.file !== this.settings.letztesZiel) {
			this.settings.letztesZiel = goal.file;
			try {
				await this.saveSettings();
			} catch (error) {
				console.error('Anchor: Ziel konnte nicht gemerkt werden', error);
				new Notice('Das Ziel konnte nicht gemerkt werden.');
			}
		}
		await this.openView(VIEW_TYPE_FOCUS);
		this.refreshViews();
	}

	async addExampleGoals() {
		const folder = this.settings.zieleOrdner;
		try {
			const { created, skipped } = await createExampleGoals(this.app, folder);
			const parts: string[] = [];
			if (created.length > 0) {
				parts.push(`Angelegt in „${folder}“: ${created.join(', ')}.`);
			}
			if (skipped.length > 0) {
				parts.push(`Schon vorhanden, nicht verändert: ${skipped.join(', ')}.`);
			}
			new Notice(parts.join(' '));
		} catch (error) {
			console.error('Anchor: Beispiel-Ziele konnten nicht angelegt werden', error);
			const reason = error instanceof Error ? error.message : String(error);
			new Notice(`Beispiel-Ziele konnten nicht angelegt werden. ${reason}`);
		}
	}

	/** Shows a view in the existing Anchor tab, so the views replace each other instead of piling up tabs. */
	async openView(viewType: string, state?: Record<string, unknown>) {
		const { workspace } = this.app;
		const leaf: WorkspaceLeaf =
			this.findAnchorLeaf() ?? workspace.getLeaf('tab');
		if (state !== undefined || leaf.view.getViewType() !== viewType) {
			await leaf.setViewState({ type: viewType, active: true, state });
		}
		await workspace.revealLeaf(leaf);
	}

	private findAnchorLeaf(): WorkspaceLeaf | null {
		for (const type of ANCHOR_VIEW_TYPES) {
			const leaf = this.app.workspace.getLeavesOfType(type)[0];
			if (leaf) return leaf;
		}
		return null;
	}

	async loadSettings() {
		this.settings = readSettings(await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
