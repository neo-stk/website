// The HTML around the docs: one frame, and the kinds of page inside it.
import { SITE_PAGES, sitePageTitles } from './pages.ts';
import type { Page, Pager, Section, Shared } from './types.ts';
import { DEFAULT_LOCALE, fill } from './i18n.ts';
import type { Strings } from './i18n.ts';
import { siteHeader, siteFooter } from './chrome.ts';
import type { ChromeOptions } from './chrome.ts';
import { plain } from './search.ts';
import { iconSvg } from './icons.ts';
import { formatBytes, formatDate } from './format.ts';
import { esc } from './html.ts';

const SEARCH_ICON =
	'<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.8 12.8 17 17"/></svg>';

const CONTENTS_ICON =
	'<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 5h9M8 10h9M8 15h9M3.5 5h.01M3.5 10h.01M3.5 15h.01" stroke-width="2.2"/></svg>';

/**
 * Search. It is a link to the list of all pages, which is the search without scripts;
 * docs.js opens the search dialog on a click instead. Its words are its name; on small
 * screens they are hidden visually only. The shortcut next to them is no part of it.
 */
const searchButton = (shared: Shared, wide = false) =>
	`<a class="search-button${wide ? ' search-button-wide' : ''}" href="${inLocale(shared, '/docs/all/')}" aria-haspopup="dialog">${SEARCH_ICON}<span>${esc(shared.t.searchDocs)}</span><kbd aria-hidden="true">${esc(shared.t.searchKey)}</kbd></a>`;

/** A logical address in the page's language: /docs/ becomes /de/docs/ in German. */
const logical = (shared: Pick<Shared, 'locale'>, p: string) => `${shared.locale.prefix}${p}`;
/** The address a visitor uses for a logical address in the page's language (see src/urls.ts). */
const inLocale = (shared: Shared, p: string) => shared.urls.url(logical(shared, p));

/**
 * The <link rel="alternate" hreflang> tags of a page: one for every language that has it,
 * and x-default for the default language's version.
 */
export function hreflangLinks(shared: Pick<Shared, 'urls' | 'versions'>, p: string) {
	const versions = shared.versions(p);
	if (!versions.length) return '';
	const links = versions.map((l) => `<link rel="alternate" hreflang="${l.code}" href="${esc(shared.urls.url(`${l.prefix}${p}`))}">`);
	const fallback = versions.find((l) => l.default) ?? versions[0];
	links.push(`<link rel="alternate" hreflang="x-default" href="${esc(shared.urls.url(`${fallback.prefix}${p}`))}">`);
	return links.join('\n');
}

/**
 * The Open Graph and Twitter tags of a page: title, description, address, type, site name,
 * language, and the link preview image with its size and alt text.
 */
export function socialTags(o: { type: string; siteName: string; title: string; description: string; url: string; locale: string; image?: { url: string; alt: string } }) {
	return [
		`<meta property="og:type" content="${esc(o.type)}">`,
		`<meta property="og:site_name" content="${esc(o.siteName)}">`,
		`<meta property="og:title" content="${esc(o.title)}">`,
		`<meta property="og:description" content="${esc(o.description)}">`,
		`<meta property="og:url" content="${esc(o.url)}">`,
		`<meta property="og:locale" content="${esc(o.locale)}">`,
		...(o.image
			? [
					`<meta property="og:image" content="${esc(o.image.url)}">`,
					'<meta property="og:image:type" content="image/png">',
					'<meta property="og:image:width" content="1200">',
					'<meta property="og:image:height" content="630">',
					`<meta property="og:image:alt" content="${esc(o.image.alt)}">`
				]
			: []),
		'<meta name="twitter:card" content="summary_large_image">'
	].join('\n');
}

/**
 * The pages a list shows: the children of a page with `fold: true` only while the reader
 * is on that page or one of its children (current), and never in lists without a current page.
 */
function unfolded(items: Page[], current = ''): Page[] {
	const folded = new Set(items.filter((p) => p.fold).map((p) => p.slug));
	const open = items.find((p) => p.slug === current)?.parent ?? current;
	return items.filter((p) => !p.parent || !folded.has(p.parent) || p.parent === open);
}

