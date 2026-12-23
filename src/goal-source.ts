import { App, TFile } from 'obsidian';
import { Goal, isGoalType, parseGoal } from './goals';

/** Folder names match in any case, so `ziele/` is the same as `Ziele/`. */
export function isInFolder(path: string, folder: string): boolean {
	return path.toLowerCase().startsWith(`${folder.toLowerCase()}/`);
}

/** A goal note lies in the goals folder or carries `type: Ziel`. */
export function isGoalFile(app: App, file: TFile, folder: string): boolean {
	return isInFolder(file.path, folder) || isGoalType(app.metadataCache.getFileCache(file)?.frontmatter);
}

export function goalFiles(app: App, folder: string): TFile[] {
	return app.vault.getMarkdownFiles().filter((file) => isGoalFile(app, file, folder));
}

/** Reads every goal note in the folder; a note that cannot be read is skipped and logged. */
export async function loadGoals(app: App, folder: string): Promise<Goal[]> {
	const goals: Goal[] = [];
	for (const file of goalFiles(app, folder)) {
		try {
			const cache = app.metadataCache.getFileCache(file);
			const content = await app.vault.cachedRead(file);
			goals.push(
				parseGoal({
					file: file.path,
					basename: file.basename,
					frontmatter: cache?.frontmatter,
					content,
					headings: cache?.headings?.map((h) => ({
						heading: h.heading,
						level: h.level,
						line: h.position.start.line,
					})) ?? [],
					listItems: cache?.listItems?.map((item) => ({
						line: item.position.start.line,
						parent: item.parent,
						task: item.task,
					})) ?? [],
				}),
			);
		} catch (error) {
			console.error(`Anchor: Ziel „${file.path}“ konnte nicht gelesen werden`, error);
		}
	}
	return goals;
}
