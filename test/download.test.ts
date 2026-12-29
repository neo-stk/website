// Tests of the download page's two decisions: which release it offers (src/client-release.ts)
// and which file it recommends for the visitor's system (src/detect.ts).   npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickRelease, fileOf, parseSums, compareTags, versionOf, toClientRelease } from '../src/client-release.ts';
import { pickServerRelease, vmFormatOf, isVmPackagesFile, toServerVmRelease } from '../src/server-release.ts';
import { downloadMain } from '../src/download.ts';
import { detectSystem, recommendationOf, RECOMMENDATIONS } from '../src/detect.ts';
import type { Seen } from '../src/detect.ts';

/* ---------- which release ---------- */

const rel = (tag: string, prerelease: boolean, published: string | null = '2026-11-24T00:00:00Z', draft = false) => ({ tag, prerelease, published, draft });

test('only release candidates: the newest candidate, no preview', () => {
	const out = pickRelease([rel('desktop-v1.5.0-rc.4', true), rel('desktop-v1.5.0-rc.7', true), rel('desktop-v1.5.0-rc.6', true)]);
	assert.equal(out.main?.tag, 'desktop-v1.5.0-rc.7');
	assert.equal(out.preview, null);
});

test('a final release and a newer candidate: the final one, the candidate as preview', () => {
	const out = pickRelease([rel('desktop-v1.6.0-rc.1', true), rel('desktop-v1.5.0', false), rel('desktop-v1.5.0-rc.7', true)]);
	assert.equal(out.main?.tag, 'desktop-v1.5.0');
	assert.equal(out.preview?.tag, 'desktop-v1.6.0-rc.1');
});

test('a final release and only older candidates: the final one, no preview', () => {
	const out = pickRelease([rel('desktop-v1.5.0-rc.7', true), rel('desktop-v1.5.0', false)]);
	assert.equal(out.main?.tag, 'desktop-v1.5.0');
	assert.equal(out.preview, null);
});

test('a final release only', () => {
	const out = pickRelease([rel('desktop-v1.5.0', false), rel('desktop-v1.4.2', false)]);
	assert.equal(out.main?.tag, 'desktop-v1.5.0');
	assert.equal(out.preview, null);
});

test('nothing published: neither', () => {
	assert.deepEqual(pickRelease([]), { main: null, preview: null });
	const out = pickRelease([rel('desktop-v1.6.0', false, null), rel('desktop-v1.7.0', false, '2026-11-24T00:00:00Z', true), rel('support-v1.5.0', false), rel('v3.6.0', false)]);
	assert.deepEqual(out, { main: null, preview: null });
});

test('versions compare as numbers, rc.10 after rc.9', () => {
	assert.ok(compareTags('desktop-v1.5.0-rc.10', 'desktop-v1.5.0-rc.9') > 0);
	assert.ok(compareTags('desktop-v1.10.0', 'desktop-v1.9.0') > 0);
	assert.ok(compareTags('desktop-v1.5.0', 'desktop-v1.5.0-rc.9') > 0);
	assert.equal(pickRelease([rel('desktop-v1.5.0-rc.9', true), rel('desktop-v1.5.0-rc.10', true)]).main?.tag, 'desktop-v1.5.0-rc.10');
});

test('the files of a release by name', () => {
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-windows-x86_64.exe'), { os: 'windows', arch: 'x64', kind: 'exe' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-windows-aarch64.msi'), { os: 'windows', arch: 'arm64', kind: 'msi' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-windows-x86_64.tar.gz'), { os: 'windows', arch: 'x64', kind: 'portable' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-macos-aarch64.dmg'), { os: 'macos', arch: 'arm64', kind: 'dmg' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-macos-x86_64-portable.zip'), { os: 'macos', arch: 'x64', kind: 'portable' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-linux-aarch64.deb'), { os: 'linux', arch: 'arm64', kind: 'deb' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-linux-x86_64.rpm'), { os: 'linux', arch: 'x64', kind: 'rpm' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-linux-x86_64-suse.rpm'), { os: 'linux', arch: 'x64', kind: 'suse' });
	assert.deepEqual(fileOf('neodesk-1.5.0-rc.7-linux-aarch64-portable.tar.gz'), { os: 'linux', arch: 'arm64', kind: 'portable' });
	for (const other of ['neodesk-template-x86_64.msi', 'SHA256SUMS', 'neodesk-desktop-manifest.json', 'generator-templates-1.5.0-rc.7.tar.gz']) assert.equal(fileOf(other), null, other);
});