function sidebar(shared: Shared, current: string) {
	return shared.sections
		.map(
			(s) => `<div class="side-section">
      <p class="side-label"><a href="${inLocale(shared, `/docs/${s.slug}/`)}"${current === s.slug ? ' aria-current="page"' : ''}>${esc(s.label)}</a></p>
      <ul>
${unfolded(s.items, current)
	.map(
		(p) =>
			`        <li${p.parent ? ' class="child"' : ''}><a href="${inLocale(shared, `/docs/${p.slug}/`)}"${current === p.slug ? ' aria-current="page"' : ''}>${esc(p.title)}</a></li>`
	)
	.join('\n')}
      </ul>
    </div>`
		)
		.join('\n    ');
}

/**
 * Puts the sidebar where the reader left it, right after the list and so before the page
 * is first shown: a list that is drawn at its top and scrolled afterwards flickers on
 * every click. A slow machine can draw the page before it runs this script, so the head
 * holds the first drawing back until the element behind it is there (rel="expect").
 *
 * docs.js stores one entry and where it was when the reader leaves a page: the clicked
 * one with its height on the screen, else the first in view with its place in the list.
 * That entry is put back there, so a clicked one stays under the pointer; a current entry
 * that is out of view is moved to the middle. The text font can arrive after that and
 * change how many lines an entry further up takes: the current entry keeps its place
 * then, until the reader does something. A list that is not shown (the panel on narrow
 * screens) is left alone until docs.js calls this again when the panel opens. It places
 * the list once on each page.
 */
const SIDEBAR_SCRIPT = `(function(){
var side=document.getElementById('sidebar'),done=false;
function y(a){return a.getBoundingClientRect().top}
function hold(a){
if(!window.ResizeObserver)return;
var at=y(a)-y(side),seen=new ResizeObserver(function(){side.scrollTop+=y(a)-y(side)-at});
[].forEach.call(side.children,function(c){seen.observe(c)});
['wheel','touchstart','pointerdown','keydown'].forEach(function(e){addEventListener(e,function(){seen.disconnect()},{once:true,passive:true,capture:true})});
}
function place(){
var box=side.getBoundingClientRect();
if(done||!box.height)return;
done=true;
var here=side.querySelector('a[aria-current="page"]'),was=null,left,clicked=false;
try{was=JSON.parse(sessionStorage.getItem('sidebar'))}catch(e){}
if(was&&was.top>=0){
side.scrollTop=was.top;
left=was.href&&[].filter.call(side.querySelectorAll('a'),function(a){return a.href===was.href})[0];
if(left)side.scrollTop+=y(left)-was.y-(was.clicked?0:box.top);
clicked=was.clicked&&left===here;
}
if(!here)return;
var at=here.getBoundingClientRect(),top=Math.max(box.top,0),bottom=Math.min(box.bottom,innerHeight);
if(at.top<top||at.bottom>bottom)side.scrollTop+=clicked?(at.top<top?at.top-top:at.bottom-bottom):at.top-(top+bottom-at.height)/2;
hold(here);
}
window.NeoDeskSidebar=place;
place();
})();`;

interface FrameOptions extends Shared {
	/** The page's own title; the frame adds the site's name */
	title: string;
	description: string;
	/** The page's address without the language prefix, such as /docs/console/ */
	path: string;
	current: string;
	main: string;
	toc?: string;
	markdown?: string;
	jsonLd?: object;
	type?: string;
	noindex?: boolean;
	/** The docs index has a title of its own */
	fullTitle?: string;
	/** Whether the page's h1 is set in Funnel Display, so that font is loaded early */
	display?: boolean;
	/** A page of its own, such as the brand page: no docs sidebar, no docs controls in the header */
	plain?: boolean;
	/** A plain page that uses the page's whole width, such as the download page */
	wide?: boolean;
	/** With plain: the content is the whole width under the header, not an article column */
	bare?: boolean;
}

/**
 * Code blocks and tables that may scroll sideways become regions a keyboard can reach
 * and scroll: each gets tabindex, role="region" and a name, its own aria-label or the
 * text of the nearest heading before it, with a number when a page has that name twice.
 * docs.js keeps that only on the blocks that scroll at the current width, so the others
 * are no extra tab stops.
 */
