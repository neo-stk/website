// Fills a fresh shots console (see shots/README.md) with the data the docs
// screenshots show, through the console's API: alert rules, notification
// channels, webhooks, network targets, fleet tasks, maintenance windows,
// device fields and their values, a custom role, settings, and tickets that
// computers opened through the client API.
//
//   ND_ADMIN_PASSWORD_FILE=<file> ND_DEVICE_TOKENS=<dir> node shots/data.ts
//
// ND_URL is the console (default http://127.0.0.1:25080, where
// shots/console.sh starts it). ND_DEVICE_TOKENS
// is a folder with device tokens, one file per device ID, which
// shots/instance.sh writes; without it the tickets from computers are left
// out. Run it once on a fresh instance: it does not look for what is
// already there.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const BASE = (process.env.ND_URL || 'http://127.0.0.1:25080').replace(/\/$/, '');
const PASSWORD = process.env.ND_ADMIN_PASSWORD_FILE
	? fs.readFileSync(process.env.ND_ADMIN_PASSWORD_FILE, 'utf8').trim()
	: process.env.ND_ADMIN_PASSWORD || '';
if (!PASSWORD) {
	console.error('Set ND_ADMIN_PASSWORD_FILE (or ND_ADMIN_PASSWORD)');
	process.exit(2);
}

