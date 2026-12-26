// Types sample queries into the docs search in a headless browser and checks that the
// expected page comes first, in each language; then checks that a right-click on the
// header's logo opens the brand page and a left click goes home.   node search-test.ts
//
// It reads the built site in dist/ (DIST_DIR for another folder) for the address it was
// built for (SITE_URL and DOCS_URL, as for the build), and answers every request from
// those files, so nothing goes to the network. With LIVE=1 it uses the site at that
// address instead, such as https://docs.neode.sk after a deploy. It needs Playwright with Chromium, like
// shots.ts: PLAYWRIGHT_MODULE, or the playwright package installed next to this file.
import { finish, launch, report, serveDist, urls } from './test/browser.ts';
import type { Route } from './test/browser.ts';

// What a reader types, and the page (with its heading) that must come first
const CASES: Record<string, [string, string][]> = {
	'/docs/': [
		['install docker', '/docs/getting-started/docker/'],
		['devices list', '/docs/command-line/reference/devices/#neodesk-devices-list'],
		['RELAY_SERVERS', '/docs/operations/configuration/#addresses-and-ports'],
		['two-factor', '/docs/people/two-factor/'],
		['rustdesk web console', '/docs/use-cases/rustdesk-web-console/'],
		['--include-deleted', '/docs/command-line/reference/devices/#neodesk-devices-list'],
		// Whole words: not "support" or "reports"
		['port', '/docs/operations/ports/'],
		// Filler words, a typo, another form of the word, a synonym
		['how do I reset my password', '/docs/command-line/reference/users/#neodesk-users-reset-password'],
		['pasword rules', '/docs/people/users-and-roles/#password-rules'],
		['updates', '/docs/operations/updating/'],
		['sso', '/docs/people/oidc/'],
		// The guides before the command reference, unless the reader types a command
		['backups', '/docs/operations/backup/'],
		['users', '/docs/people/users-and-roles/'],
		['neodesk users', '/docs/command-line/reference/users/'],
		['relay', '/docs/operations/sites-and-relay-nodes/'],
		// The apps by their names
		['companion', '/docs/console/companion/'],
		['silent install', '/docs/console/companion/#install-it-silently'],
		['neodesk viewer', '/docs/console/remote-in-browser/'],
		// The services by their names, and webhooks before the command reference
		['slack', '/docs/console/settings/notification-channels/#slack'],
		['ntfy', '/docs/console/settings/notification-channels/#ntfy'],
		['webhooks', '/docs/console/settings/webhooks/']
	],
	'/de/docs/': [
		['Docker installieren', '/de/docs/getting-started/docker/'],
		['devices list', '/de/docs/command-line/reference/devices/#neodesk-devices-list'],
		['Zwei-Faktor', '/de/docs/people/two-factor/'],
		['Ports', '/de/docs/operations/ports/'],
		['Passwort zurücksetzen', '/de/docs/command-line/reference/users/#neodesk-users-reset-password'],
		['Gruppen', '/de/docs/console/devices/#groups'],
		['aktualisieren', '/de/docs/operations/updating/'],
		['Companion', '/de/docs/console/companion/'],
		['Viewer', '/de/docs/console/remote-in-browser/'],
		['Benachrichtigungskanäle', '/de/docs/console/settings/notification-channels/'],
		['Signatur prüfen', '/de/docs/console/settings/webhooks/#check-the-signature']
	]
};

interface Page {
	route(url: string, handler: (route: Route) => Promise<void>): Promise<void>;
	goto(url: string): Promise<unknown>;
	keyboard: { press(key: string): Promise<void>; type(text: string): Promise<void> };
	fill(selector: string, text: string): Promise<void>;
	waitForFunction(fn: () => boolean, arg: undefined, options: { timeout: number }): Promise<unknown>;
	evaluate<T>(fn: () => T): Promise<T>;
	click(selector: string, options?: { button?: 'right' | 'left' }): Promise<void>;
	focus(selector: string): Promise<void>;
	waitForURL(url: string, options: { timeout: number }): Promise<void>;
	url(): string;
}
interface Browser {
	newPage(): Promise<Page>;
	close(): Promise<void>;
}

const browser = await launch<Browser>();
for (const [start, cases] of Object.entries(CASES)) {
	const page = await browser.newPage();
	// LIVE=1 searches the site where it is served instead of the files in dist/
	if (!process.env.LIVE) await serveDist(page);
	await page.goto(urls.url(start));
	for (const [query, want] of cases) {
		await page.keyboard.press('Control+K');
		await page.fill('#search-input', query);
		try {
			await page.waitForFunction(() => !!document.querySelector('#search-results [role="option"]'), undefined, { timeout: 8000 });
		} catch {
			/* nothing found: reported below */
		}
		const top = await page.evaluate(() => Array.from(document.querySelectorAll('#search-results [role="option"]')).slice(0, 3).map((o) => new URL(o.getAttribute('data-href')!, location.href).href));
		report(top[0] === urls.url(want), `${start.startsWith('/de') ? 'de' : 'en'} "${query}" -> ${top[0] ?? 'nothing'}`, `want ${urls.url(want)}\nthen ${top.slice(1).join(', ')}`);
		await page.fill('#search-input', '');
		await page.keyboard.press('Escape');
	}
	// The logo: a right-click opens the brand page in the page's language; a left click goes home
	const brand = urls.url(start.startsWith('/de') ? '/de/brand/' : '/brand/');
	const home = urls.url(start.startsWith('/de') ? '/de/' : '/');
	const ways: [string, () => Promise<void>, string][] = [
		['right-click', () => page.click('header .logo', { button: 'right' }), brand],
		['left click', () => page.click('header .logo'), home]
	];
	for (const [way, act, want] of ways) {
		await page.goto(urls.url(start));
		await act();
		try {
			await page.waitForURL(want, { timeout: 5000 });
		} catch {
			/* reported below */
		}
		report(page.url() === want, `${start.startsWith('/de') ? 'de' : 'en'} logo ${way} -> ${page.url()}`, `want ${want}`);
	}
}
await finish(browser);
