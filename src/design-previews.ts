// The live examples on the docs' design pages (content/docs/development/design). A line
// "::: preview <name>" in a page draws the example of that name, with the console's
// tokens and components in the dark and the light theme. The element styles are the
// brand guide's (brand.css, "Interface elements"); what only these pages need is in
// docs.css under "Design previews". The values follow web-ui/src/lib/styles/tokens.css
// and the components in web-ui/src/lib/ui of the server repository.

import { esc } from './html.ts';
import { pair } from './brand-shared.ts';
import { hasIcon, iconSvg } from './icons.ts';

/** A glyph from src/icons at the console's 20 px */
export const glyph = (name: string) => iconSvg(name).replace('width="24" height="24"', 'width="20" height="20" class="ds-icon"');

/** The dark and the light value of a token, in that order */
type Duo = [string, string];
const SERIES: Duo[] = [['#4493ec', '#1f6feb'], ['#d06a2c', '#c85a1e'], ['#22a49a', '#0f9e96']];
const LOGO: Duo[] = [['#58a6ff', '#1f6feb'], ['#a3e635', '#4d8f06'], ['#3fd0c4', '#0f9e96']];
const OS: Duo[] = [['#4cc2ff', '#0067c0'], ['#3ddc84', '#1a7f37'], ['#d9ad3c', '#8f6d00'], ['#9aa4a8', '#68717a'], ['#f28b82', '#c5221f']];
const AVATAR: Duo[] = [['#79b8ff', '#1858b8'], ['#f0a070', '#974614'], ['#4fd1c5', '#08655f'], ['#b9a4f5', '#6a4bb5'], ['#eb9cc4', '#9a3d6b'], ['#a9bcc4', '#4a5a62']];
const AWAY: Duo = ['#e3b341', '#aa8000'];

interface Strings {
	series: string;
	logo: string;
	os: [string, string[]];
	avatars: string;
	initials: string[];
	pangram: string;
	shape: { radius: string; radiusSm: string; float: string; focus: string; save: string; tag: string };
	controls: { button: string; small: string; field: string; check: string; row: string; rowText: string };
	buttons: { save: string; cancel: string; filter: string; del: string; remove: string; link: string; approve: string; retry: string; close: string; more: string; copy: string; expand: string; actions: string; menu: string[]; segments: string[]; tabs: string[] };
	forms: { name: string; nameValue: string; nameHint: string; nameEffect: string; port: string; portError: string; check: string; checkHint: string; radio: string; radios: string[]; search: string; changes: string; save: string };
	lists: { head: string[]; rows: [string, string, string, string][]; facts: [string, string][]; rowsTitle: string; list: [string, string][] };
	status: { tones: [string, string][]; presence: [string, string][]; tags: string[]; meter: string; meterValue: string; people: string[] };
	messages: { notice: string; noticeTitle: string; warning: string; toastTitle: string; toast: string; undo: string; dialogTitle: string; dialogText: string; cancel: string; confirm: string };
	frame: { sidebar: string; topbar: string; page: string; measure: string };
	widths: { dialog: string; sheet: string; sizes: [string, number][] };
}

