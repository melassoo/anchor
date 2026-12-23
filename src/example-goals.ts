import { App, normalizePath, TFolder } from 'obsidian';

export interface ExampleGoal {
	name: string;
	content: string;
}

export const EXAMPLE_GOALS: ExampleGoal[] = [
	{
		name: 'Website',
		content: `---
kurzname: Website
ziel: Eine Website für meinen KI-Workshop ist online, und man kann sich darüber anmelden.
warum: Damit Leute meinen KI-Workshop finden, ohne dass ich jeden einzeln ansprechen muss.
geschafft_wenn: die erste Anmeldung über die Website kommt.
gehoert_zu: "[[KI-Workshop]]"
farbe: teal
status: aktiv
reihenfolge: 1
---

## Inhalte erstellen
### Startseite fertig
- [x] Die Überschrift steht
- [ ] Die Texte für die Startseite stehen
- [ ] Der Call-to-Action ist festgelegt

### Über-mich-Seite fertig
- [ ] Ein Foto ist ausgewählt
`,
	},
	{
		name: 'KI-Workshop',
		content: `---
kurzname: KI-Workshop
ziel: Der erste KI-Workshop hat mit mindestens fünf Teilnehmenden stattgefunden.
warum: Ich möchte zeigen, wie KI im Alltag wirklich hilft, und damit Geld verdienen.
geschafft_wenn: der erste Workshop vorbei ist und alle Teilnehmenden Feedback gegeben haben.
farbe: braun
status: aktiv
reihenfolge: 2
---

## Inhalt
- [x] Das Thema des ersten Workshops steht
- [ ] Der Ablauf für drei Stunden ist geplant
  - Begrüßung und Kennenlernen
  - Drei Übungen zum Mitmachen
- [ ] Die Folien sind fertig

## Organisation
- [ ] Ein Raum ist gebucht
- [ ] Der Termin steht
`,
	},
	{
		name: 'SaaS-Idee',
		content: `---
kurzname: SaaS-Idee
ziel: Ich weiß, ob meine SaaS-Idee genug Leute anspricht, um sie zu bauen.
warum: Damit ich nur dann Zeit hineinstecke, wenn es wirklich Bedarf gibt.
geschafft_wenn: zehn Gespräche mit möglichen Kunden geführt sind.
farbe: blau
status: aktiv
reihenfolge: 3
---

## Idee schärfen
- [ ] Das Problem ist in einem Satz beschrieben
- [ ] Die Zielgruppe ist benannt

## Gespräche
- [ ] Zehn mögliche Gesprächspartner sind gefunden
- [ ] Die Fragen für die Gespräche stehen
`,
	},
];

export interface CreateResult {
	created: string[];
	skipped: string[];
}

/** Creates the folder chain one level at a time; fails if a file sits where a folder should be. */
async function ensureFolder(app: App, folder: string): Promise<void> {
	let path = '';
	for (const part of folder.split('/')) {
		path = path === '' ? part : `${path}/${part}`;
		const existing = app.vault.getAbstractFileByPath(path);
		if (existing === null) {
			await app.vault.createFolder(path);
		} else if (!(existing instanceof TFolder)) {
			throw new Error(`„${path}“ ist eine Datei, kein Ordner.`);
		}
	}
}

/** Adds the example goals to the folder; notes that already exist are left untouched. */
export async function createExampleGoals(
	app: App,
	folder: string,
): Promise<CreateResult> {
	await ensureFolder(app, folder);
	const result: CreateResult = { created: [], skipped: [] };
	for (const goal of EXAMPLE_GOALS) {
		const path = normalizePath(`${folder}/${goal.name}.md`);
		if (app.vault.getAbstractFileByPath(path) !== null) {
			result.skipped.push(goal.name);
			continue;
		}
		await app.vault.create(path, goal.content);
		result.created.push(goal.name);
	}
	return result;
}
