// The pricing page: every plan costs zero and differs only in its decimal places, every
// plan has every row of the comparison, and each language has the same parts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRICING, PLANS, DEVICE_STOPS, priceOf, planFor, pricingMain } from '../src/pricing.ts';
import { siteFooter } from '../src/chrome.ts';
import { LOCALES, STRINGS, type Strings } from '../src/i18n.ts';
import { parse, findAll, find, textOf, byTag } from '../src/html.ts';
import config from '../site.config.ts';

const links = { install: '/docs/getting-started/', download: '/download/', license: '/docs/project/license/', support: '/support/#paid-support', sponsor: 'https://github.com/sponsors/neo-stk' };
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

test('the plans cost 0, 0.00 and 0.0000 euros, with a comma in German', () => {
	assert.deepEqual(PLANS.map((p) => priceOf(p.id, 'en')), ['0 €', '0.00 €', '0.0000 €']);
	assert.deepEqual(PLANS.map((p) => priceOf(p.id, 'de')), ['0 €', '0,00 €', '0,0000 €']);
});

test('the calculator picks the plan by the number of devices', () => {
	assert.equal(planFor(1), 'hobby');
	assert.equal(planFor(25), 'hobby');
	assert.equal(planFor(26), 'business');
	assert.equal(planFor(1000), 'business');
	assert.equal(planFor(1001), 'enterprise');
	// The slider reaches every plan, and its stops rise
	assert.deepEqual([...new Set(DEVICE_STOPS.map(planFor))], ['hobby', 'business', 'enterprise']);
	assert.deepEqual(DEVICE_STOPS, [...DEVICE_STOPS].sort((a, b) => a - b));
});

test('every language has the same plans, rows and questions', () => {
	for (const locale of LOCALES) {
		const d = PRICING[locale.code];
		assert.ok(d, `no pricing text for ${locale.label}`);
		assert.deepEqual(Object.keys(d).sort(), Object.keys(PRICING.en).sort(), locale.code);
		assert.deepEqual(Object.keys(d.plans), PLANS.map((p) => p.id), locale.code);
		for (const p of PLANS) assert.equal(d.plans[p.id].has.length, PRICING.en.plans[p.id].has.length, `${locale.code} ${p.id}`);
		assert.deepEqual(d.rows.map((r) => r.value), PRICING.en.rows.map((r) => r.value), locale.code);
		assert.equal(d.questions.length, PRICING.en.questions.length, locale.code);
		assert.ok(d.pageTitle.length <= 60, `${locale.code}: the title has ${d.pageTitle.length} characters`);
		assert.ok(d.description.length <= 155, `${locale.code}: the description has ${d.description.length} characters`);
	}
});

for (const locale of LOCALES) {
	const d = PRICING[locale.code];
	const doc = parse(pricingMain(locale.code, links));

	test(`${locale.code}: each plan shows its own price once, with both billing periods`, () => {
		const plans = findAll(doc, (el) => el.tag === 'section' && (el.attrs.class ?? '').split(' ').includes('pr-plan'));
		assert.equal(plans.length, 3);
		plans.forEach((plan, i) => {
			const price = find(plan, (el) => (el.attrs.class ?? '').split(' ').includes('pr-price'))!;
			assert.equal(squash(textOf(price)), squash(`${priceOf(PLANS[i].id, locale.code)} ${d.perMonth}${d.perYear}`));
			assert.equal(squash(textOf(find(plan, byTag('h2'))!)), d.plans[PLANS[i].id].name);
			assert.equal(find(plan, byTag('a'))!.attrs.href, links.install);
		});
	});

	test(`${locale.code}: every plan has every row of the comparison`, () => {
		const table = find(doc, byTag('table'))!;
		const rows = findAll(find(table, byTag('tbody'))!, byTag('tr'));
		assert.equal(rows.length, d.rows.length + 2);
		for (const [i, row] of rows.entries()) {
			const cells = findAll(row, byTag('td')).map((c) => squash(textOf(c)));
			assert.equal(cells.length, PLANS.length);
			if (i < d.rows.length) {
				// The same value in every column: the check, or "No limit"
				assert.deepEqual(cells, PLANS.map(() => (d.rows[i].value ? d.noLimit : d.included)), d.rows[i].text);
			}
		}
		// The plans differ only in the last two rows: the decimal places and the zero written with them
		const last = (n: number) => findAll(rows[rows.length - n], byTag('td')).map((c) => squash(textOf(c)));
		assert.deepEqual(last(2), ['0', '2', '4']);
		assert.deepEqual(last(1), locale.code === 'de' ? ['0', '0,00', '0,0000'] : ['0', '0.00', '0.0000']);
		assert.equal(findAll(find(table, byTag('thead'))!, byTag('th')).length, PLANS.length + 1);
	});

	test(`${locale.code}: one h1, and no heading skips a level`, () => {
		const levels = findAll(doc, (el) => /^h[1-6]$/.test(el.tag)).map((h) => Number(h.tag[1]));
		assert.equal(levels.filter((n) => n === 1).length, 1);
		levels.reduce((before, n) => (assert.ok(n <= before + 1, `an h${n} after an h${before}`), n), 0);
	});

	test(`${locale.code}: the calculator is hidden until its script runs, and no placeholder is left`, () => {
		const calc = find(doc, (el) => el.attrs.id === 'pr-calc')!;
		assert.ok('hidden' in calc.attrs);
		assert.equal(JSON.parse(calc.attrs['data-plans']).length, PLANS.length);
		assert.equal(find(doc, (el) => el.attrs.id === 'pr-devices')!.attrs.max, String(DEVICE_STOPS.length - 1));
		const text = textOf(doc);
		assert.doesNotMatch(text.replace(/<script>[\s\S]*?<\/script>/g, ''), /\{(license|sponsor|support|price)\}/);
	});

	test(`${locale.code}: the footer links to the pricing page`, () => {
		const t = { ...STRINGS.en, ...STRINGS[locale.code] } as Strings;
		const footer = parse(
			siteFooter({
				config,
				t,
				locale,
				home: '/',
				docs: '/docs/',
				brand: '/brand/',
				download: '/download/',
				pricing: `${locale.prefix}/pricing/`,
				pages: Object.fromEntries(['support', 'security', 'releases', 'abuse', 'imprint', 'privacy'].map((slug) => [slug, { href: `/${slug}/`, title: slug }])) as never,
				languages: []
			})
		);
		const link = find(footer, (el) => el.tag === 'a' && el.attrs.href === `${locale.prefix}/pricing/`);
		assert.ok(link, 'no link to the pricing page');
		assert.equal(squash(textOf(link)), t.pricing);
	});
}
