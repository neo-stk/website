// Writes the console's menu, with its names in English and German, from a server checkout
// into content/console-menu.json. The build checks the menu paths in the docs against it
// (src/menu-names.ts).
//
//   node menu-sync.ts <server-checkout>
//
// Run it after the menu or its names changed there, then build: the build lists every path
// in the docs that no longer exists.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MenuArea, MenuName } from './src/menu-names.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const server = process.argv[2];
if (!server) {
	console.error('Usage: node menu-sync.ts <server-checkout>');
	process.exit(2);
}
const read = (...p: string[]) => fs.readFileSync(path.join(server, 'neodesk-server', 'console', ...p), 'utf8');
const strings = { en: JSON.parse(read('static', 'files', 'lang', 'en.json')), de: JSON.parse(read('static', 'files', 'lang', 'de.json')) };
const name = (key: string): MenuName => {
	const at = (lang: 'en' | 'de') => key.split('.').reduce((o: any, p) => o?.[p], strings[lang]);
	const found = { en: at('en'), de: at('de') };
	if (typeof found.en !== 'string' || typeof found.de !== 'string') throw new Error(`no text for ${key}`);
	return found;
};

// The areas, entries and tabs in the order nav.go lists them
const go = read('access', 'nav.go');
const menu: MenuArea[] = [];
for (const m of go.slice(go.indexOf('var NavAreas')).matchAll(/\{ID: "[\w-]+", Label: "([\w.]+)"[^\n]*?(Entries|Tabs):|navTab\((?:"[^"]*",\s*){3}"([\w.]+)"/g)) {
	if (m[2] === 'Entries') menu.push({ ...name(m[1]), entries: [] });
	else if (m[2] === 'Tabs') menu.at(-1)!.entries.push({ ...name(m[1]), tabs: [] });
	else menu.at(-1)!.entries.at(-1)!.tabs.push(name(m[3]));
}
if (menu.length < 2 || menu.some((a) => !a.entries.length || a.entries.some((e) => !e.tabs.length))) throw new Error('nav.go reads differently now: adjust menu-sync.ts');
fs.writeFileSync(path.join(root, 'content', 'console-menu.json'), JSON.stringify(menu, null, '\t') + '\n');
console.log(`content/console-menu.json: ${menu.map((a) => `${a.en} ${a.entries.length}`).join(', ')} entries`);
