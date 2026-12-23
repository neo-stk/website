// The sponsors in the bar under the home page's hero, in the order shown. A new sponsor
// is one entry here and its two logo files in public/img/sponsors/. After the logos the
// bar has a box that leads to SPONSOR_URL.
//
// The logo files are the sponsor's own artwork, unchanged. The page shows each at
// HEIGHT px high, so a logo's file may be any size.

export interface Sponsor {
	/** The link's name for screen readers */
	name: string;
	href: string;
	/** The logo for the light theme and for the dark one, as paths under public/ */
	logoLight: string;
	logoDark: string;
	/** The logo's width divided by its height, from its viewBox */
	ratio: number;
}

export const SPONSORS: Sponsor[] = [
	{
		name: 'Bulwark',
		href: 'https://bulwarkmail.org',
		logoLight: '/img/sponsors/bulwark-on-light.svg',
		logoDark: '/img/sponsors/bulwark-on-dark.svg',
		ratio: 550 / 100
	}
];

/** Where the "Become a sponsor" box after the logos leads */
export const SPONSOR_URL = 'https://github.com/sponsors/neo-stk';

/** How high the bar shows a logo, in px. src/home.html has the same number in .sponsors-list img. */
const HEIGHT = 32;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** The bar's markup: the label, one list item per sponsor, then the "Become a sponsor" box. */
export function sponsorsMarkup(label: string, become: string): string {
	const items = SPONSORS.map(
		(s) =>
			`        <li><a href="${esc(s.href)}" rel="noopener sponsored"><picture><source media="(prefers-color-scheme: light)" srcset="${esc(s.logoLight)}"><img src="${esc(s.logoDark)}" width="${Math.round(HEIGHT * s.ratio)}" height="${HEIGHT}" alt="${esc(s.name)}" decoding="async"></picture></a></li>`
	);
	items.push(`        <li><a class="sponsors-become" href="${esc(SPONSOR_URL)}" rel="noopener">${become}</a></li>`);
	return `    <section class="sponsors" aria-labelledby="sponsors-label">
      <p class="sponsors-label" id="sponsors-label">${label}</p>
      <ul class="sponsors-list">
${items.join('\n')}
      </ul>
    </section>
`;
}
