// The server's VM image assets for the download page (/download/ and /de/download/):
// picked from the newest published release of neodeskapp/neodesk (v<version>). When the
// newest release has no VM image assets yet, toServerVmRelease returns null and the
// download page shows a fallback note until a release ships with them.
import type { GitHubRelease } from './client-release.ts';

export type VmFormat = 'qcow2' | 'ova' | 'vhdx.zip' | 'raw.xz';
export const VM_FORMATS: readonly VmFormat[] = ['qcow2', 'ova', 'vhdx.zip', 'raw.xz'];

export interface ServerVmFile {
	name: string;
	format: VmFormat;
	/** Bytes */
	size: number;
	/** The asset's address on GitHub */
	url: string;
	/** From SHA256SUMS or GitHub's digest; empty when neither provides one */
	sha256: string;
}

export interface ServerVmAsset {
	name: string;
	/** Bytes */
	size: number;
	/** The asset's address on GitHub */
	url: string;
	/** From SHA256SUMS or GitHub's digest; empty when neither provides one */
	sha256: string;
}

export interface ServerVmRelease {
	tag: string;
	/** The version without the leading "v" */
	version: string;
	prerelease: boolean;
	/** ISO date of publication */
	published: string;
	/** The release's page on GitHub */
	page: string;
	/** The SHA256SUMS file of the release, when it has one */
	sums: string;
	/** The SHA256SUMS.sig file of the release, when it has one */
	sumsSig: string;
	files: ServerVmFile[];
	packages: ServerVmAsset | null;
}

const SERVER_TAG = /^v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
const VM_IMAGE_FILE = /^neodesk-\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?-amd64\.(qcow2|ova|vhdx\.zip|raw\.xz)$/;
const VM_PACKAGES_FILE = /^neodesk-\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?-amd64\.packages\.txt$/;

/** The newest published server release (vX.Y.Z...), or the one matching `version` when given. */
export function pickServerRelease(releases: GitHubRelease[], version?: string): GitHubRelease | null {
	const published = releases
		.filter((r) => !r.draft && !!r.published_at && SERVER_TAG.test(r.tag_name))
		.sort((a, b) => (a.published_at! < b.published_at! ? 1 : -1));
	if (version) return published.find((r) => r.tag_name === `v${version}`) ?? null;
	return published[0] ?? null;
}

/** The VM image format of a release asset by name, or null. */
export function vmFormatOf(name: string): VmFormat | null {
	const m = name.match(VM_IMAGE_FILE);
	return m ? (m[1] as VmFormat) : null;
}

/** Whether a release asset is the VM image's Debian package list. */
export const isVmPackagesFile = (name: string) => VM_PACKAGES_FILE.test(name);

/** Whether a GitHub release carries VM image assets. */
export const hasVmAssets = (r: GitHubRelease) => r.assets.some((a) => vmFormatOf(a.name) !== null);

/**
 * Turns a server release from GitHub into its VM image downloads, checking SHA256SUMS
 * against GitHub's own digest. Returns null when the release carries no VM image files.
 */
export function toServerVmRelease(r: GitHubRelease, sums: Map<string, string>, problems: string[]): ServerVmRelease | null {
	const hashOf = (a: GitHubRelease['assets'][number]) => {
		const fromSums = sums.get(a.name) ?? '';
		const digest = a.digest?.replace(/^sha256:/, '').toLowerCase() ?? '';
		if (fromSums && digest && fromSums !== digest) problems.push(`${r.tag_name}: ${a.name} has ${fromSums} in SHA256SUMS, but GitHub computed ${digest}`);
		return fromSums || digest;
	};
	const byFormat = new Map<VmFormat, ServerVmFile>();
	let packages: ServerVmAsset | null = null;
	for (const a of r.assets) {
		const format = vmFormatOf(a.name);
		if (format) {
			byFormat.set(format, { name: a.name, format, size: a.size, url: a.browser_download_url, sha256: hashOf(a) });
			continue;
		}
		if (isVmPackagesFile(a.name)) {
			packages = { name: a.name, size: a.size, url: a.browser_download_url, sha256: hashOf(a) };
		}
	}
	const files = VM_FORMATS.map((f) => byFormat.get(f)).filter((f): f is ServerVmFile => !!f);
	if (!files.length) return null;
	const sumsAsset = r.assets.find((a) => a.name === 'SHA256SUMS');
	const sumsSigAsset = r.assets.find((a) => a.name === 'SHA256SUMS.sig');
	return {
		tag: r.tag_name,
		version: r.tag_name.match(SERVER_TAG)?.[1] ?? r.tag_name.replace(/^v/, ''),
		prerelease: r.prerelease,
		published: r.published_at ?? '',
		page: r.html_url,
		sums: sumsAsset?.browser_download_url ?? '',
		sumsSig: sumsSigAsset?.browser_download_url ?? '',
		files,
		packages
	};
}