export function scrollRegions(html: string, t: Pick<Strings, 'codeBlock' | 'tableBlock'>) {
	let heading = '';
	const used = new Map<string, number>();
	return html.replace(/<h([2-4])\b[^>]*\bid="[^"]+"[^>]*>([\s\S]*?)<\/h\1>|<pre\b([^>]*)>|<div class="table-wrap"([^>]*)>/g, (m, _level, text: string | undefined, preAttrs: string | undefined, tableAttrs: string | undefined) => {
		if (text !== undefined) {
			heading = text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
			return m;
		}
		let attrs = (preAttrs ?? tableAttrs ?? '').replace(/\s*tabindex="[^"]*"/, '');
		if (/\brole=/.test(attrs)) return m;
		const own = attrs.match(/\saria-label="([^"]*)"/);
		attrs = attrs.replace(/\saria-label="[^"]*"/, '');
		let name = own ? own[1] : heading || esc(preAttrs !== undefined ? t.codeBlock : t.tableBlock);
		const n = (used.get(name) ?? 0) + 1;
		used.set(name, n);
		if (n > 1) name = `${name} (${n})`;
		const region = ` tabindex="0" role="region" aria-label="${name}" data-scroll`;
		return preAttrs !== undefined ? `<pre${attrs}${region}>` : `<div class="table-wrap"${attrs}${region}>`;
	});
}

/** What the header and the footer of the page at `path` get; `address` makes the links' addresses from logical ones */
export function chromeOf({ config, t, locale, versions }: Pick<Shared, 'config' | 't' | 'locale' | 'versions'>, path: string, address: (logical: string) => string): ChromeOptions {
	const own = (p: string) => address(`${locale.prefix}${p}`);
	return {
		config,
		t,
		locale,
		home: own('/'),
		docs: own('/docs/'),
		brand: own('/brand/'),
		download: own('/download/'),
		pricing: own('/pricing/'),
		pages: Object.fromEntries(SITE_PAGES.map((slug) => [slug, { href: own(`/${slug}/`), title: sitePageTitles(locale.code)[slug] }])) as ChromeOptions['pages'],
		languages: versions(path).filter((l) => l.code !== locale.code).map((l) => ({ locale: l, href: address(`${l.prefix}${path}`) })),
		path
	};
}

function frame(o: FrameOptions) {
	const { config, assets, production, locale, t, title, description, current, toc = '', markdown, jsonLd, type = 'website', noindex = false } = o;
	const main = scrollRegions(o.main, t);
	const full = o.fullTitle ?? fill(t.pageTitle, { title, name: config.name });
	const own = logical(o, o.path);
	const canonical = o.urls.url(own);
	// The search dialog is on the docs host's pages; elsewhere search is the link to all pages
	const docsHost = o.urls.isDocsFile(o.urls.distOf(own.slice(1)));
	// The docs add the button that opens the sidebar on narrow screens, and search
	const tools = o.plain ? '' : `<button type="button" class="menu-button" aria-controls="sidebar" aria-expanded="false" aria-label="${esc(t.contents)}">${CONTENTS_ICON}</button>${searchButton(o)}`;
	const chrome = { ...chromeOf(o, o.path, o.urls.url), ...(noindex ? { languages: [] } : {}), tools };
	return `<!doctype html>
<html lang="${locale.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#141616" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
${noindex || !production ? '<meta name="robots" content="noindex">\n' : ''}${noindex ? '' : `<link rel="canonical" href="${esc(canonical)}">\n${hreflangLinks(o, o.path)}`}
${socialTags({ type, siteName: config.name, title: full, description, url: canonical, locale: locale.ogLocale, image: o.previewOf(own) })}
${markdown ? `<link rel="alternate" type="text/markdown" href="${esc(markdown)}">` : ''}
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
${o.display ? '<link rel="preload" href="/fonts/FunnelDisplay-latin.woff2" as="font" type="font/woff2" crossorigin>\n' : ''}<link rel="preload" href="/fonts/IBMPlexSans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets['site.css']}">
<link rel="stylesheet" href="${assets['docs.css']}">
${o.bare || o.plain ? '' : '<link rel="expect" href="#sidebar-placed" blocking="render">\n'}<noscript><style>.copy, .menu-button, .search-button kbd { display: none !important; } @media (max-width: 860px) { .layout { display: flex !important; flex-direction: column; } .sidebar { display: block; position: static; order: 2; border-top: 1px solid var(--rule); } }</style></noscript>
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
<script src="${assets['docs.js']}" defer></script>
<script defer src="https://stats.neode.sk/script.js" data-website-id="dfeff665-7d84-4338-adc7-dbae4e24d1a3" data-domains="neode.sk" data-do-not-track="true" data-exclude-search="true" data-exclude-hash="true"></script>
</head>
<body>
<a class="skip" href="#content">${esc(t.skip)}</a>

${siteHeader(chrome)}

${
	o.bare
		? `<main id="content">
${main}
</main>`
		: `<div class="layout${o.plain ? ' plain' : toc ? '' : ' no-toc'}${o.wide ? ' wide' : ''}">
${o.plain ? '' : `  <nav id="sidebar" class="sidebar" aria-label="${esc(t.documentation)}">
    ${sidebar(o, current)}
  </nav>
  <script>${SIDEBAR_SCRIPT}</script>
  <span id="sidebar-placed" hidden></span>
`}  <main id="content" class="article">
${main}
  </main>
  ${toc}
</div>`
}

${siteFooter(chrome)}

${docsHost && !o.plain ? `<dialog class="search" aria-label="${esc(t.searchDocs)}" data-index="${inLocale(o, '/docs/search.json')}" data-base="${esc(o.urls.url('/docs/'))}" data-results="${esc(t.resultsCount)}" data-nothing="${esc(t.nothingFound)}" data-failed="${esc(t.searchFailed)}">
  <div class="search-field">
    ${SEARCH_ICON}
    <input type="search" id="search-input" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="search-results" placeholder="${esc(t.searchDocs)}" aria-label="${esc(t.searchDocs)}" autocomplete="off" spellcheck="false">
    <button type="button" class="search-close">${esc(t.close)}</button>
  </div>
  <div id="search-results" role="listbox" aria-label="${esc(t.results)}"></div>
  <p class="search-status">${esc(t.searchHint)}</p>
  <p class="search-said vh" role="status"></p>
</dialog>` : ''}
</body>
</html>
`;
}

