// The admin's session at the shots console, for the scripts that take the pictures and
// fill the console: the password, the sign-in form and API requests from a page.
import fs from 'node:fs';

export const USER = process.env.ND_ADMIN_USER || 'admin';
export const PASSWORD = process.env.ND_ADMIN_PASSWORD_FILE
	? fs.readFileSync(process.env.ND_ADMIN_PASSWORD_FILE, 'utf8').trim()
	: process.env.ND_ADMIN_PASSWORD || '';
if (!PASSWORD) {
	console.error('Set ND_ADMIN_PASSWORD_FILE (or ND_ADMIN_PASSWORD) to the console password of ' + USER);
	process.exit(2);
}

/** Signs a page in through the console's form */
export async function signIn(page: any, base: string) {
	await page.goto(base + '/login');
	await page.locator('#username').fill(USER);
	await page.locator('input[type=password]').first().fill(PASSWORD);
	await page.locator('button[type=submit]').first().click();
	await page.waitForURL((url: URL) => !url.pathname.startsWith('/login'), { timeout: 15000 });
}

/** Sends API requests from a page of the console, so they take the browser's session, its CSRF token and its host resolver rules */
export async function callApi(page: any, calls: [string, string, unknown?][]) {
	const failed = await page.evaluate(async (calls: [string, string, unknown?][]) => {
		const { csrf_token: csrfToken } = await (await fetch('/api/auth/login-page')).json();
		for (const [method, p, body] of calls) {
			const res = await fetch(p, {
				method,
				headers: { 'X-CSRF-Token': csrfToken, 'Content-Type': 'application/json' },
				body: method === 'GET' ? undefined : JSON.stringify(body ?? {})
			});
			if (!res.ok) return `${method} ${p}: ${res.status} ${(await res.text()).slice(0, 200)}`;
		}
		return '';
	}, calls);
	if (failed) throw new Error(failed);
}
