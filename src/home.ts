// The words of the home page in each language. src/home.html holds the layout, the
// styles and the script, and names each of these with {{t:key}}; a key that is not here,
// such as copy, comes from src/i18n.ts. A value is HTML: it may hold markup such as
// <a href="...">, and must escape & and < itself. Links into the site start with
// {{PREFIX}}, which becomes /de for German.
//
// A language that has docs pages needs every key here, or the build fails.

import type { HomeShotName } from './home-shots.ts';

export interface HomeStrings {
	/** <title>, at most 60 characters */
	title: string;
	/** The meta description, at most 155 characters */
	description: string;
	/** The description in the home page's structured data; English uses config.summary */
	summary?: string;
	heroTitle: string;
	/** The buttons under the title: to the install commands below, and to the public demo console, demo.neode.sk */
	install: string;
	tryDemo: string;
	/** The steps, each from your side and from the side of the person you help: a heading and a sentence */
	linkTitle: string;
	linkText: string;
	allowTitle: string;
	allowText: string;
	/** The session in the middle, where both sides meet */
	sessionTitle: string;
	sessionText: string;
	ticketsTitle: string;
	ticketsText: string;
	writeTitle: string;
	writeText: string;
	aloneTitle: string;
	aloneText: string;
	hoursTitle: string;
	hoursText: string;
	/** The label in front of the sponsors' logos (src/sponsors.ts) */
	sponsoredBy: string;
	/** The box after the logos, a link to GitHub Sponsors */
	becomeSponsor: string;
	/** The end of the page: the install commands, and a line on price and data */
	installTitle: string;
	dataText: string;
	/** Joins the last two ports in the answers' list of ports */
	and: string;
	/** The heading over the short answers (src/answers.ts) */
	questionsTitle: string;
	/** The install tabs, built from src/install.ts; {os} is the tab's name, {href} the docs page */
	installOn: string;
	docsPageHas: string;
	copyCommands: string;
	/** What each picture shows, for people who can't see it */
	alt: Record<HomeShotName, string>;
}

