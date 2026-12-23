import { setIcon } from 'obsidian';

/**
 * On phones Obsidian's navigation bar floats over the bottom of the view, and its
 * height differs by version and setting, so measure how far it reaches in.
 */
export function updateBottomInset(contentEl: HTMLElement): void {
	const bottom = contentEl.getBoundingClientRect().bottom;
	let overlap = 0;
	const bars = contentEl.doc.querySelectorAll<HTMLElement>('.mobile-navbar, .mobile-toolbar');
	for (const bar of Array.from(bars)) {
		const rect = bar.getBoundingClientRect();
		if (rect.height === 0 || rect.top >= bottom) continue;
		overlap = Math.max(overlap, bottom - rect.top);
	}
	contentEl.setCssProps({ '--anchor-bottom-inset': `${Math.ceil(overlap)}px` });
}

/** The `data-anchor-key` of the focused element inside the view, if any. */
export function focusedKey(contentEl: HTMLElement): string | null {
	const active = contentEl.doc.activeElement;
	if (!active?.instanceOf(HTMLElement) || !contentEl.contains(active)) return null;
	return active.dataset.anchorKey ?? null;
}

export function findByKey(contentEl: HTMLElement, key: string): HTMLElement | null {
	for (const el of Array.from(contentEl.querySelectorAll<HTMLElement>('[data-anchor-key]'))) {
		if (el.dataset.anchorKey === key) return el;
	}
	return null;
}

/** The small "‹ Übersicht" link back to the overview, in the same tab. */
export function renderOverviewLink(parent: HTMLElement, onClick: () => void): HTMLElement {
	const button = parent.createEl('button', {
		cls: 'anchor-back',
		text: '‹ Übersicht',
		attr: { 'data-anchor-key': 'overview' },
	});
	button.addEventListener('click', onClick);
	return button;
}

/** The quiet "Jetzt arbeiten" button that stays at the bottom of the view while it scrolls. */
export function renderWorkNowButton(parent: HTMLElement, onClick: () => void): HTMLElement {
	const bar = parent.createDiv({ cls: 'anchor-work-now-bar' });
	const button = bar.createEl('button', {
		cls: 'anchor-work-now',
		attr: { 'data-anchor-key': 'work-now' },
	});
	button.createSpan({ text: 'Jetzt arbeiten' });
	setIcon(button.createSpan({ cls: 'anchor-work-now-icon', attr: { 'aria-hidden': 'true' } }), 'arrow-right');
	button.addEventListener('click', onClick);
	return button;
}
