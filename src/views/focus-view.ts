import { ItemView } from 'obsidian';

export const VIEW_TYPE_FOCUS = 'anchor-fokus';

/** Placeholder until the focus view is built in feature 2. */
export class FocusView extends ItemView {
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
		this.contentEl.empty();
		this.contentEl.addClass('anchor-view');
		this.contentEl.createDiv({
			cls: 'anchor-placeholder',
			text: 'Hier entsteht die Fokusansicht.',
		});
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}
}
