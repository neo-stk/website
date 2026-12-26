// What the browser tests (a11y-test.ts, download-test.ts, search-test.ts and
// sidebar-test.ts) share: Playwright, the built site as the answer to every request, and
// the report of each check.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import config from '../site.config.ts';
import { makeUrls } from '../src/urls.ts';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.join(root, 'dist');
const SITE_URL = (process.env.SITE_URL || config.url).replace(/\/$/, '');
const DOCS_URL = process.env.DOCS_URL || (SITE_URL === config.url ? config.docsUrl : `${SITE_URL}/docs`);
export const urls = makeUrls(SITE_URL, DOCS_URL);

export const require = createRequire(path.join(root, 'package.json'));
/** Chromium. Playwright is not a dependency of the site, so each test names the parts of it that it uses */
export const launch = <Browser>() => (require(process.env.PLAYWRIGHT_MODULE || 'playwright') as { chromium: { launch(): Promise<Browser> } }).chromium.launch();

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.gz': 'application/gzip', '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };

export interface Route {
	request(): { url(): string };
	fulfill(o: { status?: number; path?: string; body?: string; contentType?: string }): Promise<void>;
	abort(): Promise<void>;
}

/** Answers every request of the page from dist/, so nothing goes to the network; fontDelay is how many ms late the fonts come */
export const serveDist = (page: { route(url: string, handler: (route: Route) => Promise<void>): Promise<void> }, fontDelay = 0) =>
	page.route('**/*', async (route) => {
		const file = urls.fileOfUrl(route.request().url());
		const full = file && path.join(DIST, file);
		if (fontDelay && full?.endsWith('.woff2')) await new Promise((r) => setTimeout(r, fontDelay));
		if (full && fs.existsSync(full) && fs.statSync(full).isFile()) await route.fulfill({ path: full, contentType: TYPES[path.extname(full)] ?? 'application/octet-stream' });
		else if (file) await route.fulfill({ status: 404, body: 'not found' });
		else await route.abort();
	});

let failed = 0;
export const report = (ok: boolean, what: string, detail = '') => {
	if (!ok) failed++;
	console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `\n     ${detail.replace(/\n/g, '\n     ')}`}`);
};

/** Closes the browser, and ends the test with an error when a check failed */
export async function finish(browser: { close(): Promise<void> }) {
	await browser.close();
	if (failed) {
		console.error(`${failed} check${failed === 1 ? '' : 's'} failed`);
		process.exit(1);
	}
}
