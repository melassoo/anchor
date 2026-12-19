import { App, normalizePath, PluginSettingTab, Setting } from 'obsidian';
import type AnchorPlugin from './main';

export interface AnchorSettings {
	zieleOrdner: string;
	schonGeschafftOffen: boolean;
	/** Vault path of the goal last chosen in the focus view. */
	letztesZiel: string | null;
}

export const DEFAULT_SETTINGS: AnchorSettings = {
	zieleOrdner: 'Ziele',
	schonGeschafftOffen: true,
	letztesZiel: null,
};

/** Turns user input into a clean vault folder path; empty input means the default. */
export function cleanFolder(value: string): string {
	const trimmed = value.trim();
	if (trimmed === '') return DEFAULT_SETTINGS.zieleOrdner;
	const normalized = normalizePath(trimmed);
	return normalized === '/' ? DEFAULT_SETTINGS.zieleOrdner : normalized;
}

/** Builds settings from stored data, which may be missing or hand-edited. */
export function readSettings(stored: unknown): AnchorSettings {
	const data =
		typeof stored === 'object' && stored !== null
			? (stored as Record<string, unknown>)
			: {};
	return {
		zieleOrdner:
			typeof data.zieleOrdner === 'string'
				? cleanFolder(data.zieleOrdner)
				: DEFAULT_SETTINGS.zieleOrdner,
		schonGeschafftOffen:
			typeof data.schonGeschafftOffen === 'boolean'
				? data.schonGeschafftOffen
				: DEFAULT_SETTINGS.schonGeschafftOffen,
		letztesZiel: typeof data.letztesZiel === 'string' ? data.letztesZiel : null,
	};
}

export class AnchorSettingTab extends PluginSettingTab {
	plugin: AnchorPlugin;

	constructor(app: App, plugin: AnchorPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Ziele-Ordner')
			.setDesc('Jede Notiz in diesem Ordner ist ein Ziel.')
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.zieleOrdner)
					.setValue(this.plugin.settings.zieleOrdner)
					.onChange(async (value) => {
						this.plugin.settings.zieleOrdner = cleanFolder(value);
						await this.plugin.saveSettings();
						this.plugin.refreshViews();
					}),
			);

		new Setting(containerEl)
			.setName('„Schon geschafft“ am PC offen')
			.setDesc('Auf der Ziel-Seite am PC ist dieser Bereich beim Öffnen aufgeklappt.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.schonGeschafftOffen)
					.onChange(async (value) => {
						this.plugin.settings.schonGeschafftOffen = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