/**
 * The title, with "Copy as Markdown" next to it: a plain link to the page's .md copy.
 * With scripts, docs.js copies the Markdown on a click instead of opening it.
 */
function pageHead(shared: Shared, title: string, markdownPath: string) {
	const href = inLocale(shared, markdownPath);
	return `<div class="page-head">
      <h1>${esc(title)}</h1>
      <a class="md-link" href="${href}" type="text/markdown" data-copied="${esc(shared.t.copied)}">${esc(shared.t.copyMarkdown)}</a>
    </div>`;
}

/**
 * The logo or the icon in front of a row, and the classes that lay the row out around it.
 * SVG logos are transparent and stand alone; a raster logo has its own background, so it gets a box.
 */
const rowClass = (p: Page) => {
	const c = [p.parent && 'child', (p.logo || p.icon) && 'tile'].filter(Boolean);
	return c.length ? ` class="${c.join(' ')}"` : '';
};
const rowTile = (p: { logo?: string; icon?: string }, iconClass = 'row-icon') =>
	p.logo
		? `<img${p.logo.endsWith('.svg') ? '' : ' class="boxed"'} src="/img/compare/${esc(p.logo)}" alt="" width="32" height="32" loading="lazy">`
		: p.icon
			? `<span class="${iconClass}">${iconSvg(p.icon)}</span>`
			: '';

function rows(shared: Shared, items: Page[]) {
	return `<ul class="rows">
${unfolded(items)
	.map(
		(p) =>
			`      <li${rowClass(p)}>${rowTile(p)}<a href="${inLocale(shared, `/docs/${p.slug}/`)}">${esc(p.title)}</a>${p.description ? `<p>${esc(p.description)}</p>` : ''}</li>`
	)
	.join('\n')}
    </ul>`;
}

/** The breadcrumb above a page: a named navigation, its separators hidden from screen readers. */
const crumbNav = (shared: Shared, crumbs: { name: string; path: string }[]) =>
	`<nav class="crumb-path" aria-label="${esc(shared.t.breadcrumb)}">${crumbs.map((c) => `<a href="${inLocale(shared, c.path)}">${esc(c.name)}</a>`).join('<span aria-hidden="true"> / </span>')}</nav>`;

const crumbList = (shared: Shared, crumbs: { name: string; path: string }[]) => ({
	'@context': 'https://schema.org',
	'@type': 'BreadcrumbList',
	itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: inLocale(shared, c.path) }))
});

