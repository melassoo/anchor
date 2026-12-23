export type GoalColor = 'teal' | 'braun' | 'blau';

export const GOAL_COLORS: GoalColor[] = ['teal', 'braun', 'blau'];

export const MAX_ACTIVE_GOALS = 3;

export interface Step {
	text: string;
	done: boolean;
	/** Kurzname, then the headings above the step. */
	path: string[];
	/** Zero-based line in the note. */
	line: number;
	/** The full line as read, used to check it is unchanged before writing. */
	lineText: string;
}

export interface Goal {
	/** Vault path of the note; identifies the goal. */
	file: string;
	kurzname: string;
	ziel: string | null;
	warum: string | null;
	geschafftWenn: string | null;
	/** Raw `gehoert_zu` text, usually a `[[link]]`. */
	gehoertZu: string | null;
	/** The colour from frontmatter, or null when missing or unknown. */
	farbe: GoalColor | null;
	aktiv: boolean;
	reihenfolge: number | null;
	steps: Step[];
}

/** A goal as shown, with its colour settled. */
export interface ShownGoal extends Goal {
	color: GoalColor;
}

export interface HeadingInput {
	heading: string;
	level: number;
	line: number;
}

export interface ListItemInput {
	line: number;
	/** Line of the parent list item, or negative for a top-level item. */
	parent: number;
	task?: string;
}

export interface NoteInput {
	file: string;
	basename: string;
	frontmatter: unknown;
	content: string;
	headings: HeadingInput[];
	listItems: ListItemInput[];
}

/** Indentation, any quote or callout markers (`> `), then the list marker. */
const LINE_START = String.raw`\s*(?:>\s*)*(?:[-*+]|\d+[.)])\s+`;
const CHECKBOX_LINE = new RegExp(String.raw`^${LINE_START}\[(.)\](?:\s+(.*))?$`);
const CHECKBOX_MARK = new RegExp(String.raw`^(${LINE_START})\[.\]`);

function asRecord(value: unknown): Record<string, unknown> {
	return typeof value === 'object' && value !== null
		? (value as Record<string, unknown>)
		: {};
}

function readText(value: unknown): string | null {
	return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/** `status: aktiv` marks an active goal; the older `aktiv: true` still counts so existing notes keep working. */
/** Property names count regardless of case (`Status` = `status`); an exactly lower-case name wins. */
function lowerCaseKeys(record: Record<string, unknown>): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(record)) {
		const lower = key.toLowerCase();
		if (!(lower in result) || key === lower) result[lower] = value;
	}
	return result;
}

function isActiveStatus(value: unknown): boolean {
	return hasWord(value, 'aktiv');
}

/** True when the value, or one entry of a list, is `word` in any case. */
function hasWord(value: unknown, word: string): boolean {
	const values = Array.isArray(value) ? value : [value];
	return values.some((v) => typeof v === 'string' && v.trim().toLowerCase() === word);
}

function readColor(value: unknown): GoalColor | null {
	return GOAL_COLORS.find((color) => hasWord(value, color)) ?? null;
}

function readNumber(value: unknown): number | null {
	const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
	return typeof number === 'number' && Number.isFinite(number) ? number : null;
}

function splitLines(content: string): string[] {
	return content.split('\n').map((line) => line.replace(/\r$/, ''));
}

/** Path of headings in force at a line: the last heading per level, deeper ones reset by a higher one. */
function headingPathAt(headings: HeadingInput[], line: number): string[] {
	const stack: HeadingInput[] = [];
	for (const heading of headings) {
		if (heading.line >= line) break;
		while (stack.length > 0 && stack[stack.length - 1]!.level >= heading.level) {
			stack.pop();
		}
		stack.push(heading);
	}
	return stack.map((heading) => heading.heading);
}

