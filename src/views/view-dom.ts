import { App, getLinkpath, Notice, setIcon } from 'obsidian';
import type { WorkLink } from '../goals';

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

/** Opens where a step is worked on: an address in its app or browser, a note in a new tab beside Anchor. */
export function openWorkLink(app: App, link: WorkLink, sourcePath: string): void {
	if (link.kind === 'note') {
		// Obsidian creates a note for a link it cannot resolve; Anchor never writes notes that way.
		if (!app.metadataCache.getFirstLinkpathDest(getLinkpath(link.target), sourcePath)) {
			new Notice(`„${link.label}“ wurde nicht gefunden.`);
			return;
		}
		void app.workspace.openLinkText(link.target, sourcePath, 'tab');
		return;
	}
	// Written without a scheme: a note of that name wins over the guessed web address.
	const asNote = link.note;
	if (asNote !== undefined && app.metadataCache.getFirstLinkpathDest(getLinkpath(asNote), sourcePath)) {
		void app.workspace.openLinkText(asNote, sourcePath, 'tab');
		return;
	}
	window.open(link.url);
}

/** The "Öffnen" button that leads straight to a step's chat, document or note. */
export function renderOpenButton(parent: HTMLElement, app: App, link: WorkLink, sourcePath: string): HTMLElement {
	const button = parent.createEl('button', {
		cls: 'anchor-open',
		attr: { 'aria-label': `Öffnen: ${link.label}`, 'data-anchor-key': 'open' },
	});
	button.createSpan({ text: 'Öffnen' });
	setIcon(button.createSpan({ cls: 'anchor-open-icon', attr: { 'aria-hidden': 'true' } }), 'arrow-up-right');
	button.addEventListener('click', () => openWorkLink(app, link, sourcePath));
	return button;
}