export function docsIndexPage(shared: Shared) {
	const { sections, version, t, config } = shared;
	const main = `    <div class="docs-home">
      <h1 class="display">${esc(t.documentation)}</h1>
      <p class="lead">${esc(t.docsLead)} ${esc(fill(t.writtenFor, { version }))}</p>
      <p>${searchButton(shared, true)}</p>
      <p class="all-pages"><a href="${inLocale(shared, '/docs/all/')}">${esc(t.allPages)}</a></p>
    </div>
${sections
	.map(
		(s) => `    <section class="docs-section">
      <h2><a href="${inLocale(shared, `/docs/${s.slug}/`)}">${esc(s.label)}</a></h2>
      <p class="section-intro">${esc(s.intro)}</p>
      ${rows(shared, s.items)}
    </section>`
	)
	.join('\n')}`;
	return frame({
		...shared,
		title: t.documentation,
		fullTitle: fill(t.docsTitle, { name: config.name }),
		display: true,
		description: t.docsDescription,
		path: '/docs/',
		current: '',
		main
	});
}

/**
 * Every page of the docs in one list, by section, folded pages included. It is what
 * the search link opens without scripts, and a plain map of the docs.
 */
export function allPagesPage(shared: Shared) {
	const { sections, t } = shared;
	const main = `    <div class="crumb">${crumbNav(shared, [{ name: t.docs, path: '/docs/' }])}</div>
    ${pageHead(shared, t.allPages, '/docs/all.md')}
    <p class="lead">${esc(t.allPagesLead)}</p>
${sections
	.map(
		(s) => `    <section class="docs-section">
      <h2><a href="${inLocale(shared, `/docs/${s.slug}/`)}">${esc(s.label)}</a></h2>
      <ul class="all-list">
${s.items.map((p) => `        <li${p.parent ? ' class="child"' : ''}><a href="${inLocale(shared, `/docs/${p.slug}/`)}">${esc(p.title)}</a></li>`).join('\n')}
      </ul>
    </section>`
	)
	.join('\n')}`;
	return frame({
		...shared,
		title: t.allPages,
		description: t.allPagesDescription,
		path: '/docs/all/',
		current: '',
		main,
		markdown: inLocale(shared, '/docs/all.md'),
		jsonLd: crumbList(shared, [
			{ name: t.docs, path: '/docs/' },
			{ name: t.allPages, path: '/docs/all/' }
		])
	});
}

export function sectionPage(shared: Shared & { section: Section }) {
	const { section, t } = shared;
	const main = `    <div class="crumb">${crumbNav(shared, [{ name: t.docs, path: '/docs/' }])}</div>
    ${pageHead(shared, section.label, `/docs/${section.slug}.md`)}
    <p class="lead">${esc(section.intro)}</p>
    ${rows(shared, section.items)}`;
	return frame({
		...shared,
		title: section.label,
		description: section.description ?? section.intro,
		path: `/docs/${section.slug}/`,
		current: section.slug,
		main,
		markdown: inLocale(shared, `/docs/${section.slug}.md`),
		jsonLd: crumbList(shared, [
			{ name: t.docs, path: '/docs/' },
			{ name: section.label, path: `/docs/${section.slug}/` }
		])
	});
}

