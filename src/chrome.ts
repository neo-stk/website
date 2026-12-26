// The header and the footer of every page: the home page, the docs and every other page
// use these two, so they have the same height, the logo at the same spot and the same
// entries in the same order. Their styles are in src/chrome.css, which the build puts in
// front of site.css and into the home page's own styles.
import type { Strings, Locale } from './i18n.ts';
import type { SiteConfig } from './types.ts';
import type { SitePageSlug } from './pages.ts';
import { formatNumber } from './format.ts';
import { esc } from './html.ts';

export interface ChromeOptions {
	config: SiteConfig;
	t: Strings;
	locale: Locale;
	/** The home page in the page's language */
	home: string;
	/** The docs index in the page's language */
	docs: string;
	/** The brand page in the page's language; a right-click on the logo opens it */
	brand: string;
	/** The download page in the page's language */
	download: string;
	/** The pricing page in the page's language */
	pricing: string;
	/** The site's small pages (src/pages.ts) in the page's language: address and name */
	pages: Record<SitePageSlug, { href: string; title: string }>;
	/** The same page in the other languages, for the language entry */
	languages: { locale: Locale; href: string }[];
	/** The page's address without the language prefix, such as /docs/console/: the header marks the entry it is under */
	path?: string;
	/** Controls a kind of page adds between the logo and the entries, such as the docs' search */
	tools?: string;
}

/**
 * A right-click on the logo opens the brand page instead of the browser's menu. A left
 * click still goes home, and nothing else on the page changes. The keyboard's menu key
 * and Shift+F10 keep the browser's menu, so keyboard users can still copy the link or
 * open it in a new tab.
 */
const LOGO_SCRIPT =
	"(function(){var a=document.querySelector('header.top .logo');if(!a)return;a.addEventListener('contextmenu',function(e){if(e.button!==2)return;e.preventDefault();location.href=a.getAttribute('data-brand');});})();";