function readSteps(note: NoteInput, kurzname: string): Step[] {
	const lines = splitLines(note.content);
	const headings = [...note.headings].sort((a, b) => a.line - b.line);
	const byLine = new Map(note.listItems.map((item) => [item.line, item]));
	// Anything indented under a checkbox, at any depth, belongs to that step.
	const isUnderTask = (item: ListItemInput): boolean => {
		const seen = new Set<number>();
		let parent = byLine.get(item.parent);
		while (parent && !seen.has(parent.line)) {
			if (parent.task !== undefined) return true;
			seen.add(parent.line);
			parent = byLine.get(parent.parent);
		}
		return false;
	};
	const steps: Step[] = [];
	for (const item of [...note.listItems].sort((a, b) => a.line - b.line)) {
		if (item.task === undefined || isUnderTask(item)) continue;
		const lineText = lines[item.line];
		if (lineText === undefined) continue;
		const match = CHECKBOX_LINE.exec(lineText);
		if (!match) continue;
		steps.push({
			text: (match[2] ?? '').trim(),
			done: match[1] !== ' ',
			path: [kurzname, ...headingPathAt(headings, item.line)],
			line: item.line,
			lineText,
		});
	}
	return steps;
}

/** A note marked as goal by `type: Ziel` (any case, also inside a list), wherever it lies in the vault. */
export function isGoalType(frontmatter: unknown): boolean {
	return hasWord(lowerCaseKeys(asRecord(frontmatter)).type, 'ziel');
}

/** Builds a goal from a note; frontmatter is untrusted and may be missing or mistyped. */
export function parseGoal(note: NoteInput): Goal {
	const fm = lowerCaseKeys(asRecord(note.frontmatter));
	const kurzname =
		typeof fm.kurzname === 'string' && fm.kurzname.trim() !== ''
			? fm.kurzname.trim()
			: note.basename;
	return {
		file: note.file,
		kurzname,
		ziel: readText(fm.ziel),
		warum: readText(fm.warum),
		geschafftWenn: readText(fm.geschafft_wenn),
		gehoertZu: readText(fm.gehoert_zu),
		farbe: readColor(fm.farbe),
		aktiv: isActiveStatus(fm.status) || fm.aktiv === true || hasWord(fm.aktiv, 'true'),
		reihenfolge: readNumber(fm.reihenfolge),
		steps: readSteps(note, kurzname),
	};
}

function compareGoals(a: Goal, b: Goal): number {
	if (a.reihenfolge !== b.reihenfolge) {
		if (a.reihenfolge === null) return 1;
		if (b.reihenfolge === null) return -1;
		return a.reihenfolge - b.reihenfolge;
	}
	return a.kurzname.localeCompare(b.kurzname, 'de');
}

/** The active goals to show, in order, at most three, each with a colour. */
export function selectActiveGoals(goals: Goal[]): ShownGoal[] {
	const shown = goals.filter((goal) => goal.aktiv).sort(compareGoals).slice(0, MAX_ACTIVE_GOALS);
	const used = new Set(shown.map((goal) => goal.farbe).filter((c) => c !== null));
	const free = GOAL_COLORS.filter((color) => !used.has(color));
	let next = 0;
	return shown.map((goal) => {
		if (goal.farbe !== null) return { ...goal, color: goal.farbe };
		const color = free.length > 0 ? free[next % free.length]! : GOAL_COLORS[next % GOAL_COLORS.length]!;
		next++;
		return { ...goal, color };
	});
}

/** All goals in the order of `reihenfolge`, then by name. */
export function sortGoals(goals: Goal[]): Goal[] {
	return [...goals].sort(compareGoals);
}

export function currentStep(goal: Goal): Step | null {
	return goal.steps.find((step) => !step.done) ?? null;
}

/** The open step after the current one, or null when the current one is the last open step. */
export function nextStep(goal: Goal): Step | null {
	const current = currentStep(goal);
	if (!current) return null;
	return goal.steps.find((step) => !step.done && step.line > current.line) ?? null;
}