export function docPage(shared: Shared & { page: Page; sectionLabel: string; prev: Pager | null; next: Pager | null }) {
	const { page, sectionLabel, prev, next, config, t, locale } = shared;
	const tocItems = page.headings.filter((h) => h.level === 2 || h.level === 3);
	const toc =
		tocItems.length >= 2
			? `<aside class="toc" aria-label="${esc(t.onThisPage)}">
    <p class="toc-label">${esc(t.onThisPage)}</p>
    <ul>
${tocItems.map((h) => `      <li${h.level === 3 ? ' class="sub"' : ''}><a href="#${h.id}">${esc(h.text)}</a></li>`).join('\n')}
    </ul>
  </aside>`
			: '';
	const actions = [
		`<span>${esc(t.updated)} <time datetime="${page.updated}">${formatDate(page.updated, locale.code)}</time></span>`,
		// editBase points at content/docs; another language's files are in content/<code>/docs
		config.editBase ? `<a href="${esc(locale.default ? config.editBase : config.editBase.replace(/\/docs$/, `/${locale.code}/docs`))}/${page.slug}.md" rel="noopener" class="edit-link">${iconSvg('edit')}${esc(t.editOnGitHub)}</a>` : ''
	]
		.filter(Boolean)
		.join('\n        ');
	const pagerLink = (p: Pager | null, cls: string) =>
		p ? `<a class="${cls}" href="${p.href}">${rowTile(p, 'pager-icon')}<span class="pager-label">${esc(p.label)}</span><span class="pager-title">${esc(p.title)}</span></a>` : '<span></span>';
	const main = `    <div class="crumb">
      ${crumbNav(shared, [
				{ name: t.docs, path: '/docs/' },
				{ name: sectionLabel, path: `/docs/${page.section}/` }
			])}
      <span class="crumb-actions">
        ${actions}
      </span>
    </div>
    ${pageHead(shared, page.title, `/docs/${page.slug}.md`)}
    <div class="prose">
${page.html}
    </div>
    ${seeAlso(shared, page)}
    ${prev || next ? `<nav class="pager" aria-label="${esc(t.pager)}">${pagerLink(prev, 'pager-prev')}${pagerLink(next, 'pager-next')}</nav>` : ''}`;
	return frame({
		...shared,
		title: page.title,
		...(page.seoTitle ? { fullTitle: page.seoTitle } : {}),
		description: page.description,
		path: `/docs/${page.slug}/`,
		current: page.slug,
		main,
		toc,
		type: 'article',
		markdown: inLocale(shared, `/docs/${page.slug}.md`),
		jsonLd: [
			crumbList(shared, [
				{ name: t.docs, path: '/docs/' },
				{ name: sectionLabel, path: `/docs/${page.section}/` },
				{ name: page.title, path: `/docs/${page.slug}/` }
			]),
			{
				'@context': 'https://schema.org',
				'@type': 'TechArticle',
				headline: page.title,
				description: page.description,
				url: inLocale(shared, `/docs/${page.slug}/`),
				inLanguage: locale.code,
				dateModified: page.updated
			},
			...(page.howto ? [howTo(shared, page)] : [])
		]
	});
}

/** "See also": the pages front matter `related` names, with their descriptions. */
function seeAlso(shared: Shared, page: Page) {
	const all = shared.sections.flatMap((s) => s.items);
	const items = (page.related ?? []).map((r) => all.find((p) => `/docs/${p.slug}` === r)).filter((p): p is Page => !!p);
	if (!items.length) return '';
	return `<nav class="see-also" aria-labelledby="see-also">
      <h2 id="see-also">${esc(shared.t.seeAlso)}</h2>
      <ul class="rows">
${items.map((p) => `        <li><a href="${inLocale(shared, `/docs/${p.slug}/`)}">${esc(p.title)}</a><p>${esc(p.description)}</p></li>`).join('\n')}
      </ul>
    </nav>`;
}

/**
 * HowTo structured data for a page whose sections are steps (front matter `howto`): each
 * step is a heading, its address and the first paragraph under it.
 */