test('Desktop never takes the Companion\'s files', () => {
	for (const name of ['neodesk-support-generic-windows-x86_64.exe', 'neodesk-companion-generic-linux-x86_64.tar.gz', 'NeoDesk-Companion-0.0.13-x64.msi']) assert.equal(fileOf(name), null, name);
});

/* ---------- the Companion ---------- */

test('the Companion: companion-v and the support-v tags before the rename, one line of versions', () => {
	const out = pickRelease([rel('support-v0.0.11', false), rel('companion-v0.0.13', false), rel('support-v0.0.12', false), rel('desktop-v1.6.0', false)], 'companion');
	assert.equal(out.main?.tag, 'companion-v0.0.13');
	assert.equal(out.preview, null);
	assert.ok(compareTags('companion-v0.0.13', 'support-v0.0.12') > 0);
});

test('the Companion before its first companion-v release: the newest support-v release', () => {
	const out = pickRelease([rel('support-v0.0.10', false), rel('support-v0.0.11', false), rel('desktop-v1.5.0-rc.10', true)], 'companion');
	assert.equal(out.main?.tag, 'support-v0.0.11');
});

test('the Companion\'s tags are not Desktop\'s, and Desktop\'s are not the Companion\'s', () => {
	assert.equal(pickRelease([rel('companion-v0.0.13', false), rel('support-v0.0.11', false)]).main, null);
	assert.equal(pickRelease([rel('desktop-v1.5.0', false)], 'companion').main, null);
	assert.equal(versionOf('companion-v0.0.13-rc.1', 'companion'), '0.0.13-rc.1');
	assert.equal(versionOf('companion-v0.0.13'), null);
});

test('the Companion\'s files by name, old and new', () => {
	const cases: [string, ReturnType<typeof fileOf>][] = [
		['neodesk-support-generic-windows-x86_64.exe', { os: 'windows', arch: 'x64', kind: 'exe' }],
		['neodesk-support-generic-windows-aarch64.msi', { os: 'windows', arch: 'arm64', kind: 'msi' }],
		['neodesk-support-generic-windows-x86_64.zip', { os: 'windows', arch: 'x64', kind: 'portable' }],
		['neodesk-support-generic-macos-aarch64.tar.gz', { os: 'macos', arch: 'arm64', kind: 'portable' }],
		['neodesk-support-generic-linux-x86_64.tar.gz', { os: 'linux', arch: 'x64', kind: 'portable' }],
		['neodesk-companion-generic-windows-x86_64.msi', { os: 'windows', arch: 'x64', kind: 'msi' }],
		['neodesk-companion-generic-macos-x86_64.tar.gz', { os: 'macos', arch: 'x64', kind: 'portable' }],
		['NeoDesk-Support-0.0.12-x64.msi', { os: 'windows', arch: 'x64', kind: 'msi' }],
		['NeoDesk-Support-0.0.12-arm64.zip', { os: 'windows', arch: 'arm64', kind: 'portable' }],
		['NeoDesk-Support-0.0.12-macOS-arm64.tar.gz', { os: 'macos', arch: 'arm64', kind: 'portable' }],
		['NeoDesk-Companion-0.0.13-x64.exe', { os: 'windows', arch: 'x64', kind: 'exe' }],
		['NeoDesk-Companion-0.0.13-rc.1-Linux-x64.tar.gz', { os: 'linux', arch: 'x64', kind: 'portable' }],
		['NeoDesk-Companion-0.0.13-macOS-x64.tar.gz', { os: 'macos', arch: 'x64', kind: 'portable' }],
		['NeoDesk-Companion-0.0.13-macOS-arm64.dmg', { os: 'macos', arch: 'arm64', kind: 'dmg' }],
		['neodesk-companion-generic-macos-x86_64.dmg', { os: 'macos', arch: 'x64', kind: 'dmg' }]
	];
	for (const [name, want] of cases) assert.deepEqual(fileOf(name, 'companion'), want, name);
	for (const other of ['manifest.json', 'manifest.sig', 'SHA256SUMS', 'neodesk-1.5.0-windows-x86_64.exe', 'neodesk-companion-3f2a-windows-x86_64.zip']) assert.equal(fileOf(other, 'companion'), null, other);
});