/** Share of steps done, 0 to 1; 0 without steps. Drawn as a bar only, never shown as a number. */
export function progress(goal: Goal): number {
	if (goal.steps.length === 0) return 0;
	return doneSteps(goal).length / goal.steps.length;
}

export function doneSteps(goal: Goal): Step[] {
	return goal.steps.filter((step) => step.done);
}

/** The open steps after the current one, at most `max`. */
export function upcomingSteps(goal: Goal, max: number): Step[] {
	const current = currentStep(goal);
	if (!current) return [];
	return goal.steps.filter((step) => !step.done && step.line > current.line).slice(0, max);
}

/** The colour a goal is shown in: the same as in the focus view when active, else its own or teal. */
export function goalColor(goal: Goal, activeGoals: ShownGoal[]): GoalColor {
	return activeGoals.find((shown) => shown.file === goal.file)?.color ?? goal.farbe ?? 'teal';
}

export interface NoteLink {
	/** Link target as written, may include `#heading`. */
	target: string;
	text: string;
}

/** Reads `[[Note|Text]]`, `[[Note]]` or a bare note name, as Obsidian also writes frontmatter links. */
export function parseNoteLink(value: string | null): NoteLink | null {
	if (value === null) return null;
	const trimmed = value.trim();
	const inner = /^\[\[(.*)\]\]$/.exec(trimmed)?.[1] ?? trimmed;
	const [rawTarget = '', ...alias] = inner.split('|');
	const target = rawTarget.trim();
	if (target === '') return null;
	const text = alias.join('|').trim() || target.split('#')[0]!.trim() || target;
	return { target, text };
}

/** The line with its checkbox set to done (`[x]`) or open (`[ ]`). */
export function withCheckbox(lineText: string, done: boolean): string {
	return lineText.replace(CHECKBOX_MARK, `$1[${done ? 'x' : ' '}]`);
}

/**
 * Replaces exactly one line, but only if it still reads `expected`.
 * Returns null when the note changed, so nothing is written over someone else's edit.
 */
export function replaceLine(
	content: string,
	line: number,
	expected: string,
	replacement: string,
): string | null {
	const lines = content.split('\n');
	const raw = lines[line];
	if (raw === undefined) return null;
	const ending = raw.endsWith('\r') ? '\r' : '';
	if (raw.slice(0, raw.length - ending.length) !== expected) return null;
	lines[line] = replacement + ending;
	return lines.join('\n');
}

/** The frontmatter key matching `name` in any case; an exactly lower-case key wins. */
function keyFor(fm: Record<string, unknown>, name: string): string | null {
	if (name in fm) return name;
	return Object.keys(fm).find((key) => key.toLowerCase() === name) ?? null;
}

/**
 * Sets a goal active (`status: aktiv`) or paused (`status: pausiert`) in place, keeping the
 * key's spelling. Pausing also turns an older `aktiv: true` off, so the goal really stops.
 */
export function setActiveStatus(fm: Record<string, unknown>, active: boolean): void {
	fm[keyFor(fm, 'status') ?? 'status'] = active ? 'aktiv' : 'pausiert';
	const legacy = keyFor(fm, 'aktiv');
	if (!active && legacy !== null && (fm[legacy] === true || hasWord(fm[legacy], 'true'))) {
		fm[legacy] = false;
	}
}

/**
 * The goal "Jetzt arbeiten" opens, so nobody has to choose: the last chosen goal while it
 * still has an open step, else the next active goal with one, else the last or first active.
 */
export function workGoal(active: ShownGoal[], last: string | null): ShownGoal | null {
	if (active.length === 0) return null;
	const lastIndex = active.findIndex((goal) => goal.file === last);
	const start = lastIndex === -1 ? 0 : lastIndex;
	for (let offset = 0; offset < active.length; offset++) {
		const goal = active[(start + offset) % active.length]!;
		if (currentStep(goal) !== null) return goal;
	}
	return active[start]!;
}