const STRINGS: Record<string, Strings> = {
	en: {
		series: 'Chart series',
		logo: 'Logo',
		os: ['Operating systems', ['Windows', 'Android', 'Linux', 'Apple', 'ChromeOS']],
		avatars: 'Avatar initials',
		initials: ['DA', 'MK', 'LS', 'JB', 'RT', 'EN'],
		pangram: 'Reception PC is waiting for approval',
		shape: { radius: '--radius, 4 px', radiusSm: '--radius, 4 px', float: '--float-line', focus: '--focus-ring', save: 'Save', tag: 'Berlin' },
		controls: { button: '--control-h, 36 px', small: '--control-h-sm, 30 px', field: 'A field, 36 px', check: '--check-size, 16 px', row: '--row-h, 44 px', rowText: 'Reception PC' },
		buttons: {
			save: 'Save', cancel: 'Cancel', filter: 'Filter', del: 'Delete', remove: 'Remove device', link: 'Show all devices',
			approve: 'Approve', retry: 'Try again', close: 'Close', more: 'More actions', copy: 'Copy', expand: 'Show more',
			actions: 'Actions', menu: ['Edit', 'Rename', 'Delete'], segments: ['All', 'Online', 'Offline'], tabs: ['Overview', 'Sessions', 'Settings']
		},
		forms: {
			name: 'Device name', nameValue: 'Reception PC', nameHint: 'Shown in lists and the address book.', nameEffect: 'Applies right away',
			port: 'Port', portError: 'Use a port from 1 to 65535.', check: 'Allow file transfer', checkHint: 'People can copy files to and from this device.',
			radio: 'Image quality', radios: ['Balanced', 'Best image'], search: 'Search devices', changes: '2 unsaved changes', save: 'Save'
		},
		lists: {
			head: ['Device', 'Status', 'Actions'],
			rows: [
				['900100001', 'Reception PC', 'waiting', 'Waiting for approval'],
				['900100002', 'Workshop laptop', 'good', 'Online'],
				['900100003', 'Storage server', 'neutral', 'Offline']
			],
			facts: [['Version', '1.4.2'], ['ID', '900100001'], ['Owner', '–']],
			rowsTitle: 'Groups',
			list: [['Front desk', '4 devices'], ['Workshop', '12 devices']]
		},
		status: {
			tones: [['good', 'Online'], ['waiting', 'Waiting for approval'], ['neutral', 'Offline'], ['warning', 'Update available'], ['danger', 'Failed']],
			presence: [['online', 'Online'], ['away', 'Away'], ['busy', 'Busy'], ['offline', 'Offline']],
			tags: ['Berlin', 'Front desk', 'Windows 11'],
			meter: 'Devices',
			meterValue: '62 of 100',
			people: ['Demo Admin', 'Mara Klein']
		},
		messages: {
			noticeTitle: 'Single sign-on is off',
			notice: 'People sign in with their password until you turn it on.',
			warning: 'The certificate ends in 6 days.',
			toastTitle: 'Device removed',
			toast: 'Reception PC is no longer in the list.',
			undo: 'Undo',
			dialogTitle: 'Remove Reception PC?',
			dialogText: 'It disappears from every list and the address book.',
			cancel: 'Cancel',
			confirm: 'Remove device'
		},
		frame: { sidebar: '--rail-w and --nav-w, 76 px and 204 px', topbar: '--topbar-h, 52 px', page: '--page-pad, 40 px', measure: '--measure, 640 px' },
		widths: { dialog: 'Dialog', sheet: 'Sheet', sizes: [['small', 400], ['default', 520], ['large', 760], ['', 560], ['wide', 720]] }
	},
	de: {
		series: 'Diagrammreihen',
		logo: 'Logo',
		os: ['Betriebssysteme', ['Windows', 'Android', 'Linux', 'Apple', 'ChromeOS']],
		avatars: 'Initialen in Avataren',
		initials: ['DA', 'MK', 'LS', 'JB', 'RT', 'EN'],
		pangram: 'Empfangs-PC wartet auf Freigabe',
		shape: { radius: '--radius, 4 px', radiusSm: '--radius, 4 px', float: '--float-line', focus: '--focus-ring', save: 'Speichern', tag: 'Berlin' },
		controls: { button: '--control-h, 36 px', small: '--control-h-sm, 30 px', field: 'Ein Feld, 36 px', check: '--check-size, 16 px', row: '--row-h, 44 px', rowText: 'Empfangs-PC' },
		buttons: {
			save: 'Speichern', cancel: 'Abbrechen', filter: 'Filtern', del: 'Löschen', remove: 'Gerät entfernen', link: 'Alle Geräte anzeigen',
			approve: 'Freigeben', retry: 'Erneut versuchen', close: 'Schließen', more: 'Weitere Aktionen', copy: 'Kopieren', expand: 'Mehr anzeigen',
			actions: 'Aktionen', menu: ['Bearbeiten', 'Umbenennen', 'Löschen'], segments: ['Alle', 'Online', 'Offline'], tabs: ['Übersicht', 'Sitzungen', 'Einstellungen']
		},
		forms: {
			name: 'Gerätename', nameValue: 'Empfangs-PC', nameHint: 'Erscheint in Listen und im Adressbuch.', nameEffect: 'Gilt sofort',
			port: 'Port', portError: 'Nimm einen Port von 1 bis 65535.', check: 'Dateiübertragung erlauben', checkHint: 'Personen können Dateien auf dieses Gerät und von ihm kopieren.',
			radio: 'Bildqualität', radios: ['Ausgewogen', 'Bestes Bild'], search: 'Geräte suchen', changes: '2 ungespeicherte Änderungen', save: 'Speichern'
		},
		lists: {
			head: ['Gerät', 'Status', 'Aktionen'],
			rows: [
				['900100001', 'Empfangs-PC', 'waiting', 'Wartet auf Freigabe'],
				['900100002', 'Werkstatt-Laptop', 'good', 'Online'],
				['900100003', 'Speicherserver', 'neutral', 'Offline']
			],
			facts: [['Version', '1.4.2'], ['ID', '900100001'], ['Besitzer', '–']],
			rowsTitle: 'Gruppen',
			list: [['Empfang', '4 Geräte'], ['Werkstatt', '12 Geräte']]
		},
		status: {
			tones: [['good', 'Online'], ['waiting', 'Wartet auf Freigabe'], ['neutral', 'Offline'], ['warning', 'Update verfügbar'], ['danger', 'Fehlgeschlagen']],
			presence: [['online', 'Online'], ['away', 'Abwesend'], ['busy', 'Beschäftigt'], ['offline', 'Offline']],
			tags: ['Berlin', 'Empfang', 'Windows 11'],
			meter: 'Geräte',
			meterValue: '62 von 100',
			people: ['Demo Admin', 'Mara Klein']
		},
		messages: {
			noticeTitle: 'Single Sign-on ist aus',
			notice: 'Personen melden sich mit ihrem Passwort an, bis du es einschaltest.',
			warning: 'Das Zertifikat läuft in 6 Tagen ab.',
			toastTitle: 'Gerät entfernt',
			toast: 'Empfangs-PC steht nicht mehr in der Liste.',
			undo: 'Rückgängig',
			dialogTitle: 'Empfangs-PC entfernen?',
			dialogText: 'Es verschwindet aus allen Listen und dem Adressbuch.',
			cancel: 'Abbrechen',
			confirm: 'Gerät entfernen'
		},
		frame: { sidebar: '--rail-w and --nav-w, 76 px and 204 px', topbar: '--topbar-h, 52 px', page: '--page-pad, 40 px', measure: '--measure, 640 px' },
		widths: { dialog: 'Dialog', sheet: 'Sheet', sizes: [['small', 400], ['default', 520], ['large', 760], ['', 560], ['wide', 720]] }
	}
};

