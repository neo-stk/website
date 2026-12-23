// The apps' downloads for the download page (/download/): which release of NeoDesk Desktop
// and of NeoDesk Companion the page offers, and what each of their files is. The build
// reads the published releases of neo-stk/neodesk-client from GitHub, as it reads the
// server's version; when it can't, it uses the releases recorded in
// src/client-release.json by the last build that could.
//
// Desktop's tags are desktop-v<version>. The Companion's are companion-v<version>; its
// releases from before the rename are support-v<version>, and the Companion continues
// their version numbers, so both count as the Companion's.
//
// pickRelease is the choice itself, a pure function with tests in test/download.test.ts:
// a final release wins over a newer release candidate, which the page then offers lower
// down as a preview; while there is no final release, the newest candidate is the one.

/** The two apps the page offers */
export type Product = 'desktop' | 'companion';
export type ClientOs = 'windows' | 'macos' | 'linux';
export type ClientArch = 'x64' | 'arm64';
/** exe and msi for Windows, dmg for macOS, deb, rpm and suse (the openSUSE rpm) for Linux, and a portable archive for each */
export type FileKind = 'exe' | 'msi' | 'dmg' | 'deb' | 'rpm' | 'suse' | 'portable';

export interface ClientFile {
	name: string;
	os: ClientOs;
	arch: ClientArch;
	kind: FileKind;
	/** Bytes */
	size: number;
	/** The asset's address on GitHub */
	url: string;
	/** From the release's SHA256SUMS; empty when the release publishes none for this file */
	sha256: string;
}

export interface ClientRelease {
	tag: string;
	/** The version without the tag's prefix: 1.5.0-rc.7 */
	version: string;
	prerelease: boolean;
	/** ISO date of publication */
	published: string;
	/** The release's page on GitHub */
	page: string;
	/** The SHA256SUMS file of the release, when it has one */
	sums: string;
	files: ClientFile[];
	/** NeoDesk Headless, whose packages Desktop's releases carry from 1.6.0 on; missing on the Companion's and older releases */
	headless?: ClientFile[];
}

/** What the download page offers of one app: the release, and a newer release candidate as a preview when the release is final */
export interface ProductOffer {
	main: ClientRelease | null;
	preview: ClientRelease | null;
}

/** What the download page offers: Desktop's release and preview, and the Companion's */
export interface ClientOffer extends ProductOffer {
	/** Missing in a src/client-release.json recorded before the Companion was on the page */
	companion?: ProductOffer;
}

/** The part of a release that the choice reads */
export interface ReleaseLike {
	tag: string;
	draft?: boolean;
	prerelease: boolean;
	published: string | null;
}

/** Desktop's tags: desktop-v1.5.0, desktop-v1.5.0-rc.7 */
const DESKTOP_TAG = /^desktop-v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
/** The Companion's tags: companion-v0.0.13, and support-v0.0.11 from before the rename */
const COMPANION_TAG = /^(?:companion|support)-v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
const TAGS: Record<Product, RegExp> = { desktop: DESKTOP_TAG, companion: COMPANION_TAG };
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

/** The version of one app's tag, or null for a tag of the other app or of anything else */
export const versionOf = (tag: string, product: Product = 'desktop') => tag.match(TAGS[product])?.[1] ?? null;

/** The app a tag belongs to, or null */
export const productOf = (tag: string): Product | null => (DESKTOP_TAG.test(tag) ? 'desktop' : COMPANION_TAG.test(tag) ? 'companion' : null);

/** Orders two tags of the same app by their version, a pre-release before its final release (semver) */
export function compareTags(a: string, b: string): number {
	const pa0 = productOf(a);
	const pb0 = productOf(b);
	const ma = pa0 ? versionOf(a, pa0)?.match(VERSION) : null;
	const mb = pb0 ? versionOf(b, pb0)?.match(VERSION) : null;
	if (!ma || !mb) return 0;
	for (let i = 1; i <= 3; i++) if (Number(ma[i]) !== Number(mb[i])) return Number(ma[i]) - Number(mb[i]);
	if (!ma[4] || !mb[4]) return ma[4] ? -1 : mb[4] ? 1 : 0;
	const pa = ma[4].split('.');
	const pb = mb[4].split('.');
	for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
		if (pa[i] === undefined) return -1;
		if (pb[i] === undefined) return 1;
		const na = /^\d+$/.test(pa[i]);
		const nb = /^\d+$/.test(pb[i]);
		if (na && nb && Number(pa[i]) !== Number(pb[i])) return Number(pa[i]) - Number(pb[i]);
		if (na !== nb) return na ? -1 : 1;
		if (!na && pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
	}
	return 0;
}