test('a release from GitHub reads its files by its own app', () => {
	const asset = (name: string) => ({ name, size: 1, browser_download_url: `https://example.invalid/${name}` });
	const gh = (tag: string, names: string[]) => ({ tag_name: tag, draft: false, prerelease: false, published_at: '2026-11-28T00:00:00Z', html_url: '', assets: names.map(asset) });
	const support = toClientRelease(gh('support-v0.0.11', ['manifest.json', 'neodesk-support-generic-windows-x86_64.msi', 'SHA256SUMS']), new Map(), []);
	assert.equal(support.version, '0.0.11');
	assert.deepEqual(support.files.map((f) => f.name), ['neodesk-support-generic-windows-x86_64.msi']);
	const companion = toClientRelease(gh('companion-v0.0.13', ['NeoDesk-Companion-0.0.13-x64.msi', 'NeoDesk-Companion-0.0.13-Linux-arm64.tar.gz']), new Map(), []);
	assert.equal(companion.version, '0.0.13');
	assert.deepEqual(companion.files.map((f) => `${f.os}/${f.arch}/${f.kind}`), ['windows/x64/msi', 'linux/arm64/portable']);
});

/* ---------- NeoDesk Headless ---------- */

const HEADLESS = [
	'neodesk-headless_1.6.0_amd64.deb',
	'neodesk-headless_1.6.0_arm64.deb',
	'neodesk-headless-1.6.0.x86_64.rpm',
	'neodesk-headless-1.6.0.aarch64.rpm',
	'neodesk-headless-1.6.0-linux-x86_64.tar.gz',
	'neodesk-headless-1.6.0-linux-aarch64.tar.gz',
	'neodesk-headless-1.6.0-windows-x86_64.zip'
];

test('Headless files on Desktop\'s release are never Desktop\'s files, and the release lists them apart', () => {
	for (const name of HEADLESS) assert.equal(fileOf(name), null, name);
	const asset = (name: string) => ({ name, size: 2, browser_download_url: `https://example.invalid/${name}` });
	const names = ['neodesk-1.6.0-linux-x86_64.deb', 'neodesk-1.6.0-windows-x86_64.exe', 'SHA256SUMS', ...HEADLESS];
	const sums = new Map([['neodesk-headless_1.6.0_amd64.deb', 'a'.repeat(64)]]);
	const desktop = toClientRelease({ tag_name: 'desktop-v1.6.0', draft: false, prerelease: false, published_at: '2026-12-10T00:00:00Z', html_url: '', assets: names.map(asset) }, sums, []);
	assert.deepEqual(desktop.files.map((f) => f.name), ['neodesk-1.6.0-linux-x86_64.deb', 'neodesk-1.6.0-windows-x86_64.exe']);
	assert.deepEqual(
		(desktop.headless ?? []).map((f) => `${f.os}/${f.arch}/${f.kind}`),
		['linux/x64/deb', 'linux/arm64/deb', 'linux/x64/rpm', 'linux/arm64/rpm', 'linux/x64/portable', 'linux/arm64/portable', 'windows/x64/portable']
	);
	assert.equal(desktop.headless?.[0].sha256, 'a'.repeat(64));
	const companion = toClientRelease({ tag_name: 'companion-v1.0.0', draft: false, prerelease: false, published_at: '2026-12-10T00:00:00Z', html_url: '', assets: HEADLESS.map(asset) }, new Map(), []);
	assert.equal(companion.headless, undefined);
});

test('SHA256SUMS lines', () => {
	const sums = parseSums('ef03b3f019ba579a7f3eff4a608c90ae3e6e00b46abbea737e5055b412ebe72a  neodesk-1.5.0-rc.7-windows-x86_64.exe\r\nnot a line\n');
	assert.equal(sums.get('neodesk-1.5.0-rc.7-windows-x86_64.exe'), 'ef03b3f019ba579a7f3eff4a608c90ae3e6e00b46abbea737e5055b412ebe72a');
	assert.equal(sums.size, 1);
});

/* ---------- Server VM image ---------- */

test('server VM image asset names and order', () => {
	assert.equal(vmFormatOf('neodesk-4.1.0-amd64.qcow2'), 'qcow2');
	assert.equal(vmFormatOf('neodesk-4.1.0-amd64.ova'), 'ova');
	assert.equal(vmFormatOf('neodesk-4.1.0-amd64.vhdx.zip'), 'vhdx.zip');
	assert.equal(vmFormatOf('neodesk-4.1.0-amd64.raw.xz'), 'raw.xz');
	assert.equal(vmFormatOf('neodesk-4.1.0-amd64.packages.txt'), null);
	assert.equal(vmFormatOf('neodesk-server-linux-amd64'), null);
	assert.equal(isVmPackagesFile('neodesk-4.1.0-amd64.packages.txt'), true);
	assert.equal(isVmPackagesFile('SHA256SUMS'), false);
});