function howTo(shared: Shared, page: Page) {
	const lines = page.body.split('\n');
	const steps = (page.howto ?? []).map((id) => {
		const h = page.headings.find((x) => x.id === id)!;
		// The first block of text or list under the heading, before the next heading; code, tables and notes are skipped
		const blocks: string[][] = [];
		let fence = false;
		let block: string[] = [];
		for (const l of lines.slice(h.line + 1)) {
			if (/^#{1,6} /.test(l) && !fence) break;
			if (/^\s*(```|~~~)/.test(l)) {
				fence = !fence;
				block = [];
				continue;
			}
			if (fence) continue;
			if (!l.trim()) {
				if (block.length) blocks.push(block);
				block = [];
			} else block.push(l);
		}
		if (block.length) blocks.push(block);
		const first = blocks.find((b) => !/^(\||:::|!\[)/.test(b[0].trim()));
		const text = first ? plain(first.join('\n')) : h.text;
		return { '@type': 'HowToStep', name: h.text, text, url: `${inLocale(shared, `/docs/${page.slug}/`)}#${h.id}` };
	});
	return {
		'@context': 'https://schema.org',
		'@type': 'HowTo',
		name: page.title,
		description: page.description,
		inLanguage: shared.locale.code,
		step: steps
	};
}

export interface PreviewItem {
	/** The page's address, or none for a template that no page uses yet */
	page?: string;
	title: string;
	image: string;
	template: string;
	bytes: number;
}

/** The page that shows every link preview image with its title. Not in the sitemap, noindex. */
export function contactSheetPage(shared: Shared & { items: PreviewItem[]; templates: PreviewItem[] }) {
	const figure = (p: PreviewItem) => `      <figure class="og-item">
        <img src="${esc(p.image)}" width="600" height="315" alt="${esc(`The link preview of ${p.title}`)}" loading="lazy" decoding="async">
        <figcaption>${p.page ? `<a href="${esc(shared.urls.url(p.page))}">${esc(p.title)}</a>` : esc(p.title)}<span>${esc(p.template)}, ${formatBytes(p.bytes, 'en')}</span></figcaption>
      </figure>`;
	const main = `    <h1>Link preview images</h1>
    <p class="lead">Every page's link preview, 1200 by 630 pixels, with the title the page gives it. ${shared.items.length} images.</p>
    <div class="og-grid">
${shared.items.map(figure).join('\n')}
    </div>${shared.templates.length ? `
    <h2>Templates no page uses yet</h2>
    <p>These show sample text. A page uses one with <code>og: comparison</code> or <code>og: use-case</code> in its front matter.</p>
    <div class="og-grid">
${shared.templates.map(figure).join('\n')}
    </div>` : ''}`;
	return frame({ ...shared, title: 'Link preview images', description: 'Every link preview image of the site with the title it shows.', path: '/og/', current: '', main, noindex: true });
}

/**
 * The 404 page; path is where it lives, /404.html on the www host or /docs/404.html on the docs host.
 * The mark is a large graphic that runs off the right edge, with the area square and circle
 * share left out, and the ways on are next to it.
 */
export function notFoundPage(shared: Shared, path = '/404.html') {
	const { t } = shared;
	const main = `  <div class="nf">
    <svg class="nf-mark" viewBox="10 10 44 44" aria-hidden="true">
      <defs><clipPath id="nf-clip"><circle cx="38" cy="26" r="16"></circle></clipPath></defs>
      <rect class="sq" x="10" y="22" width="32" height="32" rx="10"></rect>
      <circle class="ci" cx="38" cy="26" r="16"></circle>
      <rect class="gap" x="10" y="22" width="32" height="32" rx="10" clip-path="url(#nf-clip)"></rect>
    </svg>
    <div class="nf-copy">
      <h1>${esc(t.notFoundTitle)}</h1>
      <p class="nf-lead">${esc(t.notFoundLead)}</p>
      <div class="nf-actions">
        <a class="nf-btn" href="${inLocale(shared, '/docs/')}">${esc(t.goToDocs)}</a>
        <a href="${inLocale(shared, '/')}">${esc(t.home)}</a>
      </div>
    </div>
  </div>`;
	return frame({ ...shared, title: t.notFound, description: t.notFoundDescription, path, current: '', main, noindex: true, display: true, plain: true, bare: true, ...(path.startsWith('/docs/') ? {} : { fullTitle: `${t.notFound} - ${shared.config.name}` }) });
}

/** The brand page: logo files, colours, fonts, the name and the voice (src/brand.ts). */
export function brandPage(shared: Shared & { path: string; main: string; title: string; fullTitle: string; description: string }) {
	return frame({ ...shared, current: '', plain: true, display: true });
}

/** One of the site's small pages, such as Support or the imprint (src/pages.ts). */
export function sitePage(shared: Shared & { slug: string; main: string; title: string; fullTitle: string; description: string }) {
	return frame({ ...shared, path: `/${shared.slug}/`, current: '', plain: true, display: true });
}

/** The download page: the client's file for this computer, the scam notice and every file (src/download.ts). */
export function downloadPage(shared: Shared & { main: string; title: string; fullTitle: string; description: string; jsonLd: object }) {
	return frame({ ...shared, path: '/download/', current: '', plain: true, wide: true, display: true });
}

/** The pricing page: three plans at zero, their comparison and the calculator (src/pricing.ts). */
export function pricingPage(shared: Shared & { main: string; title: string; fullTitle: string; description: string }) {
	return frame({ ...shared, path: '/pricing/', current: '', plain: true, wide: true, display: true });
}

export { DEFAULT_LOCALE };