const pick = (d: Duo, s: string) => (s === 'd' ? d[0] : d[1]);
const chip = (hex: string, label = '') => `<span class="dp-chip"><i style="background:${hex}"></i>${label ? `<span>${esc(label)}</span>` : ''}</span>`;
const caption = (text: string) => `<span class="dp-caption">${esc(text)}</span>`;

const PREVIEWS: Record<string, (code: string, s: Strings) => string> = {
	'colours-more': (code, s) =>
		pair(
			code,
			(t) => `<dl class="dp-palettes">
          <dt>${esc(s.series)}</dt><dd>${SERIES.map((d, i) => chip(pick(d, t), `--series-${i + 1}`)).join('')}</dd>
          <dt>${esc(s.logo)}</dt><dd>${LOGO.map((d, i) => chip(pick(d, t), ['--logo-square', '--logo-circle', '--logo-overlap'][i])).join('')}</dd>
          <dt>${esc(s.os[0])}</dt><dd>${OS.map((d, i) => chip(pick(d, t), s.os[1][i])).join('')}</dd>
          <dt>${esc(s.avatars)}</dt><dd>${AVATAR.map((d, i) => `<span class="dp-avatar" style="--c:${pick(d, t)}">${s.initials[i]}</span>`).join('')}</dd>
        </dl>`
		),

	type: (_code, s) =>
		`<div class="dp-type" aria-hidden="true">${[
			['--text-xl', 24, 600],
			['--text-lg', 20, 600],
			['--text-md', 16, 400],
			['--text-base', 14, 400],
			['--text-sm', 13, 400],
			['--text-xs', 12, 400]
		]
			.map(([tok, px, w]) => `<div><code>${tok}</code><span style="font-size:${px}px;font-weight:${w}">${esc(s.pangram)}</span></div>`)
			.join('')}<div><code>--mono</code><span class="dp-mono">900100001  10.0.9.14</span></div></div>`,

	space: () => `<div class="ds-scale" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7].map((n, i) => `<span><i style="width:${[4, 8, 12, 16, 24, 32, 48][i]}px;height:${[4, 8, 12, 16, 24, 32, 48][i]}px"></i>--space-${n}</span>`).join('')}</div>`,

	shape: (code, s) =>
		pair(
			code,
			() => `<div class="dp-specimens">
          <figure><span class="dp-box"></span>${caption(s.shape.radius)}</figure>
          <figure><span class="ds-tag">${esc(s.shape.tag)}</span>${caption(s.shape.radiusSm)}</figure>
          <figure><span class="dp-box dp-float"></span>${caption(s.shape.float)}</figure>
          <figure><span class="ds-btn ds-primary is-focus">${esc(s.shape.save)}</span>${caption(s.shape.focus)}</figure>
        </div>`
		),

	controls: (code, s) =>
		pair(
			code,
			() => `<div class="dp-specimens">
          <figure><span class="ds-btn">${esc(s.buttons.cancel)}</span>${caption(s.controls.button)}</figure>
          <figure><span class="ds-btn ds-sm">${esc(s.buttons.approve)}</span>${caption(s.controls.small)}</figure>
          <figure><span class="ds-icon-btn">${glyph('more_vert')}</span>${caption('--icon-btn-size, 30 px')}</figure>
          <figure><span class="dp-check is-on"></span>${caption(s.controls.check)}</figure>
        </div>
        <div class="dp-row-sample"><span class="dp-presence is-online"></span>${esc(s.controls.rowText)}<span class="dp-row-h">${esc(s.controls.row)}</span></div>`
		),

	buttons: (code, s) => {
		const b = s.buttons;
		return pair(
			code,
			() => `<div class="ds-row"><span class="ds-btn ds-primary">${esc(b.save)}</span><span class="ds-btn">${esc(b.cancel)}</span><span class="ds-btn dp-ghost">${glyph('filter_list')}${esc(b.filter)}</span><span class="ds-btn ds-danger">${esc(b.del)}</span><span class="ds-btn ds-danger-quiet">${esc(b.remove)}</span></div>
        <div class="ds-row"><span class="ds-btn ds-sm">${esc(b.approve)}</span><span class="ds-btn ds-sm">${esc(b.retry)}</span><span class="ds-link">${esc(b.link)}</span></div>
        <div class="ds-row"><span class="ds-icon-btn" title="${esc(b.close)}">${glyph('close')}</span><span class="ds-icon-btn" title="${esc(b.more)}">${glyph('more_vert')}</span><span class="ds-icon-btn" title="${esc(b.copy)}">${glyph('content_copy')}</span><span class="ds-icon-btn" title="${esc(b.expand)}">${glyph('expand_more')}</span></div>
        <div class="dp-menu-wrap"><span class="ds-btn">${esc(b.actions)}${glyph('expand_more')}</span><div class="ds-menu"><span class="ds-menu-item">${esc(b.menu[0])}</span><span class="ds-menu-item">${esc(b.menu[1])}</span><span class="ds-menu-divider"></span><span class="ds-menu-item is-danger">${esc(b.menu[2])}</span></div></div>
        <div class="ds-segmented">${b.segments.map((x, i) => `<span class="ds-segment"${i === 1 ? ' aria-pressed="true"' : ''}>${esc(x)}</span>`).join('')}</div>
        <div class="ds-tabs">${b.tabs.map((x, i) => `<span class="ds-tab${i === 0 ? ' is-selected' : ''}">${esc(x)}</span>`).join('')}</div>`
		);
	},

	forms: (code, s) => {
		const f = s.forms;
		return pair(
			code,
			() => `<div class="ds-field"><span class="ds-label">${esc(f.name)}</span><span class="ds-input dp-input">${esc(f.nameValue)}</span><span class="ds-hint">${esc(f.nameHint)}</span><span class="ds-hint">${esc(f.nameEffect)}</span></div>
        <div class="ds-field"><span class="ds-label">${esc(f.port)}</span><span class="ds-input dp-input is-short" aria-invalid="true">70000</span><span class="ds-hint ds-error">${esc(f.portError)}</span></div>
        <div class="ds-check"><span class="dp-check is-on"></span><span class="ds-check-label">${esc(f.check)}</span><span class="ds-hint">${esc(f.checkHint)}</span></div>
        <div class="dp-radios"><span class="ds-label">${esc(f.radio)}</span>${f.radios.map((x, i) => `<span class="dp-radio-row"><span class="dp-radio${i === 0 ? ' is-on' : ''}"></span>${esc(x)}</span>`).join('')}</div>
        <div class="ds-search">${glyph('search')}<span class="ds-input dp-input dp-placeholder">${esc(f.search)}</span></div>
        <div class="dp-savebar"><span class="ds-hint">${esc(f.changes)}</span><span class="ds-btn ds-primary">${esc(f.save)}</span></div>`
		);
	},

	lists: (code, s) => {
		const l = s.lists;
		return pair(
			code,
			() => `<div class="ds-table-wrap"><table class="ds-table dp-table">
          <thead><tr><th>${esc(l.head[0])}</th><th>${esc(l.head[1])}</th><th class="ds-actions"><span class="ds-sr">${esc(l.head[2])}</span></th></tr></thead>
          <tbody>${l.rows.map(([id, name, tone, word], i) => `<tr><td><span class="ds-mono">${id}</span><span class="ds-sub">${esc(name)}</span></td><td><span class="ds-status is-${tone}">${esc(word)}</span></td><td class="ds-actions">${i === 0 ? `<span class="ds-btn ds-sm">${esc(s.buttons.approve)}</span>` : ''}<span class="ds-icon-btn">${glyph('more_vert')}</span></td></tr>`).join('')}</tbody>
        </table></div>
        <dl class="ds-facts dp-facts">${l.facts.map(([k, v], i) => `<dt>${esc(k)}</dt><dd>${i === 1 ? `<span class="ds-copy"><span class="ds-mono">${v}</span><span class="ds-icon-btn">${glyph('content_copy')}</span></span>` : v === '–' ? '<span class="ds-empty">–</span>' : esc(v)}</dd>`).join('')}</dl>
        <p class="ds-list-title">${esc(l.rowsTitle)}</p>
        <ul class="ds-list">${l.list.map(([t, sub]) => `<li><span class="ds-list-row"><span class="ds-row-main"><span class="ds-row-title">${esc(t)}</span><span class="ds-sub">${esc(sub)}</span></span>${glyph('chevron_right')}</span></li>`).join('')}</ul>`
		);
	},

	status: (code, s) => {
		const st = s.status;
		return pair(
			code,
			(t) => `<ul class="ds-tone-list">${st.tones.map(([tone, word]) => `<li><span class="ds-status is-${tone}">${esc(word)}</span></li>`).join('')}</ul>
        <ul class="ds-tone-list dp-gap">${st.presence.map(([p, word]) => `<li class="dp-presence-row"><span class="dp-presence is-${p}"${p === 'away' ? ` style="background:${pick(AWAY, t)}"` : ''}></span>${esc(word)}</li>`).join('')}</ul>
        <div class="ds-row dp-gap dp-tags">${st.tags.map((x) => `<span class="ds-tag">${esc(x)}</span>`).join('')}</div>
        <div class="ds-row dp-gap">${st.people.map((p, i) => `<span class="ds-user"><span class="dp-avatar" style="--c:${pick(AVATAR[i], t)}">${p.split(' ').map((w) => w[0]).join('')}</span>${esc(p)}</span>`).join('')}</div>
        <div class="dp-meter"><span>${esc(st.meter)}</span><span class="dp-meter-bar"><span style="width:62%"></span></span><span class="dp-meter-value">${esc(st.meterValue)}</span></div>`
		);
	},

	messages: (code, s) => {
		const m = s.messages;
		return pair(
			code,
			() => `<div class="dp-notice">${glyph('info')}<div><p class="dp-strong">${esc(m.noticeTitle)}</p><p>${esc(m.notice)}</p></div></div>
        <div class="dp-notice is-warning">${glyph('warning')}<div><p>${esc(m.warning)}</p></div></div>
        <div class="dp-toast is-success"><div><p class="dp-strong">${esc(m.toastTitle)}</p><p class="ds-hint">${esc(m.toast)}</p><p class="ds-link dp-strong">${esc(m.undo)}</p></div><span class="ds-icon-btn">${glyph('close')}</span></div>
        <div class="ds-dialog dp-dialog"><div class="ds-dialog-head"><p class="ds-dialog-title">${esc(m.dialogTitle)}</p><span class="ds-icon-btn">${glyph('close')}</span></div><p>${esc(m.dialogText)}</p><div class="ds-dialog-foot"><span class="ds-btn">${esc(m.cancel)}</span><span class="ds-btn ds-danger">${esc(m.confirm)}</span></div></div>`,
			'ds-pair-dim'
		);
	},

	frame: (code, s) =>
		pair(
			code,
			() => `<div class="dp-frame" aria-hidden="true">
          <div class="dp-frame-side">${s.frame.sidebar.split(', ').map(caption).join('')}</div>
          <div class="dp-frame-main"><div class="dp-frame-top">${caption(s.frame.topbar)}</div><div class="dp-frame-page">${caption(s.frame.page)}<div class="dp-frame-text">${caption(s.frame.measure)}</div></div></div>
        </div>`
		),

	widths: (code, s) =>
		pair(
			code,
			() => `<div class="dp-widths" aria-hidden="true">${s.widths.sizes
				.map(([name, px], i) => `<div><span class="dp-width-label">${esc(i < 3 ? s.widths.dialog : s.widths.sheet)}${name ? ` <code>${name}</code>` : ''}</span><span class="dp-width-bar${i >= 3 ? ' is-sheet' : ''}" style="width:${((px / 760) * 100).toFixed(1)}%">${px} px</span></div>`)
				.join('')}</div>`
		)
};

export const hasPreview = (name: string) => name in PREVIEWS;

/** The example's HTML, in the page's language or English */
export function designPreview(name: string, code: string) {
	return `<div class="dp">${PREVIEWS[name](code, STRINGS[code] ?? STRINGS.en)}</div>\n`;
}

/** The glyphs the examples draw, so a missing file shows in the build's problems */
export const PREVIEW_GLYPHS = ['close', 'more_vert', 'content_copy', 'expand_more', 'filter_list', 'search', 'chevron_right', 'info', 'warning'].filter((n) => !hasIcon(n));
