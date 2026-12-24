// Tests of the build's check of menu paths in the docs.   npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { menuProblems } from '../src/menu-names.ts';
import type { MenuArea } from '../src/menu-names.ts';

const same = (name: string) => ({ en: name, de: name });
const menu: MenuArea[] = [
	{ en: 'Manage', de: 'Verwalten', entries: [
		{ en: 'Policies & security', de: 'Richtlinien und Sicherheit', tabs: [{ en: 'Policies', de: 'Richtlinien' }, { en: 'Data protection', de: 'Datenschutz' }] },
		{ en: 'Automation', de: 'Automatisierung', tabs: [{ en: 'Scheduled tasks', de: 'Geplante Aufgaben' }] }
	] },
	{ en: 'Settings', de: 'Einstellungen', entries: [{ ...same('Server'), tabs: [{ en: 'General', de: 'Allgemein' }, { en: 'Time', de: 'Zeit' }] }] }
];
const lines = (text: string, lang: 'en' | 'de' = 'en') => menuProblems(text, menu, lang).map((p) => p.line);

test('an entry the menu no longer has is a problem, also across a line break', () => {
	assert.deepEqual(lines('Open **Manage**, **Rules**, **Policies**.'), [1]);
	assert.deepEqual(lines('Text.\n\nOpen **Manage**,\n**Rules**.'), [3]);
	assert.deepEqual(lines('Öffne **Verwalten**, **Regeln**.', 'de'), [1]);
});

test('a tab under the wrong entry is a problem, whichever side it stands on', () => {
	assert.deepEqual(lines('**Manage**, **Policies & security**, **Scheduled tasks**'), [1]);
	assert.deepEqual(lines('**Scheduled tasks**, under **Manage**, **Policies & security**'), [1]);
	assert.deepEqual(lines('**Geplante Aufgaben** unter **Verwalten**, **Richtlinien und Sicherheit**', 'de'), [1]);
});

test('paths the menu has, parts of a page, areas in a row and app settings are fine', () => {
	assert.deepEqual(lines('**Settings**, **Server**, **Time** and **Scheduled tasks**, under **Manage**, **Automation**'), []);
	assert.deepEqual(lines('**Settings**, **Server**, **Time**, **Clock synchronisation**'), []);
	assert.deepEqual(lines('**Settings**, **Server**, **Public address**'), []);
	assert.deepEqual(lines('The areas are **Manage**, **Settings** and more.'), []);
	assert.deepEqual(lines('In the app, open **Settings**, **Security**.'), []);
});

test('a table of the whole menu has to match it', () => {
	const table = '| Area | Entry | Tabs |\n|---|---|---|\n| Manage | Policies & security | Policies, Data protection |\n| Manage | Automation | |\n| Settings | Server | General, Time |\n';
	assert.deepEqual(lines(table), []);
	assert.deepEqual(lines(table.replace('General, Time', 'General')), [5]);
	assert.deepEqual(lines(table.replace('| Settings | Server | General, Time |\n', '')), [5]);
});
