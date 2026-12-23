// Clicks through the docs' sidebar in a headless browser and checks that the list stays
// where it is from page to page: the clicked entry is at the height it was clicked at
// from the first frame on, and the list is never drawn in one place and moved to
// another. It does so again with a slow processor and with text fonts that come late,
// which is when the list used to jump.   node sidebar-test.ts
//
// Like search-test.ts it reads the built site in dist/ (DIST_DIR for another folder) for
// the address it was built for (SITE_URL and DOCS_URL, as for the build), and answers
// every request from those files, so nothing goes to the network. It needs Playwright
// with Chromium: PLAYWRIGHT_MODULE, or the playwright package installed next to this file.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import config from './site.config.ts';
import { makeUrls } from './src/urls.ts';

const root = path.dirname(fileURLToPath(import.meta.url));
const DIST = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.join(root, 'dist');
const SITE_URL = (process.env.SITE_URL || config.url).replace(/\/$/, '');
const DOCS_URL = process.env.DOCS_URL || (SITE_URL === config.url ? config.docsUrl : `${SITE_URL}/docs`);
const urls = makeUrls(SITE_URL, DOCS_URL);

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.gz': 'application/gzip', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };

/* eslint-disable @typescript-eslint/no-explicit-any */
type Page = any;
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright') as { chromium: { launch(): Promise<any> } };

/** What one frame showed: where the current entry is on the screen */
interface Frame {
	/** Drawn before the page had placed the list */
	early: boolean;
	top: number;
	bottom: number;
	/** The part of the list that is on the screen */
	from: number;
	to: number;
}

// Runs in every page before its own scripts: notes the sidebar on each frame the browser
// draws. An IntersectionObserver gives the places the frame was drawn with; reading them
// in a script could see a change that the page still corrects before it draws.
const WATCH = `(() => {
	window.__frames = [];
	const tick = () => {
		const side = document.getElementById('sidebar');
		const here = side && side.querySelector('a[aria-current="page"]');
		const early = !window.NeoDeskSidebar;
		if (here) {
			const frame = new IntersectionObserver((seen) => {
				frame.disconnect();
				const place = (el) => seen.find((e) => e.target === el).boundingClientRect;
				const box = place(side), at = place(here);
				if (box.height) window.__frames.push({ early, top: Math.round(at.top), bottom: Math.round(at.bottom), from: Math.round(Math.max(box.top, 0)), to: Math.round(Math.min(box.bottom, innerHeight)) });
			});
			frame.observe(side);
			frame.observe(here);
		}
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
})();`;

const browser = await chromium.launch();
/** slow: how many times slower the processor is; fonts: how many ms late the fonts come */
async function open(address: string, { width = 1400, slow = 1, fonts = 0 } = {}): Promise<{ context: any; page: Page }> {
	const context = await browser.newContext({ viewport: { width, height: 800 } });
	const page = await context.newPage();
	if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
	await page.addInitScript(WATCH);
	await page.route('**/*', async (route: any) => {
		const file = urls.fileOfUrl(route.request().url());
		const full = file && path.join(DIST, file);
		if (fonts && full?.endsWith('.woff2')) await new Promise((r) => setTimeout(r, fonts));
		if (full && fs.existsSync(full) && fs.statSync(full).isFile()) await route.fulfill({ path: full, contentType: TYPES[path.extname(full)] ?? 'application/octet-stream' });
		else if (file) await route.fulfill({ status: 404, body: 'not found' });
		else await route.abort();
	});
	await page.goto(urls.url(address));
	await settle(page);
	return { context, page };
}
/** Waits until nothing moves the list any more: the page and its fonts are there and drawn */
async function settle(page: Page): Promise<void> {
	await page.waitForLoadState('load');
	await page.evaluate(async () => {
		await document.fonts.ready;
		for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
	});
}

