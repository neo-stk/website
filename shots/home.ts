// Retakes the console pictures of the home page in public/img from the shots
// console, in light and dark:
//
//   ND_ADMIN_PASSWORD_FILE=<file> node shots/home.ts [name ...]
//
// - hero-console: /devices in a window of 1280 by 730, cut to the page
//   beside the menu (rail and entry list), at 2x, scaled to 1600 px wide
// - devices: the device list beside the menu, 1200 by 680 CSS pixels at a
//   device scale of 2.5
// - detail: a device's side panel, at 2
// - overview: the values in Home's Manual & RustDesk setup, in the one-column
//   layout with the page margin, 640 by 496 CSS pixels beside the menu, at 2
//
// The devices and overview windows are as wide as the menu plus the page's
// width in the picture, so each picture keeps the size the home page lays it
// out at.
//
// Playwright comes from PLAYWRIGHT_MODULE, or the playwright package next to
// the website. sharp scales the hero.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sharp = require('sharp');
const config = JSON.parse(fs.readFileSync(path.join(root, 'shots.json'), 'utf8'));
const BASE = (process.env.ND_URL || config.base).replace(/\/$/, '');
const PASSWORD = process.env.ND_ADMIN_PASSWORD_FILE
	? fs.readFileSync(process.env.ND_ADMIN_PASSWORD_FILE, 'utf8').trim()
	: process.env.ND_ADMIN_PASSWORD || '';
if (!PASSWORD) {
	console.error('Set ND_ADMIN_PASSWORD_FILE (or ND_ADMIN_PASSWORD)');
	process.exit(2);
}
const OUT = path.join(root, 'public/img');

interface Pic {
	viewport: { width: number; height: number };
	scale: number;
	path: string;
	api?: [string, string][];
	steps: (page: any) => Promise<void>;
	/** The part of the page in the picture: a selector, or a box in CSS pixels */
	clip: string | ((page: any) => Promise<{ x: number; y: number; width: number; height: number }>);
	/** Scales the picture to this width afterwards */
	width?: number;
	/** The window gets as wide as the menu plus this many CSS pixels */
	beside?: number;
}

// Where the page beside the menu (the rail and the entry list) starts
async function menuEdge(page: any): Promise<number> {
	const main = await page.locator('main').first().boundingBox();
	return Math.round(main ? main.x : 0);
}

// The page beside the menu: from the menu's right edge to the window's
async function besideMenu(page: any, top: number) {
	const vp = page.viewportSize();
	const x = await menuEdge(page);
	return { x, y: top, width: vp.width - x, height: vp.height - top };
}

const PICS: Record<string, Pic> = {
	'hero-console': {
		viewport: { width: 1280, height: 730 },
		scale: 2,
		path: '/devices',
		steps: async (page) => {
			await page.locator('tbody tr').first().waitFor();
			// Sorted by ID, so the list starts at the same device every time
			await page.locator('thead >> role=button[name=/^ID/]').click();
			await page.waitForTimeout(1500);
		},
		clip: (page) => besideMenu(page, 0),
		width: 1600
	},
	devices: {
		viewport: { width: 1432, height: 760 },
		scale: 2.5,
		path: '/devices',
		steps: async (page) => {
			await page.locator('tbody tr').first().waitFor();
			// Sorted by ID, so the list starts at the same device every time
			await page.locator('thead >> role=button[name=/^ID/]').click();
			await page.waitForTimeout(1500);
		},
		clip: async (page) => {
			const box = await besideMenu(page, 0);
			const title = await page.locator('h1').first().boundingBox();
			const y = Math.round(title.y - 24);
			return { x: box.x, y, width: 1200, height: 680 };
		},
		beside: 1200
	},
	detail: {
		viewport: { width: 1280, height: 900 },
		scale: 2,
		path: '/devices',
		steps: async (page) => {
			await page.locator('tbody tr').first().waitFor();
			// Sorted by ID, so the list starts at the same device every time
			await page.locator('thead >> role=button[name=/^ID/]').click();
			await page.locator('tbody tr').first().click();
			await page.locator('role=dialog').first().waitFor();
			await page.waitForTimeout(1500);
		},
		clip: 'role=dialog'
	},
	overview: {
		viewport: { width: 912, height: 1400 },
		scale: 2,
		path: '/',
		api: [['POST', '/api/setup-guide/hide']],
		steps: async (page) => {
			await page.locator('section.client-setup summary').click();
			await page.locator('section.client-setup .manual-setup').waitFor();
			await page.waitForTimeout(3000);
		},
		clip: async (page) => {
			const b = await page.locator('section.client-setup .host-form').boundingBox();
			return { x: await menuEdge(page), y: b.y - 16, width: 640, height: 496 };
		},
		beside: 640
	}
};

const only = process.argv.slice(2);
const rules = Object.entries(config.resolve ?? {}).map(([from, to]) => `MAP ${from} ${to}`).join(', ');
const browser = await chromium.launch(rules ? { args: [`--host-resolver-rules=${rules}`] } : {});
try {
	for (const theme of ['light', 'dark']) {
		for (const [name, pic] of Object.entries(PICS)) {
			if (only.length && !only.includes(name)) continue;
			const context = await browser.newContext({ viewport: pic.viewport, deviceScaleFactor: pic.scale, colorScheme: theme, locale: 'en-US', timezoneId: 'Europe/Berlin', ignoreHTTPSErrors: !!rules });
			const page = await context.newPage();
			await page.goto(BASE + '/login');
			await page.locator('#username').fill(process.env.ND_ADMIN_USER || 'admin');
			await page.locator('input[type=password]').first().fill(PASSWORD);
			await page.locator('button[type=submit]').first().click();
			await page.waitForURL((u: URL) => !u.pathname.startsWith('/login'), { timeout: 15000 });
			if (pic.api) {
				// From the page, so the requests take the browser's host resolver rules
				await page.evaluate(async (calls: [string, string][]) => {
					const { csrf_token: csrfToken } = await (await fetch('/api/auth/login-page')).json();
					for (const [method, p] of calls) await fetch(p, { method, headers: { 'X-CSRF-Token': csrfToken, 'Content-Type': 'application/json' }, body: '{}' });
				}, pic.api);
			}
			await page.goto(BASE + pic.path);
			await page.waitForLoadState('load');
			await pic.steps(page);
			if (pic.beside) {
				const width = (await menuEdge(page)) + pic.beside;
				if (width !== pic.viewport.width) {
					await page.setViewportSize({ width, height: pic.viewport.height });
					await page.waitForTimeout(1000);
				}
			}
			await page.mouse.move(0, pic.viewport.height - 1);
			const box = typeof pic.clip === 'string' ? await page.locator(pic.clip).first().boundingBox() : await pic.clip(page);
			const file = path.join(OUT, `${name}-${theme}.png`);
			const buf = await page.screenshot({ clip: box });
			if (pic.width) await sharp(buf).resize({ width: pic.width }).png().toFile(file);
			else fs.writeFileSync(file, buf);
			const m = await sharp(file).metadata();
			console.log('wrote', path.relative(root, file), `${m.width}x${m.height}`);
			await context.close();
		}
	}
} finally {
	await browser.close();
}