/**
 * The release of one app the page offers, and a preview. Drafts, unpublished releases and
 * tags of the other app are left out. With a final release, it is the main one, and the
 * newest release candidate is the preview only when it is newer than that release.
 * Without one, the newest release candidate is the main one and there is no preview.
 */
export function pickRelease<T extends ReleaseLike>(releases: T[], product: Product = 'desktop'): { main: T | null; preview: T | null } {
	const published = releases.filter((r) => !r.draft && r.published && versionOf(r.tag, product)).sort((a, b) => compareTags(b.tag, a.tag));
	const final = published.find((r) => !r.prerelease) ?? null;
	const candidate = published.find((r) => r.prerelease) ?? null;
	if (!final) return { main: candidate, preview: null };
	return { main: final, preview: candidate && compareTags(candidate.tag, final.tag) > 0 ? candidate : null };
}

/** Desktop's files: neodesk-1.5.0-windows-x86_64.exe, neodesk-1.5.0-linux-aarch64-suse.rpm */
const DESKTOP_FILE = /^neodesk-(?!(?:support|companion)-generic-).+-(windows|macos|linux)-(x86_64|aarch64)(?:-(portable|suse))?\.(exe|msi|tar\.gz|dmg|zip|deb|rpm)$/;
/**
 * The Companion's files. Generic builds are named neodesk-companion-generic-<os>-<arch>.<ext>,
 * before the rename neodesk-support-generic-<os>-<arch>.<ext>. Releases from support-v0.0.12
 * on carry the version instead: NeoDesk-Support-0.0.12-x64.msi on Windows,
 * NeoDesk-Support-0.0.12-macOS-arm64.tar.gz and -Linux-x64.tar.gz elsewhere, and the same
 * with NeoDesk-Companion.
 */
const COMPANION_GENERIC = /^neodesk-(?:companion|support)-generic-(windows|macos|linux)-(x86_64|aarch64)\.(exe|msi|zip|tar\.gz|dmg|deb|rpm)$/;
const COMPANION_VERSIONED = /^NeoDesk-(?:Companion|Support)-\d+\.\d+\.\d+(?:-(?!macOS-|Linux-)[0-9A-Za-z.]+)?-(macOS-|Linux-)?(x64|arm64)\.(exe|msi|zip|tar\.gz|dmg|deb|rpm)$/;

/**
 * NeoDesk Headless's files on Desktop's release: neodesk-headless_1.6.0_amd64.deb,
 * neodesk-headless-1.6.0.x86_64.rpm, neodesk-headless-1.6.0-linux-x86_64.tar.gz and
 * neodesk-headless-1.6.0-windows-x86_64.zip. The tar.gz and the zip are its portable kind.
 */
const HEADLESS_FILES: [RegExp, ClientOs, FileKind][] = [
	[/^neodesk-headless_[0-9][^_]*_(amd64|arm64)\.deb$/, 'linux', 'deb'],
	[/^neodesk-headless-[0-9].*\.(x86_64|aarch64)\.rpm$/, 'linux', 'rpm'],
	[/^neodesk-headless-[0-9].*-linux-(x86_64|aarch64)\.tar\.gz$/, 'linux', 'portable'],
	[/^neodesk-headless-[0-9].*-windows-(x86_64|aarch64)\.zip$/, 'windows', 'portable']
];

/** What a NeoDesk Headless file is, from its name, or null */
export function headlessFileOf(name: string): Pick<ClientFile, 'os' | 'arch' | 'kind'> | null {
	for (const [pattern, os, kind] of HEADLESS_FILES) {
		const m = name.match(pattern);
		if (m) return { os, arch: m[1] === 'aarch64' || m[1] === 'arm64' ? 'arm64' : 'x64', kind };
	}
	return null;
}

