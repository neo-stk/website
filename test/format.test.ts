// Tests of the site's dates, numbers and sizes (src/format.ts), the download page that
// uses them, and the build's check of docs prose.   npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, dayKey, formatNumber, formatBytes, formatProblems } from '../src/format.ts';
import { downloadMain } from '../src/download.ts';
import { toClientRelease } from '../src/client-release.ts';

/* ---------- dates ---------- */

test('a date is the long date of the page language', () => {
	assert.equal(formatDate('2026-12-02T14:03:05Z', 'en'), '2 December 2026');
	assert.equal(formatDate('2026-12-02T14:03:05Z', 'de'), '2. Dezember 2026');
	assert.equal(formatDate('2026-12-02', 'en'), '2 December 2026');
});

test('a date is the day in UTC, whatever zone the time was written in', () => {
	// 23:30 UTC is already the next day in Berlin, and 00:30 in Berlin still the day before in UTC
	assert.equal(formatDate('2026-11-29T23:30:00Z', 'en'), '29 November 2026');
	assert.equal(formatDate('2026-11-30T00:30:00+01:00', 'en'), '29 November 2026');
	assert.equal(formatDate('2026-11-30T00:30:00+01:00', 'de'), '29. November 2026');
});

test('a time without a zone is refused, so the build machine never picks the day', () => {
	assert.throws(() => formatDate('2026-12-02T14:03:05', 'en'), /no date with a zone/);
	assert.throws(() => formatDate('2 December 2026', 'en'), /no date with a zone/);
	assert.throws(() => formatDate('', 'en'));
});

test('a day key is the UTC day, the same day the page names', () => {
	assert.equal(dayKey('2026-11-30T00:30:00+01:00'), '2026-11-29');
	assert.equal(dayKey('2026-11-29T23:30:00Z'), '2026-11-29');
	assert.equal(dayKey('2026-12-02'), '2026-12-02');
	assert.throws(() => dayKey('2026-12-02T14:03:05'), /no date with a zone/);
});

/* ---------- numbers and sizes ---------- */

test('numbers use the page locale, not a swapped decimal point', () => {
	assert.equal(formatNumber(1234567, 'en'), '1,234,567');
	assert.equal(formatNumber(1234567, 'de'), '1.234.567');
	assert.equal(formatNumber(7.1, 'de', { minimumFractionDigits: 1 }), '7,1');
});

test('sizes are decimal: 1 kB is 1000 bytes', () => {
	assert.equal(formatBytes(512, 'en'), '512 B');
	assert.equal(formatBytes(742_000, 'en'), '742 kB');
	assert.equal(formatBytes(742_499, 'en'), '742 kB');
	assert.equal(formatBytes(42_300_000, 'en'), '42.3 MB');
	assert.equal(formatBytes(42_300_000, 'de'), '42,3 MB');
	assert.equal(formatBytes(1_500_000_000, 'en'), '1.5 GB');
	assert.equal(formatBytes(23_013_384, 'en'), '23 MB');
});

test('a size that would round to 1000 of a unit is shown in the next one', () => {
	assert.equal(formatBytes(999_600, 'en'), '1 MB');
	assert.equal(formatBytes(999_960_000, 'en'), '1 GB');
	assert.equal(formatBytes(999.6, 'en'), '1 kB');
});

/* ---------- the download page ---------- */

const release = toClientRelease(
	{
		tag_name: 'desktop-v1.5.0',
		draft: false,
		prerelease: false,
		published_at: '2026-11-29T23:30:00Z',
		html_url: 'https://github.com/neo-stk/neodesk-client/releases/tag/desktop-v1.5.0',
		assets: [{ name: 'neodesk-1.5.0-linux-aarch64.deb', size: 42_300_000, browser_download_url: 'https://example.invalid/neodesk-1.5.0-linux-aarch64.deb' }]
	},
	new Map(),
	[]
);
const links = { docs: (p: string) => p, server: '/#server', discord: '', discussions: '', releases: '', abuse: '/abuse/' };

test('the download page gives decimal sizes and the release day in UTC', () => {
	const en = downloadMain('en', { main: release, preview: null }, links);
	assert.match(en, /42\.3 MB/);
	assert.match(en, /29 November 2026/);
	const de = downloadMain('de', { main: release, preview: null }, links);
	assert.match(de, /42,3 MB/);
	assert.match(de, /29\. November 2026/);
});

/* ---------- the check of docs prose ---------- */

test('binary units, KB, 12-hour times and month-first dates in prose are problems', () => {
	const page = [
		'The logo may be up to 12 MiB.',
		'Files up to 512 KB open.',
		'The link works until Dec 2, 2026, 03:00 PM.',
		'Backups run at 3am.',
		'One GiB is too much.'
	].join('\n');
	const found = formatProblems(page).map((p) => `${p.line}:${p.text}`);
	assert.deepEqual(found, ['1:12 MiB', '2:512 KB', '3:Dec 2, 2026', '3:03:00 PM', '4:3am', '5:GiB']);
});

test('the decimal units, 24-hour times and day-first dates pass', () => {
	const page = 'Up to 12 MB, 512 kB or 4 GB at 4 Mbit/s. The link works until 2 Dec 2026, 15:00. Released on 2 December 2026, am 2. Dezember 2026 um 15:00. Gib einen Pfad ein, dann gib ihn frei.';
	assert.deepEqual(formatProblems(page), []);
});

test('code blocks and inline code are not prose', () => {
	const page = 'Run this:\n\n```sh\ndocker stats --format "{{.MemUsage}}" # 12MiB / 1GiB\n```\n\nIt prints `12 MiB`.\n\n- A list:\n\n  ```text\n  3:00 PM\n  ```\n\nBut 3 GiB here counts.';
	assert.deepEqual(formatProblems(page).map((p) => `${p.line}:${p.text}`), ['15:3 GiB']);
});