test('server release without VM assets returns null; with VM assets returns all formats, packages and sums', () => {
	const asset = (name: string, size = 1_500_000_000, digest?: string) => ({ name, size, browser_download_url: `https://example.invalid/${name}`, digest });
	const withoutVm = {
		tag_name: 'v4.1.0',
		draft: false,
		prerelease: false,
		published_at: '2026-12-19T00:00:00Z',
		html_url: 'https://github.com/neo-stk/neodesk/releases/tag/v4.1.0',
		assets: [asset('neodesk-server-linux-amd64', 42_000_000), asset('SHA256SUMS', 512)]
	};
	assert.equal(pickServerRelease([withoutVm])?.tag_name, 'v4.1.0');
	// A newer candidate is not the release the site names, unless there is no full one
	const candidate = { ...withoutVm, tag_name: 'v4.2.0-rc.1', prerelease: true, published_at: '2026-12-20T00:00:00Z' };
	assert.equal(pickServerRelease([candidate, withoutVm])?.tag_name, 'v4.1.0');
	assert.equal(pickServerRelease([candidate])?.tag_name, 'v4.2.0-rc.1');
	assert.equal(toServerVmRelease(withoutVm, new Map(), []), null);

	const hash = 'b'.repeat(64);
	const withVm = {
		...withoutVm,
		assets: [
			asset('neodesk-4.1.0-amd64.raw.xz', 610_000_000),
			asset('neodesk-4.1.0-amd64.qcow2', 780_000_000, `sha256:${hash}`),
			asset('neodesk-4.1.0-amd64.vhdx.zip', 720_000_000),
			asset('neodesk-4.1.0-amd64.ova', 690_000_000),
			asset('neodesk-4.1.0-amd64.packages.txt', 18_400),
			asset('SHA256SUMS', 1024),
			asset('SHA256SUMS.sig', 128)
		]
	};
	const problems: string[] = [];
	const vm = toServerVmRelease(withVm, new Map([['neodesk-4.1.0-amd64.qcow2', hash], ['neodesk-4.1.0-amd64.ova', 'c'.repeat(64)]]), problems);
	assert.deepEqual(problems, []);
	assert.ok(vm);
	assert.deepEqual(vm.files.map((f) => f.format), ['qcow2', 'ova', 'vhdx.zip', 'raw.xz']);
	assert.equal(vm.files[0].sha256, hash);
	assert.equal(vm.files[1].sha256, 'c'.repeat(64));
	assert.equal(vm.packages?.name, 'neodesk-4.1.0-amd64.packages.txt');
	assert.equal(vm.sums, 'https://example.invalid/SHA256SUMS');
	assert.equal(vm.sumsSig, 'https://example.invalid/SHA256SUMS.sig');

	const mismatch: string[] = [];
	toServerVmRelease(withVm, new Map([['neodesk-4.1.0-amd64.qcow2', 'd'.repeat(64)]]), mismatch);
	assert.equal(mismatch.length, 1);

	// SHA256SUMS could not be read: the hash GitHub computed
	const unread: string[] = [];
	assert.equal(toServerVmRelease(withVm, new Map(), unread)?.files[0].sha256, hash);
	assert.deepEqual(unread, []);

	const links = {
		docs: (p: string) => p,
		server: '/#server',
		discord: '',
		discussions: '',
		releases: 'https://github.com/neo-stk/neodesk-client/releases',
		serverReleases: 'https://github.com/neo-stk/neodesk/releases',
		abuse: '/abuse/'
	};
	const enFallback = downloadMain('en', { main: null, preview: null }, links, null);
	assert.match(enFallback, /id="vm-image"/);
	assert.match(enFallback, /\/docs\/getting-started\/vm-image/);
	assert.match(enFallback, /https:\/\/github\.com\/neo-stk\/neodesk\/releases/);
	assert.doesNotMatch(enFallback, /id="vm-formats"/);

	const enLive = downloadMain('en', { main: null, preview: null }, links, vm);
	assert.match(enLive, /id="vm-formats"/);
	assert.match(enLive, /neodesk-4\.1\.0-amd64\.qcow2/);
	assert.match(enLive, /neodesk-4\.1\.0-amd64\.ova/);
	assert.match(enLive, /neodesk-4\.1\.0-amd64\.vhdx\.zip/);
	assert.match(enLive, /neodesk-4\.1\.0-amd64\.raw\.xz/);
	assert.match(enLive, /neodesk-4\.1\.0-amd64\.packages\.txt/);
	assert.match(enLive, /SHA256SUMS\.sig/);
	assert.match(enLive, /\/docs\/getting-started\/vm-image#check-the-download/);
});

/* ---------- which file ---------- */

const CHROME_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const EDGE_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const FIREFOX_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0';
const SAFARI_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const CHROME_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const FIREFOX_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID_PHONE = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const ANDROID_TABLET = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const FIREFOX_UBUNTU = 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0';
const FIREFOX_FEDORA = 'Mozilla/5.0 (X11; Fedora; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0';
const FIREFOX_LINUX_ARM = 'Mozilla/5.0 (X11; Linux aarch64; rv:133.0) Gecko/20100101 Firefox/133.0';
const CHROME_LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CHROMIUM_PI32 = 'Mozilla/5.0 (X11; Linux armv7l) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CHROMEBOOK = 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const CASES: [string, Seen, string][] = [
	// Windows: the processor is sure only where userAgentData tells it
	['Chrome on Windows, no architecture yet', { userAgent: CHROME_WIN, hints: { platform: 'Windows', mobile: false } }, 'windows-guess'],
	['Chrome on Windows x64', { userAgent: CHROME_WIN, hints: { platform: 'Windows', mobile: false, architecture: 'x86' } }, 'windows-x64'],
	['Edge on Windows on ARM', { userAgent: EDGE_WIN, hints: { platform: 'Windows', mobile: false, architecture: 'arm' } }, 'windows-arm64'],
	['Firefox on Windows', { userAgent: FIREFOX_WIN }, 'windows-guess'],
	['a Windows user agent that names ARM64', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; ARM64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' }, 'windows-arm64'],
	// macOS: Safari and Firefox never tell the processor
	['Safari on a Mac', { userAgent: SAFARI_MAC, touchPoints: 0 }, 'macos'],
	['Firefox on a Mac', { userAgent: FIREFOX_MAC }, 'macos'],
	['Chrome on a Mac, no architecture yet', { userAgent: CHROME_MAC, hints: { platform: 'macOS', mobile: false } }, 'macos'],
	['Chrome on an Apple silicon Mac', { userAgent: CHROME_MAC, hints: { platform: 'macOS', mobile: false, architecture: 'arm' } }, 'macos-arm64'],
	['Chrome on an Intel Mac', { userAgent: CHROME_MAC, hints: { platform: 'macOS', mobile: false, architecture: 'x86' } }, 'macos-x64'],
	// Linux
	['Firefox on Ubuntu', { userAgent: FIREFOX_UBUNTU }, 'linux-deb-x64'],
	['Firefox on Fedora', { userAgent: FIREFOX_FEDORA }, 'linux-rpm-x64'],
	['Firefox on ARM Linux', { userAgent: FIREFOX_LINUX_ARM }, 'linux-arm64'],
	['Chrome on Linux x64', { userAgent: CHROME_LINUX, hints: { platform: 'Linux', mobile: false, architecture: 'x86' } }, 'linux-x64'],
	['Chrome on ARM Linux', { userAgent: CHROME_LINUX, hints: { platform: 'Linux', mobile: false, architecture: 'arm' } }, 'linux-arm64'],
	['Chromium on 32-bit Raspberry Pi OS', { userAgent: CHROMIUM_PI32 }, 'other'],
	// Phones and tablets
	['Safari on an iPhone', { userAgent: IPHONE, touchPoints: 5 }, 'phone'],
	['Safari on an iPad, which asks for the desktop page', { userAgent: SAFARI_MAC, touchPoints: 5 }, 'phone'],
	['Chrome on an Android phone', { userAgent: ANDROID_PHONE, hints: { platform: 'Android', mobile: true } }, 'phone'],
	['Chrome on an Android tablet', { userAgent: ANDROID_TABLET, hints: { platform: 'Android', mobile: false } }, 'phone'],
	// Unknown
	['a Chromebook', { userAgent: CHROMEBOOK, hints: { platform: 'Chrome OS', mobile: false } }, 'other'],
	['no user agent', { userAgent: '' }, 'other'],
	['a crawler', { userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }, 'other']
];

for (const [name, seen, want] of CASES) {
	test(`recommends ${want} for ${name}`, () => assert.equal(recommendationOf(detectSystem(seen)), want));
}

test('a Linux family the user agent names picks its package', () => {
	assert.equal(recommendationOf({ os: 'linux', arch: 'arm64', archSure: true, linux: 'suse' }), 'linux-suse-arm64');
});

test('every recommendation has a block on the page', () => {
	for (const [, seen] of CASES) assert.ok(RECOMMENDATIONS.includes(recommendationOf(detectSystem(seen))));
});

test('the two functions work on their own, as the page runs them', () => {
	// The page's script holds their source text without the module around it
	const detect = new Function(`return ${detectSystem.toString()}`)() as typeof detectSystem;
	const recommend = new Function(`return ${recommendationOf.toString()}`)() as typeof recommendationOf;
	for (const [name, seen, want] of CASES) assert.equal(recommend(detect(seen)), want, name);
});
