// The menu paths in the docs, such as **Settings**, **Server**, **Time**, against the
// console's menu in content/console-menu.json (menu-sync.ts writes it).
export interface MenuName { en: string; de: string }
export interface MenuArea extends MenuName { entries: (MenuName & { tabs: MenuName[] })[] }

/** Names that follow **Settings** in the docs but belong to an app or to Windows, not to the console */
const ELSEWHERE = new Set(['Security', 'Sicherheit', 'Network', 'Netzwerk', 'Show advanced settings', 'Erweiterte Einstellungen anzeigen', 'Apps', 'Title', 'Titel', 'Advanced', 'Erweitert']);

/**
 * The menu paths of a Markdown text that the console doesn't have. It reads only paths
 * written out in bold: an area and an entry, and a tab after them or before them
 * ("**Policies**, under **Manage**, ..."). A third name that is no tab anywhere is a
 * part of the page and stays unchecked. A table of the whole menu (Area, Entry, Tabs)
 * has to list all of it, in its order.
 */
export function menuProblems(text: string, menu: MenuArea[], lang: 'en' | 'de'): { line: number; message: string }[] {
	const problems: { line: number; message: string }[] = [];
	const areas = new Map(menu.map((a) => [a[lang], a]));
	const homes = new Map<string, string[]>();
	for (const a of menu) for (const e of a.entries) for (const t of e.tabs) homes.set(t[lang], [...(homes.get(t[lang]) ?? []), `${a[lang]}, ${e[lang]}`]);
	const name = String.raw`\*\*([^*]+?)\*\*`;
	const under = lang === 'en' ? 'under' : 'unter';
	const path = new RegExp(String.raw`(?:${name},?\s+${under}\s+)?\*\*(${[...areas.keys()].join('|')})\*\*,\s+${name}(?:,\s+(?:tab\s+)?${name})?`, 'gi');
	for (const m of text.matchAll(path)) {
		const [before, areaName, entryName, after] = m.slice(1).map((s) => s?.replace(/\s+/g, ' '));
		const line = text.slice(0, m.index).split('\n').length;
		const area = areas.get(areaName);
		// "**Support**, **Manage** and **Settings**" names the areas themselves
		if (!area || areas.has(entryName) || ELSEWHERE.has(entryName)) continue;
		const entry = area.entries.find((e) => e[lang] === entryName);
		if (!entry) {
			problems.push({ line, message: `${areaName} has no entry "${entryName}" in the console's menu` });
			continue;
		}
		for (const tab of [before, after]) {
			if (!tab || !homes.has(tab) || entry.tabs.some((t) => t[lang] === tab)) continue;
			problems.push({ line, message: `"${tab}" is not a tab of ${areaName}, ${entryName}: it is under ${homes.get(tab)!.join(' and ')}` });
		}
	}
	const table = text.match(/^\| (?:Area \| Entry|Bereich \| Eintrag) \| Tabs \|\n\|[-| ]+\|\n((?:\|.*\n?)*)/m);
	if (table) {
		const rows = table[1].trimEnd().split('\n');
		const first = text.slice(0, table.index).split('\n').length + 2;
		const wanted = menu.flatMap((a) => a.entries.map((e) => `| ${a[lang]} | ${e[lang]} | ${e.tabs.length > 1 ? `${e.tabs.map((t) => t[lang]).join(', ')} ` : ''}|`));
		for (let i = 0; i < Math.max(rows.length, wanted.length); i++) {
			if (rows[i] === wanted[i]) continue;
			problems.push({ line: first + i, message: `the menu table differs from the console's menu here: ${wanted[i] ?? 'the menu ends before this row'}` });
			break;
		}
	}
	return problems;
}