/** The GitHub and Discord marks (Simple Icons, CC0), the star and the language glyph (Material Symbols) */
const glyph = (d: string, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${d}"></path></svg>`;
const GITHUB_ICON = glyph(
	'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
	18
);
const DISCORD_ICON = glyph(
	'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
	20
);
const STAR_ICON = glyph('M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z', 15);
const LANGUAGE_ICON = glyph(
	'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.08 16zm2.95-8H5.08a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z',
	18
);

/**
 * The star count as the GitHub button shows it: the number itself below a thousand, then
 * one decimal of thousands (1.2k, in German 1,2k) and whole thousands from ten thousand.
 * It cuts instead of rounding, so 1,999 stars are 1.9k and never 2k.
 */
export function starCount(stars: number, code: string) {
	if (stars < 1000) return String(stars);
	if (stars >= 10000) return `${Math.floor(stars / 1000)}k`;
	return `${formatNumber(Math.floor(stars / 100) / 10, code, { maximumFractionDigits: 1 })}k`;
}

type Entry = 'compare' | 'useCases' | 'docs' | 'download' | 'support';
/** The header's entries a page can be under, the most specific first */
const SECTIONS: [string, Entry][] = [
	['/docs/compare/', 'compare'],
	['/docs/use-cases/', 'useCases'],
	['/docs/', 'docs'],
	['/download/', 'download'],
	['/support/', 'support']
];
/** Which entry of the header the page at this address (without the language prefix) is under, if any */
export const currentEntry = (pagePath: string | undefined): Entry | undefined => SECTIONS.find(([prefix]) => pagePath?.startsWith(prefix))?.[1];

/**
 * The entries of the header, in their order: Docs, Download, Compare, Use cases, Support,
 * then Discord, the GitHub button with the repository's stars, and the other languages.
 * The entry the page is under says so with aria-current.
 */
function entries(o: ChromeOptions) {
	const current = currentEntry(o.path);
	const link = (key: Entry, href: string, text: string) => `<a href="${esc(href)}"${key === current ? ' aria-current="page"' : ''}>${esc(text)}</a>`;
	// The build's count; src/chrome.js puts in the current one, and shows the button's
	// count when the build had none, from the words and Formats locale on data-*
	const stars = o.config.stars;
	const starred =
		`<span class="top-stars"${stars === undefined ? ' hidden' : ''} data-star="${esc(o.t.star)}" data-stars="${esc(o.t.stars)}" data-format="${esc(o.locale.formats)}">` +
		`${STAR_ICON}<span class="top-stars-count">${stars === undefined ? '' : starCount(stars, o.locale.code)}</span>` +
		`<span class="vh">${stars === undefined ? '' : ` ${esc(stars === 1 ? o.t.star : o.t.stars)}`}</span></span>`;
	return [
		link('docs', o.docs, o.t.docs),
		link('download', o.download, o.t.download),
		link('compare', `${o.docs}compare/`, o.t.compare),
		link('useCases', `${o.docs}use-cases/`, o.t.useCases),
		link('support', o.pages.support.href, o.pages.support.title),
		`<a class="top-discord" href="${esc(o.config.discord)}" rel="noopener" title="Discord">${DISCORD_ICON}<span>Discord</span></a>`,
		`<a class="top-github" href="${esc(o.config.repo)}" rel="noopener"><span class="top-github-name">${GITHUB_ICON}GitHub</span>${starred}</a>`,
		...o.languages.map((l) => `<a class="top-lang" href="${esc(l.href)}" hreflang="${l.locale.code}" lang="${l.locale.code}">${LANGUAGE_ICON}${esc(l.locale.label)}</a>`)
	].join('');
}

/**
 * The header. Wide screens show the entries in a row; narrow screens put them in a menu,
 * a <details> element, so it opens without scripts.
 */
export function siteHeader(o: ChromeOptions) {
	const links = entries(o);
	return `<header class="top">
  <a class="logo" href="${esc(o.home)}" data-brand="${esc(o.brand)}" aria-label="${esc(o.t.homeLabel.replace('{name}', o.config.name))}">
    <img class="only-dark" src="/img/logo-on-dark.svg" alt="${esc(o.config.name)}" width="118" height="28">
    <img class="only-light" src="/img/logo-on-light.svg" alt="${esc(o.config.name)}" width="118" height="28">
  </a>
  <div class="top-tools">${o.tools ?? ''}</div>
  <nav class="top-nav" aria-label="${esc(o.t.site)}">${links}</nav>
  <details class="top-menu">
    <summary>${esc(o.t.menu)}</summary>
    <nav class="top-menu-panel" aria-label="${esc(o.t.site)}">${links}</nav>
  </details>
</header>
<script>${LOGO_SCRIPT}</script>`;
}

/** The flag of the European Union, 3:2, with its twelve stars */
const EU_FLAG =
	'<svg class="eu-flag" width="21" height="14" viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect class="eu-field" width="30" height="20"></rect><path class="eu-stars" d="M15.000,2.083L15.281,2.947L16.189,2.947L15.454,3.481L15.735,4.345L15.000,3.811L14.265,4.345L14.546,3.481L13.811,2.947L14.719,2.947ZM18.333,2.976L18.614,3.840L19.522,3.840L18.787,4.374L19.068,5.238L18.333,4.704L17.599,5.238L17.879,4.374L17.145,3.840L18.053,3.840ZM20.774,5.417L21.054,6.280L21.962,6.280L21.228,6.814L21.508,7.678L20.774,7.144L20.039,7.678L20.319,6.814L19.585,6.280L20.493,6.280ZM21.667,8.750L21.947,9.614L22.855,9.614L22.121,10.148L22.401,11.011L21.667,10.477L20.932,11.011L21.213,10.148L20.478,9.614L21.386,9.614ZM20.774,12.083L21.054,12.947L21.962,12.947L21.228,13.481L21.508,14.345L20.774,13.811L20.039,14.345L20.319,13.481L19.585,12.947L20.493,12.947ZM18.333,14.524L18.614,15.387L19.522,15.387L18.787,15.921L19.068,16.785L18.333,16.251L17.599,16.785L17.879,15.921L17.145,15.387L18.053,15.387ZM15.000,15.417L15.281,16.280L16.189,16.280L15.454,16.814L15.735,17.678L15.000,17.144L14.265,17.678L14.546,16.814L13.811,16.280L14.719,16.280ZM11.667,14.524L11.947,15.387L12.855,15.387L12.121,15.921L12.401,16.785L11.667,16.251L10.932,16.785L11.213,15.921L10.478,15.387L11.386,15.387ZM9.226,12.083L9.507,12.947L10.415,12.947L9.681,13.481L9.961,14.345L9.226,13.811L8.492,14.345L8.772,13.481L8.038,12.947L8.946,12.947ZM8.333,8.750L8.614,9.614L9.522,9.614L8.787,10.148L9.068,11.011L8.333,10.478L7.599,11.011L7.879,10.148L7.145,9.614L8.053,9.614ZM9.226,5.417L9.507,6.280L10.415,6.280L9.681,6.814L9.961,7.678L9.226,7.144L8.492,7.678L8.772,6.814L8.038,6.280L8.946,6.280ZM11.667,2.976L11.947,3.840L12.855,3.840L12.121,4.374L12.401,5.238L11.667,4.704L10.932,5.238L11.213,4.374L10.478,3.840L11.386,3.840Z"></path></svg>';

/**
 * The footer: what NeoDesk is with "Made in the EU" under it, the links in four groups
 * (the product, help, the project, the legal pages), and the wordmark.
 */
export function siteFooter(o: ChromeOptions) {
	const { config, t } = o;
	const group = (label: string, links: [string, string, boolean?][]) =>
		`      <div class="foot-group">
        <p class="foot-label">${esc(label)}</p>
        <ul>
${links.map(([href, text, outside]) => `          <li><a href="${esc(href)}"${outside ? ' rel="noopener"' : ''}>${esc(text)}</a></li>`).join('\n')}
        </ul>
      </div>`;
	return `<footer class="foot">
  <div class="foot-top">
    <div class="foot-about">
      <p>${t.footer}</p>
      <p class="eu-made">${EU_FLAG}${esc(t.madeInEu)}</p>
    </div>
    <nav class="foot-nav" aria-label="${esc(t.more)}">
${group(t.footProduct, [
	[o.docs, t.docs],
	[o.download, t.download],
	[o.pricing, t.pricing],
	[o.pages.releases.href, o.pages.releases.title],
	[`${o.docs}compare/`, t.compare],
	[`${o.docs}use-cases/`, t.useCases]
])}
${group(t.footHelp, [
	[o.pages.support.href, o.pages.support.title],
	[o.pages.security.href, o.pages.security.title],
	[o.pages.abuse.href, o.pages.abuse.title],
	[config.discord, 'Discord', true]
])}
${group(t.footProject, [
	[config.repo, 'GitHub', true],
	[`${config.repo}/blob/main/CHANGELOG.md`, t.changelog, true],
	[o.brand, t.brand],
	['/llms.txt', 'llms.txt']
])}
${group(t.footLegal, [
	[o.pages.imprint.href, o.pages.imprint.title],
	[o.pages.privacy.href, o.pages.privacy.title]
])}
    </nav>
  </div>
  <img class="wordmark only-dark" src="/img/logo-on-dark.svg" alt="" width="562" height="133" loading="lazy" decoding="async">
  <img class="wordmark only-light" src="/img/logo-on-light.svg" alt="" width="562" height="133" loading="lazy" decoding="async">
</footer>`;
}
