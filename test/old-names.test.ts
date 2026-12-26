// Tests of the build's check for names the server renamed or dropped (src/old-names.ts),
// and the check itself over every docs page.   npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oldNameProblems, OLD_NAMES, OLD_NAME_MENTIONS } from '../src/old-names.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('an old name is found in prose and in code blocks, with its line and its new name', () => {
	const text = 'Set the zone:\n\n```bash\nBILLING_TIMEZONE=Europe/Berlin\n```\n\nThe manifest has `heartbeat_interval`.\n';
	assert.deepEqual(oldNameProblems(text), [
		{ line: 4, text: 'BILLING_TIMEZONE', now: 'SERVER_TIMEZONE' },
		{ line: 7, text: 'heartbeat_interval', now: 'heartbeat_interval_seconds' }
	]);
});

test('a JSON key, a flag and a CLI command with an old name are found', () => {
	const found = (s: string) => oldNameProblems(s).map((p) => p.text);
	assert.deepEqual(found('{"duration_min": 480, "start_ms": 1}'), ['duration_min', 'start_ms']);
	assert.deepEqual(found('neodesk scaling relay-create --max-bandwidth-mbps 100'), ['--max-bandwidth-mbps']);
	assert.deepEqual(found('neodesk billing currency-set EUR'), ['currency-set']);
	assert.deepEqual(found('neodesk billing currencies'), ['billing currencies']);
	assert.deepEqual(found('{"cdap": {"heartbeat_sec": 15}, "modbus": {"poll_interval_sec": 3}}'), ['heartbeat_sec', 'poll_interval_sec']);
	assert.deepEqual(found('new CdapBridge({ heartbeatSec: 15, maxReconnect: 60 }), `expires_in` 3600'), ['heartbeatSec', 'maxReconnect', 'expires_in']);
});

test('a new name that holds an old one is no match', () => {
	const text = [
		'`overage_rate_minor`, `amount_overage_minor`, `heartbeat_interval_seconds`, `tz_offset_minutes`',
		'`--max-bandwidth-bps`, `frame_loss_percent`, `bandwidth_limit_bps`, `transferred_bytes`',
		'`bandwidth_transferred_bytes`, `heap_used_bytes`, `memory_bytes`, `SERVER_TIMEZONE`',
		'the anchor neodesk-billing-timezone, `billing-reports-2026-12-02.csv`',
		'`expires_in_seconds`, `heartbeat_seconds`, `max_reconnect_seconds`, `maxReconnectSeconds`, `poll_interval_seconds`'
	].join('\n');
	assert.deepEqual(oldNameProblems(text), []);
});

test('only the sentences OLD_NAME_MENTIONS names may name an old name, and only on their page', () => {
	const text = '`BILLING_TIMEZONE` is no longer read.\n\nSet `BILLING_TIMEZONE` to your zone.\nA manifest that names it `heartbeat_interval` is refused.';
	// On the updating page the first sentence is allowed, the second is not
	assert.deepEqual(oldNameProblems(text, 'operations/updating').map((p) => [p.line, p.text]), [[3, 'BILLING_TIMEZONE'], [4, 'heartbeat_interval']]);
	// On the CDAP page only the manifest sentence is allowed
	assert.deepEqual(oldNameProblems(text, 'development/cdap-protocol').map((p) => [p.line, p.text]), [[1, 'BILLING_TIMEZONE'], [3, 'BILLING_TIMEZONE']]);
	// The old JSON sample on the CDAP page still counts
	assert.equal(oldNameProblems('{"heartbeat_interval": 15}', 'development/cdap-protocol').length, 1);
	assert.equal(oldNameProblems(text, 'console/billing').length, 3);
});

test('no new name is an old one itself', () => {
	const old = new Set(OLD_NAMES.map((o) => o.name));
	assert.deepEqual(OLD_NAMES.filter((o) => old.has(o.now)), []);
});

test('every allowed sentence names an old name', () => {
	for (const m of OLD_NAME_MENTIONS) {
		const names = OLD_NAMES.filter((o) => m.sentence.source.includes(o.name));
		assert.ok(names.length > 0, `${m.page}: ${m.sentence} names no old name`);
	}
});

/** Every docs page as [slug, file], in every language. */
function docsPages() {
	const out: [string, string][] = [];
	for (const docs of [path.join(root, 'content/docs'), path.join(root, 'content/de/docs')]) {
		const walk = (dir: string) => {
			for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
				const p = path.join(dir, e.name);
				if (e.isDirectory()) walk(p);
				else if (e.name.endsWith('.md')) out.push([path.relative(docs, p).replace(/\\/g, '/').slice(0, -3), p]);
			}
		};
		walk(docs);
	}
	return out;
}

test('no docs page names an old name', () => {
	const pages = docsPages();
	assert.ok(pages.length > 300, `only ${pages.length} pages found`);
	const problems = pages.flatMap(([slug, file]) =>
		oldNameProblems(fs.readFileSync(file, 'utf8'), slug).map((p) => `${path.relative(root, file)}:${p.line}: ${p.text}, now ${p.now}`)
	);
	assert.deepEqual(problems, []);
});