export const HOME: Record<string, Partial<HomeStrings>> = {
	en: {
		title: 'NeoDesk: free RustDesk server with a web console',
		description: 'A free, open-source RustDesk server with a web console: device list, accounts, address book, LDAP or OIDC sign-in and an audit log. No device limit.',
		heroTitle: 'Your own remote desktop server',
		install: 'Install',
		tryDemo: 'Try the demo',
		linkTitle: 'You send a link',
		linkText: 'Someone calls because something broke. You make a link and mail it to them. It works once.',
		allowTitle: 'They click Allow',
		allowText: 'They open your link and see who is asking. They tick what you may do, and nothing gets installed.',
		sessionTitle: 'Now you share a&nbsp;screen',
		sessionText: 'Use their mouse and keyboard, chat, and send files across. It works in your browser and in the RustDesk app you already have.',
		ticketsTitle: 'You keep the list',
		ticketsText: 'Every ticket ends up in one place, so you know what is open and who is on it.',
		writeTitle: 'They write to you',
		writeText: 'The app stays on their computer if you both want that. Next time they just say what is wrong and add a picture.',
		aloneTitle: 'You connect on your own',
		aloneText: 'Sometimes nobody is at the computer. You see how it is doing and connect, and nobody has to click Allow.',
		hoursTitle: 'They know when',
		hoursText: 'The app tells people at which hours you may connect without asking them first.',
		sponsoredBy: 'Sponsored by',
		becomeSponsor: 'Become a sponsor',
		installTitle: 'It all runs on your server',
		dataText: 'NeoDesk is free and open source under the <a href="{{PREFIX}}/docs/project/license">AGPL-3.0</a>. It sends us no analytics, crash reports or <a href="{{PREFIX}}/docs/project/privacy">usage data</a>.',
		and: 'and',
		questionsTitle: 'Questions',
		installOn: 'Install on',
		docsPageHas: '<a href="{href}">The docs page</a> has every option.',
		copyCommands: 'Copy the {os} install commands',
		alt: {
			link: 'The quick support window in the console with a link to send, a field for an email address and a QR code',
			consent: 'NeoDesk Companion asks whether Mara Jensen from Fernhill IT may see the screen, with what Mara can do, and the buttons Allow and Decline',
			session: 'A remote session with a Windows computer in the browser, with the files of both computers next to it',
			tickets: 'The ticket list in the console with the status, the priority and who has each ticket',
			ticketForm: 'The form in NeoDesk Companion: the printer prints nothing, with a picture of the screen',
			device: 'A computer in the console with its CPU, memory and disk load and the button Connect',
			hours: 'NeoDesk Companion says that the support team can connect without asking, Monday to Friday from 8:00 to 18:00'
		}
	},
	de: {
		title: 'NeoDesk: kostenloser RustDesk-Server mit Web-Konsole',
		description: 'Kostenloser Open-Source-Server für RustDesk mit Web-Konsole: Geräteliste, Konten, Adressbuch, LDAP oder OIDC und Audit-Protokoll. Ohne Gerätelimit.',
		summary:
			'NeoDesk ist ein Remote-Desktop-Server, den du selbst betreibst. Er spricht das RustDesk-Protokoll, deshalb verbindet sich der normale RustDesk-Client mit ihm. Ein einziges Go-Binary stellt den ID-Server, das Relay, die Client-API und eine Web-Konsole für die Geräte bereit, die du betreust. NeoDesk ist Open Source unter der AGPL-3.0.',
		heroTitle: 'Dein eigener <span class="word">Remote-Desktop-Server</span>',
		install: 'Installieren',
		tryDemo: 'Demo testen',
		linkTitle: 'Du schickst einen Link',
		linkText: 'Jemand ruft an, weil etwas nicht geht. Du machst einen Link und schickst ihn per Mail. Er funktioniert nur einmal.',
		allowTitle: 'Dein Gegenüber stimmt zu',
		allowText: 'Die Person öffnet deinen Link und sieht, wer fragt. Sie hakt an, was du darfst, und installiert wird dabei nichts.',
		sessionTitle: 'Jetzt teilt ihr euch einen&nbsp;Bildschirm',
		sessionText: 'Du bedienst Maus und Tastatur, ihr könnt chatten und euch Dateien schicken. Das geht im Browser und mit der RustDesk-App, die du schon hast.',
		ticketsTitle: 'Du behältst den Überblick',
		ticketsText: 'Alle Tickets landen an einem Ort. So weißt du, was offen ist und wer sich darum kümmert.',
		writeTitle: 'Dein Gegenüber schreibt dir',
		writeText: 'Wenn ihr beide wollt, bleibt die App auf dem Computer. Beim nächsten Mal reichen ein kurzer Text und ein Bild vom Bildschirm.',
		aloneTitle: 'Du verbindest dich allein',
		aloneText: 'Manchmal sitzt niemand am Computer. Du siehst, wie es ihm geht, und verbindest dich, ohne dass jemand zustimmen muss.',
		hoursTitle: 'Dein Gegenüber weiß, wann',
		hoursText: 'In der App steht, zu welchen Zeiten du dich verbinden darfst, ohne vorher zu fragen.',
		sponsoredBy: 'Gesponsert von',
		becomeSponsor: 'Sponsor werden',
		installTitle: 'Alles läuft auf deinem Server',
		dataText: 'NeoDesk ist kostenlos und Open Source unter der <a href="{{PREFIX}}/docs/project/license">AGPL-3.0</a>. Es schickt uns keine Analysedaten, Absturzberichte oder <a href="{{PREFIX}}/docs/project/privacy">Nutzungsdaten</a>.',
		and: 'und',
		questionsTitle: 'Fragen und Antworten',
		installOn: 'Installieren auf',
		docsPageHas: '<a href="{href}">Auf der Doku-Seite</a> stehen alle Optionen.',
		copyCommands: 'Die Installationsbefehle für {os} kopieren',
		alt: {
			link: 'Das Fenster Quick support in der Konsole mit einem Link zum Verschicken, einem Feld für eine E-Mail-Adresse und einem QR-Code',
			consent: 'NeoDesk Companion fragt, ob Mara Jensen von Fernhill IT den Bildschirm sehen darf, und zeigt, was Mara dann kann, mit den Schaltflächen Allow und Decline',
			session: 'Eine Sitzung mit einem Windows-Computer im Browser, daneben die Dateien beider Computer',
			tickets: 'Die Ticketliste in der Konsole mit Status, Priorität und wer sich um jedes Ticket kümmert',
			ticketForm: 'Das Formular in NeoDesk Companion: Der Drucker druckt nichts, dazu ein Bild vom Bildschirm',
			device: 'Ein Computer in der Konsole mit der Auslastung von CPU, Speicher und Festplatte und der Schaltfläche Connect',
			hours: 'NeoDesk Companion sagt, dass das Support-Team sich ohne Nachfrage verbinden kann, Montag bis Freitag von 8 bis 18 Uhr'
		}
	}
};

const KEYS = (Object.keys(HOME.en) as (keyof HomeStrings)[]).filter((k) => k !== 'summary');

/** The home page strings a language still lacks; empty when it has them all. */
export function missingHomeStrings(code: string): string[] {
	const have = HOME[code] ?? {};
	const missing: string[] = KEYS.filter((k) => !have[k]).map((k) => `home.${k}`);
	for (const name of Object.keys(HOME.en.alt!) as HomeShotName[]) if (have.alt && !have.alt[name]) missing.push(`home.alt.${name}`);
	if (code !== 'en' && !have.summary) missing.push('home.summary');
	return missing;
}

/** The home page strings of a language. Only call it for a language that has them all. */
export const homeStringsOf = (code: string) => ({ ...HOME.en, ...HOME[code] }) as HomeStrings;
