export type GoalColor = 'teal' | 'braun' | 'blau';

export const GOAL_COLORS: GoalColor[] = ['teal', 'braun', 'blau'];

export const MAX_ACTIVE_GOALS = 3;

/** Where a step or goal is worked on: a web or app address, or another note. */
export type WorkLink =
	/** `note`: the text as written when it had no scheme; opened as a note first when one has that name. */
	| { kind: 'url'; url: string; label: string; note?: string }
	| { kind: 'note'; target: string; label: string };

export interface Step {
	/** The step as shown, with link syntax reduced to its text. */
	text: string;
	/** The first link in the step line or in the lines indented under it. */
	link: WorkLink | null;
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
	/** The goal's fixed place of work from the `link` property. */
	link: WorkLink | null;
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
		const raw = (match[2] ?? '').trim();
		const link = findLink(raw) ?? findLinkBelow(lines, item.line);
		steps.push({
			text: cleanStepText(raw),
			link,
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
		link: readGoalLink(fm.link),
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

/*
 * `[text](target)`, `[[note|text]]` and bare `scheme://` addresses. Every open run has an upper
 * bound, so a pasted line full of `[` or `<` costs linear time instead of freezing the app.
 */
/** A markdown link target: `<with spaces>`, or an address that may hold one level of `(…)`. */
const LINK_TARGET = String.raw`(?:<([^<>]{1,2048})>|((?:[^()\s]|\([^()\s]{0,512}\)){1,2048}))`;
/** Optional `"title"`, then `)`; the space runs never overlap, so a long run cannot make matching slow. */
const LINK_END = String.raw`[ \t]*(?:"[^"]{0,512}"[ \t]*)?\)`;
const MARKDOWN_LINK = new RegExp(String.raw`!?\[([^\[\]]{0,512})\]\([ \t]*${LINK_TARGET}${LINK_END}`, 'g');
const WIKI_LINK = /!?\[\[([^[\]]{1,512})\]\]/g;
const BARE_URL = /\b[a-z][a-z0-9+.-]{0,31}:\/\/[^\s<>]+/gi;
const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
/** Never opened, even when a note holds them: they run code instead of going somewhere. */
const BLOCKED_SCHEMES = new Set(['javascript', 'data', 'vbscript']);

/**
 * An address copied without its scheme: `www.…`, or a host with a path like `claude.ai/code/abc`.
 * A bare `Buch.Kapitel` stays a note name.
 */
const SCHEMELESS_ADDRESS =
	/^(?:[wW]{3}\.[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,24}(?:[/?#]\S*)?|[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,24}[/?#]\S*)$/;

/** German and French quotes count too: „https://a.de“ must not open `https://a.de“`. */
const URL_TRAILING = new Set(['.', ',', ';', ':', '!', '?', "'", '"', '’', '”', '“', '‘', '«', '»', ']']);

/** Drops sentence punctuation after an address, and a `)` only when it closes no `(` of the address. */
function trimUrl(url: string): string {
	// Counted once and walked back from the end, so a long run of `)` stays linear.
	let opens = 0;
	let closes = 0;
	for (const ch of url) {
		if (ch === '(') opens++;
		else if (ch === ')') closes++;
	}
	let end = url.length;
	while (end > 0) {
		const ch = url[end - 1]!;
		if (URL_TRAILING.has(ch)) end--;
		else if (ch === ')' && closes > opens) {
			closes--;
			end--;
		} else break;
	}
	return url.slice(0, end);
}

/**
 * Text without a scheme that looks like a web address, read as `https://`. `Plan.md`, `Plan.md#Teil`
 * and folder paths with a capital after the last dot (`01.Projekte/Plan`) stay note names.
 */
function schemelessUrl(text: string): string | null {
	if (/\.md(?:[#?|]|$)/i.test(text) || !SCHEMELESS_ADDRESS.test(text)) return null;
	return `https://${text}`;
}

function urlLabel(url: string): string {
	const host = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i.exec(url)?.[1];
	return host ? host.replace(/^www\./, '') : 'Link';
}

function urlLink(url: string, label: string | null): WorkLink | null {
	const scheme = SCHEME.exec(url)?.[1]?.toLowerCase();
	if (scheme === undefined || BLOCKED_SCHEMES.has(scheme)) return null;
	return { kind: 'url', url, label: label ?? urlLabel(url) };
}

/** Keeps the original text of a scheme-less address, so a note of that name still wins when opening. */
function withNote(link: WorkLink | null, text: string): WorkLink | null {
	return link?.kind === 'url' ? { ...link, note: text } : link;
}

function noteLink(value: string): WorkLink | null {
	const parsed = parseNoteLink(value);
	return parsed ? { kind: 'note', target: parsed.target, label: parsed.text } : null;
}

/** A markdown link target: an address with a scheme, else a note path. */
function targetLink(target: string, text: string): WorkLink | null {
	const label = text.trim() || null;
	if (SCHEME.test(target)) return urlLink(target, label);
	const address = schemelessUrl(target);
	if (address !== null) return withNote(urlLink(address, label), target);
	let decoded = target;
	try {
		decoded = decodeURI(target);
	} catch {
		// A broken %-escape stays as written; the note name is still worth trying.
	}
	const parsed = noteLink(decoded.replace(/\.md(?=#|$)/i, ''));
	return parsed && label ? { ...parsed, label } : parsed;
}

/** One link as written in a line: where it stands, how it shows in the text, and where it leads. */
interface LinkToken {
	index: number;
	end: number;
	kind: 'markdown' | 'wiki' | 'url';
	/** The words it shows as inside a sentence; a bare address shows as nothing. */
	shown: string;
	link: WorkLink | null;
}

/**
 * Every link in a line, in order, each found once and never overlapping another. All patterns are
 * bounded and each part of the line is searched once, so this is linear.
 */
function linkTokens(text: string): LinkToken[] {
	const spans: LinkToken[] = [];
	for (const m of text.matchAll(MARKDOWN_LINK)) {
		spans.push({
			index: m.index,
			end: m.index + m[0].length,
			kind: 'markdown',
			shown: m[1]!,
			link: targetLink((m[2] ?? m[3])!, m[1]!),
		});
	}
	for (const m of text.matchAll(WIKI_LINK)) {
		const link = noteLink(m[1]!);
		spans.push({ index: m.index, end: m.index + m[0].length, kind: 'wiki', shown: link?.label ?? m[1]!, link });
	}
	// A `[[…]]` inside a markdown link target belongs to that link: the earlier span wins.
	spans.sort((a, b) => a.index - b.index);
	const tokens: LinkToken[] = [];
	let at = 0;
	// Bare addresses only in the text between links, so none reaches into a link or swallows one.
	const addAddresses = (from: number, to: number) => {
		for (const m of text.slice(from, to).matchAll(BARE_URL)) {
			const url = trimUrl(m[0]);
			const index = from + m.index;
			// The punctuation trimUrl drops stays in the step's words.
			tokens.push({ index, end: index + url.length, kind: 'url', shown: '', link: urlLink(url, null) });
		}
	};
	for (const span of spans) {
		if (span.index < at) continue;
		addAddresses(at, span.index);
		tokens.push(span);
		at = span.end;
	}
	addAddresses(at, text.length);
	return tokens;
}

/** The first link written in a piece of text, whatever its syntax. */
export function findLink(text: string): WorkLink | null {
	return linkTokens(text).find((token) => token.link !== null)?.link ?? null;
}

/** Quote or callout depth (`>` markers, each with its one space) and the indentation after it, tabs as four. */
function indentOf(line: string): { depth: number; indent: number } {
	const quote = /^(?:[ \t]*> ?)*/.exec(line)?.[0] ?? '';
	const depth = (quote.match(/>/g) ?? []).length;
	const space = /^[ \t]*/.exec(line.slice(quote.length))?.[0] ?? '';
	return { depth, indent: space.replace(/\t/g, '    ').length };
}

/** The first link in the lines indented under a step, which Anchor keeps hidden otherwise. */
function findLinkBelow(lines: string[], stepLine: number): WorkLink | null {
	const step = indentOf(lines[stepLine] ?? '');
	for (let i = stepLine + 1; i < lines.length; i++) {
		const line = lines[i]!;
		if (line.replace(/^(?:[ \t]*>)+/, '').trim() === '') continue;
		const here = indentOf(line);
		if (here.depth !== step.depth || here.indent <= step.indent) break;
		const link = findLink(line);
		if (link) return link;
	}
	return null;
}

/** Only sentence punctuation, as it may follow an address that ends a step. */
const CLOSING_PUNCTUATION = /^[.,;:!?'"’”“‘«»)\]]+$/;

/** Brackets and quotes that would stand empty once the address inside them is gone. */
const HULLS: Record<string, string> = {
	'(': ')',
	'[': ']',
	'"': '"',
	"'": "'",
	'„': '“',
	'“': '”',
	'‚': '‘',
	'«': '»',
	'»': '«',
};

/**
 * Punctuation standing alone before a step's first words once a leading address is gone, like the
 * `:` in "https://a.de: Plan" or the `->` in "https://a.de -> Plan". "-5 Grad" and quotes stay.
 */
const LEADING_LEFTOVER = /^(?:[.,;:!?)\]|–—>=-]+(?:\s+|$))+/;

/** Characters left between the words and a link that was cut off. */
const SEPARATORS = new Set([' ', '\t', '-', '–', '—', ':', '|']);

/** Cuts trailing separators with a plain loop; a regex with `\s*…$` would be slow on long space runs. */
function trimSeparators(text: string): string {
	let end = text.length;
	while (end > 0 && SEPARATORS.has(text[end - 1]!)) end--;
	return text.slice(0, end);
}

/**
 * The step's words without link syntax. A `[Chat](…)` or bare address that ends the step goes,
 * with the dash or colon before it; one inside the sentence shows its label, a `[[note]]` its name,
 * a bare address nothing. Punctuation after a link and in steps without links stays as written.
 */
export function cleanStepText(raw: string): string {
	const tokens = linkTokens(raw);
	let end = raw.trimEnd().length;
	let kept = tokens.length;
	// Sentence punctuation after a bare address that ends the step, like the `.` in "bei https://a.de.".
	let closing = '';
	while (kept > 0) {
		const last = tokens[kept - 1]!;
		if (last.kind === 'wiki') break;
		let after = raw.slice(last.end, end);
		const endsStep = after === '' || (last.kind === 'url' && CLOSING_PUNCTUATION.test(after));
		if (!endsStep) break;
		let before = raw.slice(0, last.index);
		// "(https://a.de)": the brackets go with the address.
		const opener = before.slice(-1);
		if (last.kind === 'url' && HULLS[opener] !== undefined && after.startsWith(HULLS[opener])) {
			before = before.slice(0, -1);
			after = after.slice(1);
		}
		before = trimSeparators(before);
		if (before.trim() === '') break;
		// Only punctuation that really ends the step stays, not one before a link cut off after it.
		if (after !== '' && kept === tokens.length) closing = after;
		end = before.length;
		kept--;
	}
	let text = '';
	let at = 0;
	// The step starts with an address, maybe inside brackets: what stands before the words goes too.
	let leadingUrl = false;
	for (const token of tokens.slice(0, kept)) {
		text += raw.slice(at, token.index) + token.shown;
		at = token.end;
		if (token.kind !== 'url') continue;
		// "lesen (https://a.de) und": no empty brackets are left.
		const closer = HULLS[text.slice(-1)];
		if (closer !== undefined && raw.startsWith(closer, at)) {
			text = text.slice(0, -1);
			at += closer.length;
		}
		if (token === tokens[0] && text.trim() === '') leadingUrl = true;
		// "Siehe https://a.de, dann": no space is left standing before the comma.
		if (/^[.,;:!?)\]]/.test(raw.slice(at, at + 1))) text = text.trimEnd();
	}
	let shown = (text + raw.slice(at, end) + closing).replace(/\s+/g, ' ').trim();
	if (leadingUrl) shown = shown.replace(LEADING_LEFTOVER, '').trim();
	// Only dashes or colons left means the step was nothing but links: show the first one's name.
	return trimSeparators(shown) !== '' ? shown : findLink(raw)?.label ?? raw;
}

/** The `link` property: an address, a `[[note]]` or a note name; a list counts with its first entry. */
function readGoalLink(value: unknown): WorkLink | null {
	const first = Array.isArray(value) ? (value as unknown[]).find((v) => readText(v) !== null) : value;
	const text = readText(first);
	if (text === null) return null;
	const found = findLink(text);
	if (found) return found;
	if (SCHEME.test(text)) return null;
	const address = schemelessUrl(text);
	return address !== null ? withNote(urlLink(address, null), text) : noteLink(text);
}

/** Where "Öffnen" leads for a step: its own link, else the goal's. */
export function workLink(goal: Goal, step: Step | null): WorkLink | null {
	return step?.link ?? goal.link;
}