let failed = 0;
const report = (ok: boolean, what: string, detail = '') => {
	if (!ok) failed++;
	console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok || !detail ? '' : `\n     ${detail}`}`);
};

const entry = (address: string) => `#sidebar a[href="${urls.url(address)}"]`;
/** The frames of the page that is open, each place the current entry was drawn in once */
async function frames(page: Page): Promise<Frame[]> {
	await settle(page);
	const all: Frame[] = await page.evaluate(() => (window as any).__frames);
	return all.filter((f, i) => i === 0 || JSON.stringify(f) !== JSON.stringify(all[i - 1]));
}
/** Scrolls the list so the entry is in view, clicks it and says where on the screen it was */
async function click(page: Page, address: string, block = 'center'): Promise<number> {
	await settle(page);
	const link = page.locator(entry(address));
	await link.evaluate((a: HTMLElement, where: string) => a.scrollIntoView({ block: where as ScrollLogicalPosition, behavior: 'instant' }), block);
	const y = Math.round(await link.evaluate((a: HTMLElement) => a.getBoundingClientRect().top));
	await Promise.all([page.waitForNavigation(), link.click()]);
	return y;
}
const inView = (f: Frame) => f.top >= f.from && f.bottom <= f.to;
const show = (seen: Frame[]) => seen.map((f) => `${f.early ? 'drawn before the list was placed: ' : ''}entry at ${f.top}`).join(' -> ');

// A click on an entry: the next page shows the entry where it was clicked, from the first frame
for (const [how, conditions] of [['', {}], [' on a slow machine', { slow: 12 }], [' when the fonts come late', { fonts: 150 }]] as const) {
	const { context, page } = await open('/docs/', conditions);
	for (const address of ['/docs/getting-started/docker/', '/docs/console/help-requests/', '/docs/people/two-factor/', '/docs/development/architecture/', '/docs/people/your-account/']) {
		const y = await click(page, address);
		const seen = await frames(page);
		report(seen.length === 1 && !seen[0].early && seen[0].top === y, `${address}: the clicked entry stays at its height${how}`, `clicked at ${y}; ${show(seen)}`);
	}

	// The command reference shows its pages only while one of them is open, so the list
	// gets shorter above an entry further down
	await page.goto(urls.url('/docs/command-line/reference/devices/'));
	const y = await click(page, '/docs/operations/backup/');
	const seen = await frames(page);
	report(seen.length === 1 && !seen[0].early && seen[0].top === y, `an entry under a group that closes stays at its height${how}`, `clicked at ${y}; ${show(seen)}`);

	// A link in the article: the list keeps its position when the page's entry is in view
	const inList = () => page.locator(entry('/docs/operations/backup/')).evaluate((a: HTMLElement) => Math.round(a.getBoundingClientRect().top - document.getElementById('sidebar')!.getBoundingClientRect().top));
	const before = await inList();
	await Promise.all([page.waitForNavigation(), page.click('.pager a[rel="next"], .pager a:last-child')]);
	const next = await frames(page);
	const after = await inList();
	report(next.length === 1 && !next[0].early && after === before && inView(next[0]), `a link in the article leaves the list where it is${how}`, `the entry before was at ${before} in the list, then at ${after}; ${show(next)}`);
	await context.close();
}

// With the page scrolled down the header is out of view; on the next page it is back and
// takes the top of the list's place, so an entry clicked there moves just into view
{
	const { context, page } = await open('/docs/operations/configuration/');
	await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
	const y = await click(page, '/docs/people/two-factor/', 'start');
	const seen = await frames(page);
	report(seen.length === 1 && inView(seen[0]) && seen[0].top - y < 120, 'an entry clicked where the header comes back moves just into view', `clicked at ${y}; ${show(seen)}`);
	await context.close();
}

// A page opened from outside: its entry is in view at once
{
	const { context, page } = await open('/docs/development/architecture/');
	const seen = await frames(page);
	report(seen.length === 1 && inView(seen[0]) && !seen[0].early, 'a page opened from outside shows its entry at once', show(seen));
	await context.close();
}

// On a phone the list is a panel: it opens on the next page where the entry was tapped
{
	const { context, page } = await open('/docs/', { width: 390 });
	await page.click('.menu-button');
	const y = await click(page, '/docs/people/two-factor/');
	await settle(page);
	await page.click('.menu-button');
	const seen = await frames(page);
	report(seen.length === 1 && inView(seen[0]) && Math.abs(seen[0].top - y) < 4, 'the panel on a phone opens where the entry was tapped', `tapped at ${y}; ${show(seen)}`);
	await context.close();
}

await browser.close();
if (failed) {
	console.error(`${failed} check${failed === 1 ? '' : 's'} failed`);
	process.exit(1);
}
console.log('The sidebar stays in place.');