const jar = new Map<string, string>();
let csrf = '';
async function call(method: string, p: string, body?: unknown, headers: Record<string, string> = {}): Promise<any> {
	const h: Record<string, string> = { Accept: 'application/json', ...headers };
	if (jar.size && !h.Authorization) h.Cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
	if (method !== 'GET') {
		h['Content-Type'] = 'application/json';
		if (csrf && !h.Authorization) h['X-CSRF-Token'] = csrf;
	}
	const res = await fetch(BASE + p, { method, headers: h, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
	const set = res.headers.getSetCookie();
	if (!h.Authorization) for (const c of set) {
		const [pair] = c.split(';');
		const i = pair.indexOf('=');
		jar.set(pair.slice(0, i), pair.slice(i + 1));
	}
	const text = await res.text();
	let data: any = text;
	try {
		data = JSON.parse(text);
	} catch {}
	if (!res.ok) throw new Error(`${method} ${p}: ${res.status} ${text.slice(0, 300)}`);
	return data;
}
const api = (method: string, p: string, body?: unknown) => call(method, p, body);
const unwrap = (d: any) => (d && typeof d === 'object' && 'data' in d ? d.data : d);

async function signIn() {
	csrf = (await call('GET', '/api/auth/login-page')).csrf_token;
	const r = await call('POST', '/api/auth/login', { username: process.env.ND_ADMIN_USER || 'admin', password: PASSWORD });
	csrf = r.csrf_token || (await call('GET', '/api/auth/login-page')).csrf_token;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const now = Date.now();
// Today at hh:mm in Berlin, as a time stamp
function berlin(dayOffset: number, hh: number, mm = 0): number {
	const d = new Date(now + dayOffset * DAY);
	const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(d);
	const utc = Date.parse(`${ymd}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00Z`);
	const offset = new Date(utc).toLocaleString('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' }).match(/GMT([+-]\d+)/);
	return utc - (offset ? Number(offset[1]) : 0) * HOUR;
}

// A time as the API takes it since 4.0.0-rc.1: RFC 3339 in UTC
const iso = (ms: number) => new Date(ms).toISOString();

// A late step runs only when named: its data would show in pictures taken before it
const steps: [string, () => Promise<void>, boolean][] = [];
const step = (name: string, fn: () => Promise<void>, late = false) => steps.push([name, fn, late]);

step('server time zone and public address', async () => {
	await api('PUT', '/api/panel/billing/clock/settings', {
		ntp_servers: 'pool.ntp.org', max_skew_ms: 2000, require_synced_clock: false, trust_os_ntp: true, server_timezone: 'Europe/Berlin'
	});
	await api('PUT', '/api/settings/public-endpoints', {
		public_server_id: 'desk.fernhill-it.de', public_relay_server: 'desk.fernhill-it.de', public_api_url: 'https://desk.fernhill-it.de'
	});
});

// The docs are written for an English reader with the formats of the United Kingdom
// and a 24-hour clock (README, Formats), whatever the browser that takes the shots asks for
step('formats of the admin account', async () => {
	await api('PUT', '/api/users/me/profile', { formats: 'en-GB', clock: '24h', time_zone: 'Europe/Berlin' });
});

// NeoDesk 4.0.0 answers the import once the release's tag is checked and downloads its files
// after the answer (202), and answers 409 while another import runs; an older server held the
// request, and a slow download from GitHub ended it with 502 while the import went on. Either
// way the step waits until the release shows up.
step('NeoDesk Companion release', async () => {
	try {
		await api('POST', '/api/companion-releases/sync');
	} catch (err) {
		if (!/: (502|409) /.test((err as Error).message)) throw err;
	}
	for (let i = 0; i < 60; i++) {
		if (((await api('GET', '/api/companion-releases/rollout')).releases ?? []).length) return;
		await new Promise((r) => setTimeout(r, 5000));
	}
	throw new Error('no NeoDesk Companion release after 5 minutes');
});

const channels: Record<string, string> = {};
step('notification channels', async () => {
	const list: [string, string, Record<string, unknown>, Record<string, string>, string[], boolean][] = [
		['Helpdesk on Slack', 'slack', {}, { webhook_url: 'https://hooks.slack.com/services/T0FERN/B0HELP/fernhillexample' }, ['alert.raised', 'help_request.opened', 'help_request.waiting'], true],
		['Technicians in Teams', 'teams', {}, { webhook_url: 'https://fernhill.webhook.office.com/webhookb2/fernhill-example' }, ['help_request.opened', 'chat.waiting'], true],
		['Server room on Discord', 'discord', {}, { webhook_url: 'https://discord.com/api/webhooks/100/fernhill-example' }, [], true],
		['On-call phone', 'ntfy', { server: 'https://ntfy.sh', topic: 'fernhill-oncall', priority: 4 }, {}, ['alert.raised', 'device.offline'], true],
		['Office Gotify', 'gotify', { server: 'https://push.fernhill-it.de', priority: 5 }, { token: 'AbCdEfGhIjKlMnO' }, ['alert.raised'], true],
		['Weekend duty', 'pushover', { priority: 0 }, { user_key: 'uFernhillExampleUserKey0000000', app_token: 'aFernhillExampleAppToken000000' }, ['alert.raised'], false]
	];
	const known = unwrap(await api('GET', '/api/integrations/events')).events as string[];
	for (const [name, kind, settings, secrets, events, enabled] of list) {
		const t = unwrap(await api('POST', '/api/integrations/targets', { kind, name, settings, secrets, events: events.filter((e) => known.includes(e)), enabled }));
		channels[name] = String(t.id);
	}
});

step('webhooks', async () => {
	const known = unwrap(await api('GET', '/api/integrations/events')).events as string[];
	const pick = (...e: string[]) => e.filter((x) => known.includes(x));
	await api('POST', '/api/integrations/targets', { kind: 'webhook', name: 'Ops dashboard', url: 'https://hooks.fernhill-it.de/neodesk', events: pick('device.online', 'device.offline', 'alert.raised', 'alert.resolved', 'ticket.created'), enabled: true });
	await api('POST', '/api/integrations/targets', { kind: 'webhook', name: 'Kestrel Freight monitoring', url: 'https://monitor.kestrel-freight.de/hooks/neodesk', events: pick('device.offline', 'alert.raised', 'alert.resolved'), enabled: true });
	const old = unwrap(await api('POST', '/api/integrations/targets', { kind: 'webhook', name: 'Old ticket bridge', url: 'https://bridge.fernhill-it.invalid/tickets', events: pick('ticket.created', 'ticket.updated', 'ticket.commented'), enabled: true }));
	// A test delivery to the old bridge fails, so its delivery log has entries
	for (let i = 0; i < 2; i++) await api('POST', `/api/integrations/targets/${old.id}/test`).catch(() => {});
});

const rules: Record<string, string> = {};
step('alert rules', async () => {
	const list = [
		{ name: 'Disk almost full', description: 'Clean up or order a larger disk', condition_type: 'disk_usage', condition_op: 'gt', condition_value: 90, severity: 'warning', scope_device_id: null, enabled: true, notify_emails: 'it@fernhill-it.de, mara.jensen@fernhill-it.de' },
		{ name: 'Memory nearly full', description: '', condition_type: 'memory_usage', condition_op: 'gte', condition_value: 95, severity: 'info', scope_device_id: null, enabled: true, notify_emails: '' },
		{ name: 'CPU running hot', description: 'The build server runs hot during nightly builds', condition_type: 'cpu_usage', condition_op: 'gt', condition_value: 90, severity: 'warning', scope_device_id: null, enabled: true, notify_emails: '' },
		{ name: 'Lab server offline', description: 'lab-win-vm runs the nightly builds', condition_type: 'offline_duration', condition_op: 'gt', condition_value: 600, severity: 'critical', scope_device_id: '900100026', enabled: true, notify_emails: 'it@fernhill-it.de' }
	];
	for (const r of list) {
		const out = await api('POST', '/api/automation/rules', r);
		rules[r.name] = String(out.rule?.id ?? out.data?.rule?.id ?? out.id);
	}
	await api('PUT', `/api/integrations/rule-channels/${rules['Disk almost full']}`, { channels: [channels['Office Gotify'], channels['Server room on Discord']] });
	await api('PUT', `/api/integrations/rule-channels/${rules['CPU running hot']}`, { channels: [channels['On-call phone']] });
	await api('POST', `/api/automation/rules/${rules['Lab server offline']}/pause`, { ends_at: iso(berlin(1, 8)) });
	await api('PUT', `/api/automation/rules/${rules['CPU running hot']}/quiet-hours`, {
		days: ['mon', 'tue', 'wed', 'thu', 'fri'], start_time: '22:00', end_time: '07:00', time_zone: 'Europe/Berlin', summary: 'send', bypass_severity: 'critical'
	});
});

step('network targets', async () => {
	const list = [
		{ name: 'NeoDesk website', host: 'neode.sk', check_type: 'tcp', port: 443, interval_ms: 60_000, enabled: true },
		{ name: 'NeoDesk docs', host: 'docs.neode.sk', check_type: 'tcp', port: 443, interval_ms: 60_000, enabled: true },
		{ name: 'Elmbrook file server', host: '10.20.0.15', check_type: 'tcp', port: 445, interval_ms: 60_000, enabled: true },
		{ name: 'Kestrel Freight VPN gateway', host: '10.30.0.1', check_type: 'ping', port: null, interval_ms: 60_000, enabled: false }
	];
	for (const t of list) {
		const out = await api('POST', '/api/network/targets', t);
		if (t.enabled) await api('POST', `/api/network/targets/${encodeURIComponent(out.id ?? out.data?.id)}/check`).catch(() => {});
	}
	await api('POST', '/api/network/monitor/start', { interval_ms: 60_000 });
});

step('fleet tasks', async () => {
	const list = [
		{ name: 'Install 7-Zip at reception', type: 'install', targets: '900100001, 900100002, 900100031', schedule_type: 'immediate', schedule_value: '', script: '7zip', retries: 1, timeout_seconds: 600 },
		{ name: 'Weekly system updates', type: 'update', targets: '900100003, 900100004, 900100017', schedule_type: 'cron', schedule_value: '0 3 * * 1', script: '', retries: 2, timeout_seconds: 3600 },
		{ name: 'Clear the print queue', type: 'script', targets: '900100008', schedule_type: 'once', schedule_value: new Date(berlin(1, 8, 30)).toISOString(), script: 'Get-Printer | ForEach-Object { Get-PrintJob -PrinterName $_.Name | Remove-PrintJob }', retries: 0, timeout_seconds: 300 }
	];
	for (const t of list) await api('POST', '/api/panel/fleet/tasks', t);
});

step('fleet workflow', async () => {
	await api('POST', '/api/panel/fleet/workflows', {
		name: 'Warehouse disk check',
		nodes: [
			{ id: 'n1', type: 'trigger_manual', category: 'trigger', label: 'Manual trigger', x: 10, y: 140, config: {} },
			{ id: 'n2', type: 'action_message', category: 'action', label: 'Tell technicians', x: 230, y: 240, config: { message: 'The warehouse disk check found a computer with little free space.', channels: channels['Technicians in Teams'] } },
			{ id: 'n3', type: 'result_alert', category: 'result', label: 'Alert on-call', x: 230, y: 40, config: { message: 'A warehouse computer has less than 10 % disk space left.', severity: 'warning', channels: [channels['Helpdesk on Slack'], channels['On-call phone']].join(',') } }
		],
		connections: [
			{ id: 'c1', from: 'n1', to: 'n3' },
			{ id: 'c2', from: 'n1', to: 'n2' }
		]
	});
});

step('maintenance windows', async () => {
	await api('POST', '/api/maintenance/windows', {
		name: 'Scanner firmware update', note: 'Kestrel Freight warehouse scanners get the new firmware.', scope: '900100009, 900100010, 900100011', schedule: 'once', starts_at: iso(now - 30 * MIN), ends_at: iso(berlin(0, 23, 55)), time_zone: 'Europe/Berlin', grace_minutes: 15
	});
	await api('POST', '/api/maintenance/windows', {
		name: 'Server move to the new rack', note: 'Every service is down while the servers move.', scope: 'all',
		schedule: 'once', starts_at: iso(berlin(2, 19)), ends_at: iso(berlin(2, 22)), time_zone: 'Europe/Berlin', grace_minutes: 30
	});
	await api('POST', '/api/maintenance/windows', {
		name: 'Patch night', note: 'Updates and restarts of the Linux servers.', scope: 'tag:server',
		schedule: 'weekly', days: ['sat'], start_time: '22:00', duration_minutes: 480, time_zone: 'Europe/Berlin', grace_minutes: 15
	});
});

step('device fields', async () => {
	const fields = [
		{ key: 'customer', label: 'Customer', type: 'choice', help: 'The customer this computer belongs to.', choices: [{ label: 'Pineapple Dental Clinic' }, { label: 'Kestrel Freight' }, { label: 'Mossgate Labs' }] },
		{ key: 'contract_end', label: 'Contract end', type: 'date', help: 'The day the support contract for this computer ends.' },
		{ key: 'location', label: 'Location', type: 'text', help: 'Building and room.' },
		{ key: 'asset_number', label: 'Asset number', type: 'text', help: 'The number on the inventory sticker.' },
		{ key: 'warranty_until', label: 'Warranty until', type: 'date' },
		{ key: 'managed_backup', label: 'Managed backup', type: 'yesno' },
		{ key: 'contract_price', label: 'Contract price (EUR per month)', type: 'number', help: 'What the customer pays for this computer.', restricted: true }
	];
	for (const f of fields) await api('POST', '/api/device-fields', f);
	const C = { p: 'Pineapple Dental Clinic', k: 'Kestrel Freight', m: 'Mossgate Labs' };
	const values: Record<string, [string, string, string, string, string, boolean, number]> = {
		'900100001': [C.p, '2028-01-18', 'Reception', 'FH-01043', '2028-04-01', true, 29],
		'900100002': [C.p, '2026-12-19', 'Room 2.14', 'FH-01044', '2027-06-30', true, 29],
		'900100003': [C.p, '2027-08-31', 'Accounts office', 'FH-01051', '2028-02-15', true, 29],
		'900100004': [C.p, '2027-01-28', 'Front desk', 'FH-01052', '2027-02-01', false, 25],
		'900100005': [C.p, '2027-11-30', 'Practice manager', 'FH-01060', '2028-09-01', true, 35],
		'900100007': [C.p, '2027-03-09', 'Reception', 'FH-01071', '2027-10-01', false, 25],
		'900100008': [C.k, '2027-01-13', 'Warehouse office', 'KF-2201', '2027-05-01', true, 29],
		'900100009': [C.k, '2027-02-22', 'Warehouse, gate 1', 'KF-2210', '2027-06-01', false, 12],
		'900100010': [C.k, '2027-06-30', 'Warehouse, gate 2', 'KF-2211', '2027-06-01', false, 12],
		'900100017': [C.k, '2027-09-30', 'Kestrel Freight, sales office', 'KF-2230', '2028-01-01', true, 29],
		'900100024': [C.m, '2027-12-31', 'Lab building', 'ML-0301', '2028-03-01', false, 15],
		'900100026': [C.m, '2027-12-31', 'Lab building', 'ML-0305', '2028-03-01', true, 15]
	};
	for (const [id, [customer, end, location, asset, warranty, backup, price]] of Object.entries(values)) {
		await api('PUT', `/api/devices/${id}/fields`, { values: { customer, contract_end: end, location, asset_number: asset, warranty_until: warranty, managed_backup: backup, contract_price: price } });
	}
});

step('custom role', async () => {
	await api('POST', '/api/panel/roles', { label: 'Helpdesk', description: 'First-line support: connects to computers and answers help requests and tickets, without changing devices or settings.', copy_from: 'operator' });
});

step('email settings', async () => {
	await api('PUT', '/api/settings/email/smtp', {
		host: 'smtp.fernhill-it.de', port: 587, secure: false, user: 'desk@fernhill-it.de', pass: 'not-a-real-password',
		from: 'NeoDesk <desk@fernhill-it.de>', alert_email: 'it@fernhill-it.de', tls_verify: true
	});
});

step('sites', async () => {
	const orgs = unwrap(await api('GET', '/api/panel/org'));
	const org = (name: string) => String((orgs.organizations ?? orgs).find((o: any) => o.name === name)?.id ?? '');
	const sites: [string, string, string, [string, string][]][] = [
		['Kestrel Freight depot', 'Kestrel Freight', '', [['10.0.1.0/24', 'private']]],
		['Lab building', '', '', [['10.0.3.0/24', 'private']]],
		['Branch', 'Pineapple Dental Clinic', '', [['10.0.4.0/24', 'private']]],
		['Main office', 'Pineapple Dental Clinic', 'pineapple-vpn', [['10.0.1.0/24', 'private'], ['10.0.2.0/24', 'private'], ['198.51.100.0/24', 'public']]]
	];
	const ids: Record<string, string> = {};
	for (const [name, orgName, vpn, networks] of sites) {
		const site = unwrap(await api('POST', '/api/sites', { name, vpn_group: vpn, org_id: orgName ? org(orgName) : '' }));
		ids[name] = String(site.id);
		await api('PUT', `/api/sites/${site.id}/networks`, { networks: networks.map(([cidr, kind]) => ({ cidr, kind })) });
	}
	// Folders put their devices at a site: Office, Warehouse and Lab of the demo data
	const folders = unwrap(await api('GET', '/api/folders'));
	const folder = (name: string) => (folders.folders ?? folders).find((f: any) => f.name === name)?.id;
	for (const [f, site] of [['Office', 'Main office'], ['Warehouse', 'Kestrel Freight depot'], ['Lab', 'Lab building']]) {
		const id = folder(f);
		if (id !== undefined) await api('PATCH', `/api/folders/${id}/site`, { site_id: ids[site] });
	}
});

step('Wazuh connections', async () => {
	const base = '/api/integrations/wazuh/connections';
	const caFile = process.env.ND_WAZUH_SHOT_CA_FILE;
	const primary = unwrap(await api('POST', base, {
		name: 'Fernhill IT security',
		api_url: process.env.ND_WAZUH_SHOT_API_URL || 'https://wazuh.example.com:55000',
		api_user: 'event-writer',
		api_password: 'example-password',
		...(caFile ? { ca_certs: fs.readFileSync(caFile, 'utf8') } : {})
	}));
	await api('PATCH', `${base}/${primary.id}/events`, { enabled: true, mode: 'file' });
	await api('POST', base, {
		name: 'Lab manager',
		enabled: false,
		api_url: 'https://lab-wazuh.example.com:55000',
		api_user: 'lab-writer',
		api_password: 'example-password'
	});
});

step('SIEM forwarding', async () => {
	await api('PUT', '/api/settings/audit/retention', { days: 365 });
	const known = unwrap(await api('GET', '/api/integrations/events')).events as string[];
	for (const [name, url] of [
		['Security operations (Splunk)', 'tls://siem.fernhill-it.de:6514'],
		['Kestrel Freight SIEM', 'tcp://10.30.0.20:514'],
		['Lab syslog', 'udp://10.0.3.5:514']
	]) {
		await api('POST', '/api/integrations/targets', { kind: 'syslog', name, url, events: known.filter((e) => e.startsWith('audit')), enabled: true });
	}
});

// lab-win-vm records nothing and shows no watermark: the remote viewer shots connect to it
step('recording rules', async () => {
	const orgs = unwrap(await api('GET', '/api/panel/org'));
	const org = (name: string) => String((orgs.organizations ?? orgs).find((o: any) => o.name === name)?.id ?? '');
	await api('PUT', '/api/recordings/rules', { scope: 'server', scope_id: '', mode: 'on_request', watermark: 'on', retention_days: 90 });
	await api('PUT', '/api/recordings/rules', { scope: 'org', scope_id: org('Pineapple Dental Clinic'), mode: 'always', watermark: 'on', retention_days: 365 });
	await api('PUT', '/api/recordings/rules', { scope: 'device', scope_id: '900100026', mode: 'off', watermark: 'off' });
});

step('saved report', async () => {
	const saved = unwrap(await api('POST', '/api/reports/save', { type: 'devices', title: 'Monthly device summary' }));
	const id = saved.id ?? saved.report?.id;
	await api('PUT', `/api/reports/saved/${id}/schedule`, {
		enabled: true, frequency: 'monthly', day: 1, time_of_day: '08:00', format: 'csv',
		recipients: [{ user: 'mara.jensen' }, { user: 'tom.becker' }, { email: 'board@fernhill-it.de' }]
	});
});

step('quick support feedback form', async () => {
	await api('PUT', '/api/support/feedback/form', {
		enabled: true,
		questions: [
			{ kind: 'rating', label: 'How happy are you with the help?', required: true },
			{ kind: 'yesno', label: 'Is the problem solved?', required: false },
			{ kind: 'text', label: 'Anything you want to tell us?', required: false, long: true }
		]
	});
});

// Answers to the feedback form: quick support sessions of admin and mara.jensen (the
// demo's only other account that may connect), each played through the app's routes
// (redeem, device, Allow, end) from computers new to the server and answered as NeoDesk
// Companion does. mara.jensen gets a password of this run to sign in with.
step('quick support feedback', async () => {
	const users = unwrap(await api('GET', '/api/users'));
	const list: any[] = Array.isArray(users) ? users : users.users;
	const own = { jar: [...jar], csrf };
	const helpers: Record<string, { jar: [string, string][]; csrf: string }> = { admin: own };
	for (const username of ['mara.jensen']) {
		const u = list.find((x) => x.username === username);
		if (!u) throw new Error(`no account ${username}`);
		const password = `Shots-${crypto.randomUUID()}!x`;
		jar.clear();
		for (const [k, v] of own.jar) jar.set(k, v);
		csrf = own.csrf;
		await api('PATCH', `/api/users/${u.id}`, { password });
		jar.clear();
		csrf = (await call('GET', '/api/auth/login-page')).csrf_token;
		const r = await call('POST', '/api/auth/login', { username, password });
		csrf = r.csrf_token || (await call('GET', '/api/auth/login-page')).csrf_token;
		helpers[username] = { jar: [...jar], csrf };
	}
	const app = (token: string, method: string, p: string, body?: unknown) => call(method, p, body, { Authorization: `Bearer ${token}` });
	const sessions: [string, string, string, string, number, boolean, string][] = [
		['admin', 'Paul Richter', '438120557', 'warehouse-pc', 5, true, ''],
		['mara.jensen', 'Sofia Brandt', '438120562', 'design-imac', 4, false, 'VPN connects now, but the shared drive is still slow.'],
		['admin', 'Jonas Keller', '438120571', 'accounts-02', 4, true, ''],
		['mara.jensen', 'Anna Weber', '438120583', 'reception-01', 5, true, 'The printer works again. Thank you for the quick help!']
	];
	try {
		for (const [helper, person, deviceId, hostname, stars, solved, text] of sessions) {
			jar.clear();
			for (const [k, v] of helpers[helper].jar) jar.set(k, v);
			csrf = helpers[helper].csrf;
			const email = person.toLowerCase().replace(' ', '.') + '@example.com';
			const made = await api('POST', '/api/support/sessions', { name: person, email });
			const token = (await call('POST', '/api/support/redeem', { code: made.code })).session_token;
			await app(token, 'POST', '/api/support/session/device', { device_id: deviceId, uuid: crypto.randomUUID(), hostname, platform: 'Windows', version: '1.6.0' });
			await app(token, 'POST', '/api/support/session/consent', { allowed: true });
			await app(token, 'POST', '/api/support/session/end', {});
			const form = (await app(token, 'GET', '/api/support/session/feedback')).form.questions as { id: string; kind: string }[];
			const answers: Record<string, unknown> = {};
			for (const q of form) answers[q.id] = q.kind === 'rating' ? stars : q.kind === 'yesno' ? solved : text || null;
			await app(token, 'POST', '/api/support/session/feedback', { answers });
		}
	} finally {
		jar.clear();
		for (const [k, v] of own.jar) jar.set(k, v);
		csrf = own.csrf;
	}
	// The computers joined the device list with their sessions; the answers stay without them
	for (const [, , deviceId] of sessions) await api('DELETE', `/api/devices/${deviceId}?hard=true`);
});

// Tickets that computers opened, with the client API and their device tokens
step('tickets from computers', async () => {
	const dir = process.env.ND_DEVICE_TOKENS;
	if (!dir) {
		console.log('  skipped: no ND_DEVICE_TOKENS');
		return;
	}
	const token = (id: string) => fs.readFileSync(path.join(dir, id), 'utf8').trim();
	const asComputer = (id: string, method: string, p: string, body?: unknown) => call(method, p, body, { Authorization: 'Bearer ' + token(id) });
	const png = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAkCAIAAACv5IkSAAAAAXNSR0IArs4c6QAAAG5JREFUWIXt0rENACEQBMHlE6AACqAA+i+DAiiAAiiAAiiAAiiAAsjQA0+wkh2NNAjzfQIAAAAAAAAAAACA/2vZW+7pnqOzvXvv0W/H2tF71rfK/R5+Ewf2z6pqxQ4AAAAAAAAAAAAAAADgB3kA5gUFHpGqRaEAAAAASUVORK5CYII=';
	const scanner = unwrap(await asComputer('900100001', 'POST', '/api/tickets/nd', {
		title: 'Scanner at the front desk stops after one page',
		description: 'The scanner at reception takes the first page and then stops with E-42 on its display. Switching it off and on helps for one more page.',
		reporter: 'Anna Weber', os: 'Windows 11 Pro', priority: 'high', category: 'hardware',
		screenshot: { name: 'screenshot.png', type: 'image/png', data_b64: png }
	}));
	const scannerId = scanner.ticket?.id ?? scanner.id;
	await asComputer('900100002', 'POST', '/api/tickets/nd', {
		title: 'Excel closes when I open the monthly report',
		description: 'Excel closes without a message as soon as I open the monthly report from the shared drive. Other files open fine.',
		reporter: 'Ben Fischer', os: 'Windows 11 Pro', priority: 'medium', category: 'software'
	});
	await asComputer('900100017', 'POST', '/api/tickets/nd', {
		title: 'VPN keeps dropping on my laptop',
		description: 'The VPN to the office disconnects every 20 minutes or so, and I have to sign in again.',
		reporter: 'Niklas Schulz', os: 'Windows 11 Pro', priority: 'high', category: 'network'
	});
	await api('PATCH', `/api/tickets/${scannerId}`, { assigned_to: 'mara.jensen', status: 'in_progress' });
	await api('POST', `/api/tickets/${scannerId}/comments`, { body: "Thanks, Anna. I'm putting a new scanner driver on tonight. Please leave the scanner switched on when you go home." });
	await api('POST', `/api/tickets/${scannerId}/comments`, { body: 'Vendor driver 3.2 fixes E-42 on this model. Added it to the evening task for reception.', is_internal: true, internal: true });
	await asComputer('900100001', 'POST', `/api/tickets/nd/${scannerId}/comments`, { body: 'Okay, I will leave it on tonight. Thank you!' });
});

// Hands a mail to the sample company's mail server (ndshots-mail, SMTP on ND_MAIL_SMTP,
// default 127.0.0.1:25587), which the console reads over IMAP like any mailbox
async function deliver(from: string, to: string, subject: string, text: string, opts: { headers?: string[]; png?: [string, string] } = {}) {
	const [host, port] = (process.env.ND_MAIL_SMTP || '127.0.0.1:25587').split(':');
	const boundary = 'nd-' + crypto.randomUUID();
	const head = [`From: ${from}`, `To: ${to}`, `Subject: ${subject}`, `Date: ${new Date().toUTCString()}`, `Message-ID: <${crypto.randomUUID()}@${from.split('@')[1].replace('>', '')}>`, 'MIME-Version: 1.0', ...(opts.headers ?? [])];
	const body = opts.png
		? [`Content-Type: multipart/mixed; boundary="${boundary}"`, '', `--${boundary}`, 'Content-Type: text/plain; charset=utf-8', '', text, `--${boundary}`,
			`Content-Type: image/png; name="${opts.png[0]}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${opts.png[0]}"`, '', opts.png[1], `--${boundary}--`]
		: ['Content-Type: text/plain; charset=utf-8', '', text];
	const data = [...head, ...body].join('\r\n').replace(/\r\n\./g, '\r\n..');
	const sock = net.connect(Number(port), host);
	let buf = '';
	const reply = () => new Promise<string>((resolve, reject) => {
		const check = () => {
			const m = buf.match(/(^|\r\n)(\d{3}) [^\r\n]*\r\n$/);
			if (m) { const r = buf; buf = ''; sock.off('data', on); resolve(r); }
		};
		const on = (d: Buffer) => { buf += d.toString(); check(); };
		sock.on('data', on);
		sock.once('error', reject);
		check();
	});
	const send = async (line: string, want: string) => {
		sock.write(line + '\r\n');
		const r = await reply();
		if (!r.startsWith(want)) throw new Error(`SMTP ${line.split(' ')[0]}: ${r.trim()}`);
	};
	await reply();
	await send('HELO shots', '250');
	await send(`MAIL FROM:<${from.replace(/.*</, '').replace('>', '')}>`, '250');
	await send(`RCPT TO:<${to}>`, '250');
	await send('DATA', '354');
	await send(data + '\r\n.', '250');
	await send('QUIT', '221');
	sock.end();
}

// Tickets by email: the mailbox Support, a mail that opens a ticket with a photo, the staff
// answer and a note, the sender's reply and an out-of-office mail that is left alone. Late:
// the ticket would show in the ticket list pictures.
step('tickets by mail', async () => {
	const box = unwrap(await api('POST', '/api/integrations/mail-intake/mailboxes', {
		name: 'Support', address: 'support@fernhill.example.org', host: 'mail.fernhill.example.org', port: 3993, security: 'tls', tls_verify: false,
		username: 'support@fernhill.example.org', password: crypto.randomUUID(), folder: 'INBOX', enabled: true, confirm: true, priority: 'medium', category: 'general'
	}));
	const id = box.id ?? box.mailbox?.id;
	const read = () => api('POST', `/api/integrations/mail-intake/mailboxes/${id}/run`);
	// The first read only notes where the folder stands: mail that is there already stays
	await read();
	const sofia = 'Sofia Brandt <sofia.brandt@pineapple-dental.example.org>';
	const title = 'X-ray viewer in treatment room 3 shows a black screen';
	const photo = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAkCAIAAACv5IkSAAAAAXNSR0IArs4c6QAAAG5JREFUWIXt0rENACEQBMHlE6AACqAA+i+DAiiAAiiAAiiAAiiAAsjQA0+wkh2NNAjzfQIAAAAAAAAAAACA/2vZW+7pnqOzvXvv0W/H2tF71rfK/R5+Ewf2z6pqxQ4AAAAAAAAAAAAAAADgB3kA5gUFHpGqRaEAAAAASUVORK5CYII=';
	await deliver(sofia, 'support@fernhill.example.org', title,
		'Hello,\r\n\r\nsince this morning the X-ray viewer in treatment room 3 only shows a black screen after the logo. Restarting the computer did not help. I attached a photo of the screen.\r\n\r\nCould someone look at it before 2 pm? We have patients booked in that room all afternoon.\r\n\r\nThanks,\r\nSofia Brandt\r\nPineapple Dental Clinic',
		{ png: ['room-3-screen.png', photo] });
	await read();
	const list = unwrap(await api('GET', '/api/tickets?search=' + encodeURIComponent('X-ray viewer')));
	const ticket = (Array.isArray(list) ? list : list.tickets).find((t: any) => t.title === title);
	if (!ticket) throw new Error('the mail opened no ticket');
	await api('PATCH', `/api/tickets/${ticket.id}`, { status: 'in_progress', assigned_to: 'mara.jensen' });
	const answer = unwrap(await api('POST', `/api/tickets/${ticket.id}/comments`, { body: "Hi Sofia, last night's update window put a new graphics driver on that computer. I'm rolling it back remotely." }));
	const cid = answer.comment?.id ?? answer.id;
	await api('PATCH', `/api/tickets/${ticket.id}/comments/${cid}`, { body: "Hi Sofia, last night's update window put a new graphics driver on that computer. I'm rolling it back remotely, so the viewer should start normally again. Could you open an X-ray and tell me whether the images show?" });
	await api('POST', `/api/tickets/${ticket.id}/comments`, { body: 'Graphics driver 31.0.15 from the update window breaks the viewer. Held it back for room 3 until the vendor confirms a fix.', is_internal: true });
	// The three mails to Sofia go out in the background; the log lists them before the replies
	for (let i = 0; i < 40; i++) {
		const log = unwrap(await api('GET', `/api/integrations/mail-intake/mailboxes/${id}/log`));
		if ((log.messages ?? []).filter((m: any) => m.direction === 'out').length >= 3) break;
		await new Promise((r) => setTimeout(r, 1500));
	}
	await new Promise((r) => setTimeout(r, 1100));
	await deliver('Kai Lindqvist <kai.lindqvist@kestrel-freight.example.org>', 'support@fernhill.example.org', 'Out of office: back on Monday',
		'I am out of the office until Monday and will answer your mail then.', { headers: ['Auto-Submitted: auto-replied'] });
	await deliver(sofia, 'support@fernhill.example.org', `Re: [#${ticket.id}] ${title}`, "The images show again, thank you! I'll tell you if it happens again.\r\n\r\nSofia");
	await read();
}, true);

step('saml', async () => {
	// A made-up identity provider (shots/saml-idp.xml, a public certificate only), so the
	// sign-in page shows its button and Settings, Single sign-on its SAML section
	await api('PUT', '/api/settings/saml', {
		enabled: true, display_name: 'Fernhill IT', metadata_xml: fs.readFileSync(path.join(import.meta.dirname, 'saml-idp.xml'), 'utf8'),
		attr_username: 'uid', attr_email: 'email', attr_name: 'displayName', attr_groups: 'groups', default_role: 'viewer', allow_signup: true
	});
});

// Relay nodes for the Sites shots, each in a container of its own with the address it reports:
// a Docker network per site, which the console's container joins too. The nodes of the main
// office and the branch share a VPN group and reach each other; the warehouse has only a
// public address nobody reaches. The depot has no internet access, so its node forwards.
// The computers are test peers (sites-e2e-peer) that register and relay like real ones.
// shots/console.sh down removes it all (the label ndshots).
const BIN = process.env.ND_SHOTS_BIN || path.join(process.env.HOME ?? '', '.cache/neodesk-shots');
const docker = (...args: string[]) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
const NETS: Record<string, string> = { main: '10.0.1', branch: '10.0.4', warehouse: '10.0.5' };
const inSite = (net: string, ip: string, name: string, env: string[], ...cmd: string[]) =>
	docker('run', '-d', '--name', `ndshots-${name}`, '--label', 'ndshots', '--network', `ndshots-${net}`, '--ip', ip,
		'--add-host', `desk.fernhill-it.de:${NETS[net]}.250`, '-v', `${BIN}:/ndbin:ro`, '-v', 'ndshots-peers:/keys', '--tmpfs', '/data',
		...env.flatMap((e) => ['-e', e]), 'node:22-bookworm-slim', ...cmd);
async function until<T>(what: string, look: () => Promise<T | undefined | false>): Promise<T> {
	for (let i = 0; i < 60; i++) {
		const got = await look();
		if (got) return got;
		await new Promise((r) => setTimeout(r, 1000));
	}
	throw new Error(`${what}: not after a minute`);
}
const siteList = async () => unwrap(await api('GET', '/api/sites')).sites as any[];
const siteNamed = async (name: string) => (await siteList()).find((s) => s.name === name);

async function relayNode(site: string, name: string, net: string, ip: string, env: string[] = []) {
	const at = await siteNamed(site);
	const known = new Set(at.nodes.map((n: any) => n.id));
	const { join } = unwrap(await api('POST', `/api/sites/${at.id}/enrollment-tokens`, {}));
	inSite(net, ip, name, [`NODE_LAN_ADDR=${ip}:21117`, 'NODE_DATA_DIR=/data', ...env], '/ndbin/neodesk-server', 'node', '--join', join);
	const node = await until(`relay node ${name}`, async () => (await siteNamed(site)).nodes.find((n: any) => !known.has(n.id) && n.online));
	await api('PATCH', `/api/relay-nodes/${node.id}`, { name });
}

step('relay nodes of the main office', async () => {
	docker('volume', 'create', '--label', 'ndshots', 'ndshots-peers');
	for (const [net, ip] of Object.entries(NETS)) {
		docker('network', 'create', '--label', 'ndshots', '--subnet', `${ip}.0/24`, '--gateway', `${ip}.254`, `ndshots-${net}`);
		docker('network', 'connect', '--ip', `${ip}.250`, `ndshots-${net}`, 'ndshots');
	}
	await relayNode('Main office', 'main-rack', 'main', '10.0.1.5', ['NODE_PUBLIC_ADDR=198.51.100.20:21117']);
	await relayNode('Main office', 'main-backup', 'main', '10.0.1.6');
	docker('rm', '-f', 'ndshots-main-backup');
	await until('main-backup offline', async () => (await siteNamed('Main office')).nodes.some((n: any) => n.name === 'main-backup' && !n.online));
}, true);

step('relay nodes of the other sites', async () => {
	const main = await siteNamed('Main office');
	const branch = await siteNamed('Branch');
	await api('PATCH', `/api/sites/${branch.id}`, { name: 'Branch', vpn_group: main.vpn_group, org_id: main.org_id });
	const warehouse = unwrap(await api('POST', '/api/sites', { name: 'Warehouse', vpn_group: '', org_id: main.org_id }));
	await api('PUT', `/api/sites/${warehouse.id}/networks`, { networks: [{ cidr: '10.0.5.0/24', kind: 'private' }] });
	await relayNode('Branch', 'branch-rack', 'branch', '10.0.4.5');
	docker('network', 'connect', '--ip', '10.0.1.204', 'ndshots-main', 'ndshots-branch-rack');
	docker('network', 'connect', '--ip', '10.0.4.201', 'ndshots-branch', 'ndshots-main-rack');
	await relayNode('Warehouse', 'warehouse-rack', 'warehouse', '10.0.5.5', ['NODE_PUBLIC_ADDR=203.0.113.30:21117']);
	await relayNode('Kestrel Freight depot', 'depot-rack', 'main', '10.0.1.8', ['NODE_FORWARD=Y', 'NODE_FORWARD_LISTEN=10.0.1.8']);
}, true);

// [ID, name, organization, network, address, the ID server it uses]
const PEERS: [string, string, string, string, string, string][] = [
	['900300001', 'Treatment room 1', 'Pineapple Dental Clinic', 'main', '10.0.1.31', '10.0.1.250:21116'],
	['900300002', 'Front desk', 'Pineapple Dental Clinic', 'main', '10.0.1.32', '10.0.1.250:21116'],
	['900300003', 'Branch front desk', 'Pineapple Dental Clinic', 'branch', '10.0.4.31', '10.0.4.250:21116'],
	['900300004', 'Depot scanner', 'Kestrel Freight', 'main', '10.0.1.41', '10.0.1.8:21116'],
	['900300005', 'Depot label printer', 'Kestrel Freight', 'main', '10.0.1.42', '10.0.1.8:21116']
];
const serverKey = () => docker('exec', 'ndshots', 'cat', '/opt/rustdesk/id_ed25519.pub');
const connect = (from: string, to: string, bytes: number, ...how: string[]) => {
	const [id, , , , , server] = PEERS.find((p) => p[0] === from)!;
	return docker('exec', ...how, `ndshots-pc-${id}`, '/ndbin/sites-e2e-peer', 'connect', '-server', server, '-id', id, '-target', to, '-key', serverKey(), '-bytes', String(bytes));
};

step('computers at the sites', async () => {
	const orgs = unwrap(await api('GET', '/api/panel/org'));
	// The demo policy allows this organization one relay server only, which rules its own nodes out
	const clinic = (orgs.organizations ?? orgs).find((o: any) => o.name === 'Pineapple Dental Clinic');
	await api('PUT', `/api/panel/policies/${clinic.id}/network`, { block_direct_p2p: false, allowed_relay_servers: [], ip_allowlist: [] });
	for (const [id, name, orgName, net, ip, server] of PEERS) {
		inSite(net, ip, `pc-${id}`, ['PEER_KEY_DIR=/keys'], '/ndbin/sites-e2e-peer', 'target', '-server', server, '-id', id, '-key', serverKey());
		// New computers wait for approval; the server then asks the running peer for its key
		const there = () => api('GET', `/api/devices/${id}`).catch(() => undefined);
		await until(`computer ${id}`, async () => (await there()) ?? (await api('POST', `/api/enrollment/approve/${id}`).catch(() => undefined), undefined));
		const org = (orgs.organizations ?? orgs).find((o: any) => o.name === orgName);
		await api('POST', `/api/panel/org/${org.id}/devices`, { device_id: id });
		await api('PATCH', `/api/devices/${id}`, { display_name: name });
	}
	const relayOf = (from: string, to: string, bytes: number) => JSON.parse(connect(from, to, bytes).split('\n').pop()!).relay as string;
	// The server takes a moment to see the new members at their sites; this pair is in no picture
	await until('sessions over the relay nodes', async () => !relayOf('900300003', '900300002', 1000).startsWith('desk.'));
	for (const [from, mb] of [['900300002', 150], ['900300003', 200], ['900300002', 180], ['900300003', 250]] as const) relayOf(from, '900300001', mb * 1_000_000);
}, true);

// A session for the row of a node that relays one. The test peer gives up after 20 seconds,
// so take sites-node-session right after this step.
step('running session', async () => {
	connect('900300002', '900300001', 1_000_000_000, '-d');
	await until('the session', async () => (await siteNamed('Main office')).nodes.some((n: any) => n.active_sessions > 0));
}, true);

// A real identity provider for the SAML test's picture: Keycloak in the console's network,
// with one person in the group helpdesk. It takes the place of the made-up provider above.
step('identity provider', async () => {
	const idp = 'http://id.fernhill-it.de:8080';
	const near = 'http://127.0.0.1:25808';
	docker('run', '-d', '--name', 'ndshots-idp', '--label', 'ndshots', '--network', 'ndshots', '--network-alias', 'id.fernhill-it.de', '-p', '127.0.0.1:25808:8080',
		'-e', 'KC_BOOTSTRAP_ADMIN_USERNAME=admin', '-e', 'KC_BOOTSTRAP_ADMIN_PASSWORD=admin', 'quay.io/keycloak/keycloak:26.4', 'start-dev', `--hostname=${idp}`);
	await until('Keycloak', () => fetch(`${near}/realms/master`).then((r) => r.ok, () => false));
	const sent = await fetch(`${near}/realms/master/protocol/openid-connect/token`, {
		method: 'POST', body: new URLSearchParams({ grant_type: 'password', client_id: 'admin-cli', username: 'admin', password: 'admin' })
	});
	const { access_token: token } = (await sent.json()) as { access_token: string };
	const admin = async (p: string, body: unknown) => {
		const xml = typeof body === 'string';
		const res = await fetch(`${near}/admin/realms${p}`, {
			method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': xml ? 'application/xml' : 'application/json' }, body: xml ? body : JSON.stringify(body)
		});
		if (!res.ok) throw new Error(`Keycloak ${p}: ${res.status} ${(await res.text()).slice(0, 200)}`);
		return res;
	};
	await admin('', { realm: 'fernhill', enabled: true });
	await admin('/fernhill/groups', { name: 'helpdesk' });
	await admin('/fernhill/users', {
		username: 'grace', email: 'grace@fernhill-it.de', firstName: 'Grace', lastName: 'Hopper', enabled: true, emailVerified: true, groups: ['/helpdesk'],
		credentials: [{ type: 'password', value: 'grace', temporary: false }]
	});
	// Keycloak reads the console's own metadata, for its public address
	const metadata = docker('exec', 'ndshots', 'node', '-e',
		`fetch('http://127.0.0.1:5000/api/auth/saml/metadata',{headers:{'X-Forwarded-Proto':'https','X-Forwarded-Host':'desk.fernhill-it.de'}}).then(r=>r.text()).then(t=>console.log(t))`);
	const client = (await (await admin('/fernhill/client-description-converter', metadata)).json()) as any;
	client.attributes = { ...client.attributes, 'saml.assertion.signature': 'true', 'saml.server.signature': 'true', saml_force_name_id_format: 'true', saml_name_id_format: 'username' };
	client.protocolMappers = [
		{ name: 'email', protocol: 'saml', protocolMapper: 'saml-user-property-mapper', config: { 'user.attribute': 'email', 'attribute.name': 'email', 'attribute.nameformat': 'Basic' } },
		{ name: 'groups', protocol: 'saml', protocolMapper: 'saml-group-membership-mapper', config: { 'attribute.name': 'groups', 'full.path': 'false', single: 'false', 'attribute.nameformat': 'Basic' } }
	];
	await admin('/fernhill/clients', client);
	await api('PUT', '/api/settings/saml', {
		enabled: false, display_name: 'Keycloak', metadata_url: `${idp}/realms/fernhill/protocol/saml/descriptor`, metadata_xml: '',
		attr_username: '', attr_email: 'email', attr_name: '', attr_groups: 'groups', default_role: 'viewer', group_role_map: 'helpdesk=operator', allow_signup: true
	});
}, true);

step('address books', async () => {
	const accounts = (await api('GET', '/api/address-books/accounts')).data as { id: number; username: string }[];
	const id = (name: string) => accounts.find((a) => a.username === name)?.id;
	const books: [string, string, [string, number][], boolean][] = [
		['Pineapple Dental Clinic', 'Reception, treatment rooms and the practice server.', [['mara.jensen', 3], ['lena.hoffmann', 2], ['tom.becker', 1]], false],
		['Kestrel Freight', 'Warehouse scanners and the office laptops.', [['mara.jensen', 2], ['tom.becker', 1]], true]
	];
	const have = ((await api('GET', '/api/address-books')).data?.books ?? []) as { guid: string; name: string }[];
	for (const [name, note, members, selfJoin] of books) {
		// A book from an earlier run keeps its place; only its members are set again
		const book = have.find((b) => b.name === name) ?? ((await api('POST', '/api/address-books', { name, note, self_join: selfJoin })).data as { guid: string });
		const list = members.flatMap(([user, rule]) => (id(user) ? [{ id: id(user), rule }] : []));
		await api('PUT', `/api/address-books/${book.guid}/members`, { members: list });
	}
});

step('companion pilot', async () => {
	const rollout = await api('GET', '/api/companion-releases/rollout');
	const tag = (rollout.releases as string[] | undefined)?.[0];
	if (!tag) throw new Error('no imported Companion release to pin');
	await api('PUT', '/api/companion-releases/rollout', { action: 'pin', group: 'pilot', tag, expected_tag: '' });
});

await signIn();
const only = process.argv.slice(2);
let failed = 0;
for (const [name, fn, late] of steps) {
	if (only.length ? !only.includes(name) : late) continue;
	try {
		await fn();
		console.log('done', name);
	} catch (err) {
		failed++;
		console.error('failed', name + ':', (err as Error).message);
	}
}
process.exit(failed ? 1 : 0);