/** The kind of a file from its system and extension, or null for one the page doesn't offer */
function kindOf(os: ClientOs, ext: string, flavour?: string): FileKind | null {
	if (flavour === 'portable') return 'portable';
	if (flavour === 'suse') return os === 'linux' && ext === 'rpm' ? 'suse' : null;
	if (os === 'windows') return ext === 'exe' || ext === 'msi' ? ext : ext === 'tar.gz' ? 'portable' : null;
	if (os === 'macos') return ext === 'dmg' ? 'dmg' : null;
	return ext === 'deb' || ext === 'rpm' ? ext : null;
}

/** What a release file of one app is, from its name, or null for a file the page doesn't offer (templates, manifests, sums) */
export function fileOf(name: string, product: Product = 'desktop'): Pick<ClientFile, 'os' | 'arch' | 'kind'> | null {
	if (product === 'desktop') {
		const m = name.match(DESKTOP_FILE);
		if (!m) return null;
		const os = m[1] as ClientOs;
		const kind = kindOf(os, m[4], m[3]);
		return kind ? { os, arch: m[2] === 'aarch64' ? 'arm64' : 'x64', kind } : null;
	}
	const g = name.match(COMPANION_GENERIC);
	const v = g ? null : name.match(COMPANION_VERSIONED);
	if (!g && !v) return null;
	const os: ClientOs = g ? (g[1] as ClientOs) : v![1] === 'macOS-' ? 'macos' : v![1] === 'Linux-' ? 'linux' : 'windows';
	const arch: ClientArch = g ? (g[2] === 'aarch64' ? 'arm64' : 'x64') : (v![2] as ClientArch);
	const ext = g ? g[3] : v![3];
	// The Companion's zip and its archives for macOS and Linux run without installing
	const kind = ext === 'zip' || (os !== 'windows' && ext === 'tar.gz') ? 'portable' : kindOf(os, ext);
	return kind ? { os, arch, kind } : null;
}

/** The lines of a SHA256SUMS file as file name to hash */
export function parseSums(text: string): Map<string, string> {
	const out = new Map<string, string>();
	for (const line of text.split(/\r?\n/)) {
		const m = line.match(/^([0-9a-f]{64}) [ *](.+)$/i);
		if (m) out.set(m[2].trim(), m[1].toLowerCase());
	}
	return out;
}

/** A release from GitHub's API, as far as the build reads it */
export interface GitHubRelease {
	tag_name: string;
	draft: boolean;
	prerelease: boolean;
	published_at: string | null;
	html_url: string;
	assets: { name: string; size: number; browser_download_url: string; digest?: string | null }[];
}

/**
 * A GitHub release as the page's release, with the hashes of its SHA256SUMS. A file whose
 * hash in SHA256SUMS differs from the one GitHub computed is a problem: the build stops.
 */
export function toClientRelease(r: GitHubRelease, sums: Map<string, string>, problems: string[]): ClientRelease {
	const product = productOf(r.tag_name) ?? 'desktop';
	const files: ClientFile[] = [];
	for (const a of r.assets) {
		const what = fileOf(a.name, product);
		if (!what) continue;
		const sha256 = sums.get(a.name) ?? '';
		const digest = a.digest?.replace(/^sha256:/, '').toLowerCase();
		if (sha256 && digest && sha256 !== digest) problems.push(`${r.tag_name}: ${a.name} has ${sha256} in SHA256SUMS, but GitHub computed ${digest}`);
		files.push({ name: a.name, ...what, size: a.size, url: a.browser_download_url, sha256 });
	}
	const headless: ClientFile[] = [];
	if (product === 'desktop') {
		for (const a of r.assets) {
			const what = headlessFileOf(a.name);
			if (!what) continue;
			const sha256 = sums.get(a.name) ?? '';
			const digest = a.digest?.replace(/^sha256:/, '').toLowerCase();
			if (sha256 && digest && sha256 !== digest) problems.push(`${r.tag_name}: ${a.name} has ${sha256} in SHA256SUMS, but GitHub computed ${digest}`);
			headless.push({ name: a.name, ...what, size: a.size, url: a.browser_download_url, sha256 });
		}
	}
	const sumsAsset = r.assets.find((a) => a.name === 'SHA256SUMS');
	return {
		tag: r.tag_name,
		version: versionOf(r.tag_name, product) ?? r.tag_name,
		prerelease: r.prerelease,
		published: r.published_at ?? '',
		page: r.html_url,
		sums: sumsAsset?.browser_download_url ?? '',
		files,
		...(headless.length ? { headless } : {})
	};
}
