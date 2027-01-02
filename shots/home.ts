// Retakes the console's pictures of the home page in content/home, in light and dark:
//
//   node shots/home.ts [name ...]
//
// They come from the public demo (https://demo.neode.sk, or ND_DEMO_URL), which has the
// sample company's data and needs no account. The demo says where it runs in a bar at the
// top and in its links; the script takes the bar away and puts the sample company's
// address, desk.fernhill-it.de, into the link, the same as in the app's pictures.
//
// - link: the quick support window with a new link, 3 by 4
// - session: a remote session with the file transfer open, a window of 1440 by 740
// - tickets: the ticket list, as tall in proportion as the app's form next to it
// - device: a computer's side panel, square
//
// All at a device scale of 2. src/home-shots.ts says where the page shows them.
//
// Playwright comes from PLAYWRIGHT_MODULE, or the playwright package next to the website;
// PLAYWRIGHT_CHROMIUM names a browser to use instead of Playwright's own.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sharp = require('sharp');
const BASE = (process.env.ND_DEMO_URL || 'https://demo.neode.sk').replace(/\/$/, '');
const OUT = path.join(root, 'content/home');
const ADDRESS = 'https://desk.fernhill-it.de';

interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface Pic {
	path: string;
	height: number;
	steps: (page: any) => Promise<void>;
	/** The part of the window in the picture; all of it without one */
	clip?: (page: any) => Promise<Box>;
	/** Height divided by width: the picture gets its own background below until it is that tall */
	ratio?: number;
}

/** What the server answers to a new quick support link, with the sample company's address */
async function answerLink(page: any) {
	await page.evaluate((address: string) => {
		const at = (ms: number) => new Date(Date.now() + ms).toISOString();
		const session = { id: '1', status: 'waiting', name: '', email: '', folder_id: null, created_by: 'admin', created_at: at(0), expires_at: at(3_600_000), redeemed_at: '', consent_at: '', ended_at: '', ended_by: '', device_id: '', hostname: '', platform: '', password_ready: false };
		const made = { session, code: '7JZKBW6H', display_code: '7JZK-BW6H', link: `${address}/s/7JZKBW6H`, deep_link: '', mailed: false, mail_error: '' };
		const answers: [RegExp, string, object][] = [
			[/\/api\/support\/sessions$/, 'POST', made],
			[/\/api\/support\/sessions\/1$/, 'GET', { session }],
			[/\/api\/onboard\/status$/, 'GET', { console: { base: address, https: true }, mail: true }]
		];
		const real = window.fetch;
		window.fetch = (input: any, init?: RequestInit) => {
			const url = String(input?.url ?? input).split('?')[0];
			const method = (init?.method ?? input?.method ?? 'GET').toUpperCase();
			const own = answers.find(([p, m]) => p.test(url) && m === method);
			return own ? Promise.resolve(new Response(JSON.stringify({ success: true, ...own[2] }), { headers: { 'content-type': 'application/json' } })) : real(input, init);
		};
	}, ADDRESS);
}

const PICS: Record<string, Pic> = {
	link: {
		path: '/devices',
		height: 900,
		steps: async (page) => {
			await answerLink(page);
			await page.getByRole('button', { name: 'Quick support' }).first().click();
			await page.getByText('Make a new link').click();
			await page.getByText('Waiting for the person').waitFor();
			await page.waitForTimeout(700);
		},
		// Inside its border: the page cuts the corners round
		clip: async (page) => {
			const b = await page.getByRole('dialog').last().boundingBox();
			return { x: b.x + 1, y: b.y + 1, width: b.width - 2, height: b.height - 2 };
		},
		ratio: 4 / 3
	},
	session: {
		path: '/remote/900100001',
		height: 740,
		steps: async (page) => {
			await page.getByText('Disconnect').first().waitFor({ timeout: 30_000 });
			await page.waitForTimeout(3000);
			await page.getByText('Files', { exact: true }).first().click();
			await page.waitForTimeout(3000);
		}
	},
	tickets: {
		path: '/tickets',
		height: 1060,
		steps: (page) => page.waitForTimeout(1500),
		clip: async (page) => {
			const title = await page.locator('main h1').first().boundingBox();
			return { x: title.x - 15, y: title.y - 15, width: 722, height: 953 };
		}
	},
	device: {
		path: '/devices?open=900100001',
		height: 560,
		steps: (page) => page.waitForTimeout(2500),
		clip: async (page) => {
			const b = await page.getByRole('dialog').last().boundingBox();
			return { x: b.x + 1, y: 0, width: 559, height: 559 };
		}
	}
};

const only = process.argv.slice(2);
const executablePath = process.env.PLAYWRIGHT_CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
fs.mkdirSync(OUT, { recursive: true });
try {
	const jobs = Object.entries(PICS)
		.filter(([name]) => !only.length || only.includes(name))
		.flatMap(([name, pic]) => ['light', 'dark'].map((theme) => ({ name, pic, theme })));
	await Promise.all(
		jobs.map(async ({ name, pic, theme }) => {
			const context = await browser.newContext({ viewport: { width: 1440, height: pic.height }, deviceScaleFactor: 2, colorScheme: theme, locale: 'en-GB', timezoneId: 'Europe/Berlin' });
			const page = await context.newPage();
			await page.goto(`${BASE}/login`);
			await page.getByRole('button', { name: 'Sign in', exact: true }).click();
			await page.waitForURL((u: URL) => !u.pathname.includes('login'));
			await page.goto(BASE + pic.path);
			await page.waitForSelector('main h1', { state: 'attached' });
			await page.waitForTimeout(1200);
			await page.evaluate(() => {
				document.querySelector('.demo-banner')?.remove();
				document.documentElement.style.setProperty('--viewing-banner-h', '0px');
			});
			await pic.steps(page);
			await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
			const shot = sharp(await page.screenshot(pic.clip ? { clip: await pic.clip(page) } : {}));
			const { width, height } = await shot.metadata();
			const more = pic.ratio ? Math.round(width * pic.ratio) - height : 0;
			if (more > 0) {
				const [r, g, b] = await shot.clone().extract({ left: 30, top: height - 8, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
				shot.extend({ bottom: more, background: { r, g, b } });
			}
			const file = path.join(OUT, `${name}-${theme}.png`);
			const made = await shot.removeAlpha().png({ compressionLevel: 9 }).toFile(file);
			console.log('wrote', path.relative(root, file), `${made.width}x${made.height}`);
			await context.close();
		})
	);
} finally {
	await browser.close();
}
