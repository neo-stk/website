// The words of the home page in each language. src/home.html holds the layout, the
// styles and the script, and names each of these with {{t:key}}; a key that is not here,
// such as copy, comes from src/i18n.ts. A value is HTML: it may hold markup such as
// <span class="blue">, and must escape & and < itself. Links into the site start with
// {{PREFIX}}, which becomes /de for German.
//
// A language that has docs pages needs every key here, or the build fails.

export interface HomeStrings {
	/** <title>, at most 60 characters */
	title: string;
	/** The meta description, at most 155 characters */
	description: string;
	/** The description in the home page's structured data; English uses config.summary */
	summary?: string;
	heroTitle: string;
	heroLead: string;
	install: string;
	/** The link next to Install, to the download page */
	downloadClient: string;
	readDocs: string;
	/** The link to the public demo console, demo.neode.sk; its sign-in page gives the account */
	tryDemo: string;
	/** The label in front of the sponsors' logos (src/sponsors.ts) */
	sponsoredBy: string;
	/** The box after the logos, a link to GitHub Sponsors */
	becomeSponsor: string;
	markLabel: string;
	serverTitle: string;
	serverLead: string;
	/** {{CLIENT_PORTS}} is the list of ports from the ports page */
	clientPorts: string;
	/** Joins the last two ports of that list */
	and: string;
	clientTitle: string;
	clientLead: string;
	clientBody: string;
	overviewAlt: string;
	/** The hero's three screenshots */
	heroConsoleAlt: string;
	heroClientAlt: string;
	heroCompanionAlt: string;
	/** NeoDesk Companion: what it is, three facts, the link to its docs page and its screenshot */
	companionTitle: string;
	companionLead: string;
	factQuickSupport: string;
	factInstalled: string;
	factBranding: string;
	companionDocs: string;
	companionAlt: string;
	consoleTitle: string;
	consoleLead: string;
	devicesAlt: string;
	detailTitle: string;
	detailLead: string;
	factApproval: string;
	factAudit: string;
	factSignIn: string;
	factWazuh: string;
	detailAlt: string;
	dataTitle: string;
	dataLead: string;
	/** The heading over the short answers (src/answers.ts) */
	questionsTitle: string;
	/** The install tabs, built from src/install.ts; {os} is the tab's name, {href} the docs page */
	installOn: string;
	docsPageHas: string;
	copyCommands: string;
}

export const HOME: Record<string, Partial<HomeStrings>> = {
	en: {
		title: 'NeoDesk: free RustDesk server with a web console',
		description: 'A free, open-source RustDesk server with a web console: device list, accounts, address book, LDAP or OIDC sign-in and an audit log. No device limit.',
		heroTitle: 'Your <span class="blue">own</span> remote desktop server',
		heroLead: 'A RustDesk-compatible server written in Go, with a web console for the devices you look after.',
		install: 'Install',
		downloadClient: 'Download the client',
		readDocs: 'Read the docs',
		tryDemo: 'Try the demo',
		sponsoredBy: 'Sponsored by',
		becomeSponsor: 'Become a sponsor',
		markLabel: 'The NeoDesk mark: a square for your server and a circle for the RustDesk client, overlapping where they share the console',
		serverTitle: 'One binary on <span class="blue">your server</span>',
		serverLead: 'RustDesk\'s server is two programs, hbbs and hbbr. NeoDesk is one Go binary that does both and serves the web console.',
		clientPorts: 'RustDesk clients connect on {{CLIENT_PORTS}}. The <a class="teal" href="{{PREFIX}}/docs/operations/ports/">ports page</a> in the docs lists every port.',
		and: 'and',
		clientTitle: 'Works with the <span class="lime">RustDesk client</span>',
		clientLead: 'The stock RustDesk client works for remote sessions. It needs four values: ID server, relay server, API server and key.',
		clientBody: 'The console\'s overview shows them with copy buttons and a QR code. Pairing, hardware inventory and branding need NeoDesk\'s own apps.',
		heroConsoleAlt: 'The device list of the NeoDesk web console: folders and groups, and a table of devices with ID, hostname, platform, last seen and status',
		heroClientAlt: 'NeoDesk Desktop: this computer\'s ID and one-time password, and a list of recent computers to connect to',
		heroCompanionAlt: 'NeoDesk Companion with Get help open: a field for the code or link from the support team, and Messages and My tickets at the top',
		companionTitle: 'An app for the <span class="lime">people you help</span>',
		companionLead: 'NeoDesk Companion goes on the computers you support. The person there gets help, writes to your team and opens tickets.',
		factQuickSupport: '<b>Quick support:</b> runs once from a link, without installing.',
		factInstalled: '<b>Installed:</b> joins your server and takes its updates from it.',
		factBranding: '<b>Your branding:</b> it shows your name, logo and colour.',
		companionDocs: 'How the Companion works',
		companionAlt: 'NeoDesk Companion with Get help open: a field for the code or link from the support team, a link to write a message, and Messages with one new message and My tickets at the top',
		overviewAlt: 'The Client setup section of the console overview: the client server address, then the ID server, relay server, API server and key, each with a copy button, and the Show QR button',
		consoleTitle: 'Every device in <span class="teal">one list</span>',
		consoleLead: 'Search by ID, name, user or platform. Sort devices into folders, groups and tags.',
		devicesAlt: 'The device list in the NeoDesk web console: folders and groups on the left, and a table of devices with ID, hostname, platform, last seen, status and tags',
		detailTitle: 'Open a device and <span class="teal">connect</span>',
		detailLead: 'Open a device to see what it is and what it is doing, then connect.',
		factApproval: '<b>Approval first:</b> in managed mode, new clients wait until someone approves them.',
		factAudit: '<b>Audit log</b> of what people do in the console.',
		factSignIn: '<b>Sign-in</b> with LDAP, Active Directory or OIDC.',
		factWazuh: '<b>Wazuh integration:</b> NeoDesk sends its events to Wazuh, and each device shows its Wazuh agent and alerts.',
		detailAlt: 'A device opened in the console: its current load and identity, with tabs for hardware, metrics, live data, tags and notes, and actions, and a Connect button',
		dataTitle: 'Your data stays on <span class="blue">your server</span>',
		dataLead: 'NeoDesk sends no analytics, crash reports or usage data. The code is AGPL-3.0. Read the <a class="teal" href="{{PREFIX}}/docs/project/privacy">privacy notes</a> and the <a class="teal" href="{{PREFIX}}/docs/project/license">license</a>.',
		questionsTitle: 'Questions',
		installOn: 'Install on',
		docsPageHas: '<a class="teal" href="{href}">The docs page</a> has every option.',
		copyCommands: 'Copy the {os} install commands'
	},
	de: {
		title: 'NeoDesk: kostenloser RustDesk-Server mit Web-Konsole',
		description: 'Kostenloser Open-Source-Server für RustDesk mit Web-Konsole: Geräteliste, Konten, Adressbuch, LDAP oder OIDC und Audit-Protokoll. Ohne Gerätelimit.',
		summary:
			'NeoDesk ist ein Remote-Desktop-Server, den du selbst betreibst. Er spricht das RustDesk-Protokoll, deshalb verbindet sich der normale RustDesk-Client mit ihm. Ein einziges Go-Binary stellt den ID-Server, das Relay, die Client-API und eine Web-Konsole für die Geräte bereit, die du betreust. NeoDesk ist Open Source unter der AGPL-3.0.',
		heroTitle: 'Dein <span class="blue">eigener</span> Remote-Desktop-Server',
		heroLead: 'Ein RustDesk-kompatibler Server in Go, mit einer Web-Konsole für die Geräte, die du betreust.',
		install: 'Installieren',
		downloadClient: 'Client herunterladen',
		readDocs: 'Zur Doku',
		tryDemo: 'Demo ausprobieren',
		sponsoredBy: 'Gesponsert von',
		becomeSponsor: 'Sponsor werden',
		markLabel: 'Das NeoDesk-Zeichen: ein Quadrat für deinen Server und ein Kreis für den RustDesk-Client. Wo sie sich überlappen, teilen sie sich die Konsole.',
		serverTitle: 'Ein Binary auf <span class="blue">deinem Server</span>',
		serverLead: 'Der Server von RustDesk sind zwei Programme, hbbs und hbbr. NeoDesk ist ein Go-Binary, das beides erledigt und die Web-Konsole ausliefert.',
		clientPorts: 'RustDesk-Clients verbinden sich über die Ports {{CLIENT_PORTS}}. Alle Ports stehen auf der <a class="teal" href="{{PREFIX}}/docs/operations/ports/">Seite Ports</a> in der Doku.',
		and: 'und',
		clientTitle: 'Funktioniert mit dem <span class="lime">RustDesk-Client</span>',
		clientLead: 'Für Remote-Sitzungen reicht der normale RustDesk-Client. Er braucht vier Werte: ID-Server, Relay-Server, API-Server und Schlüssel.',
		clientBody: 'Die Übersicht der Konsole zeigt sie mit Schaltflächen zum Kopieren und als QR-Code. Koppeln, Hardware-Inventar und Branding brauchen die eigenen Apps von NeoDesk.',
		heroConsoleAlt: 'Die Geräteliste der NeoDesk-Web-Konsole: Ordner und Gruppen und eine Tabelle der Geräte mit ID, Hostname, Plattform, zuletzt gesehen und Status',
		heroClientAlt: 'NeoDesk Desktop: ID und Einmalpasswort dieses Computers und eine Liste der letzten Computer zum Verbinden',
		heroCompanionAlt: 'NeoDesk Companion mit geöffnetem Get help: ein Feld für den Code oder Link vom Support-Team, oben Messages und My tickets',
		companionTitle: 'Eine App für die <span class="lime">Menschen, denen du hilfst</span>',
		companionLead: 'NeoDesk Companion kommt auf die Computer, die du betreust. Wer dort sitzt, holt sich Hilfe, schreibt deinem Team und eröffnet Tickets.',
		factQuickSupport: '<b>Schnellhilfe:</b> läuft einmal über einen Link, ohne Installation.',
		factInstalled: '<b>Installiert:</b> tritt deinem Server bei und holt seine Updates von dort.',
		factBranding: '<b>Dein Branding:</b> zeigt deinen Namen, dein Logo und deine Farbe.',
		companionDocs: 'So funktioniert der Companion',
		companionAlt: 'NeoDesk Companion mit geöffnetem Get help: ein Feld für den Code oder Link vom Support-Team, ein Link zum Schreiben einer Nachricht, oben Messages mit einer neuen Nachricht und My tickets',
		overviewAlt: 'Der Bereich Client-Einrichtung auf der Übersicht der Konsole: die Serveradresse für die Clients, darunter ID-Server, Relay-Server, API-Server und Schlüssel, jeder mit einer Schaltfläche zum Kopieren, und die Schaltfläche für den QR-Code',
		consoleTitle: 'Alle Geräte in <span class="teal">einer Liste</span>',
		consoleLead: 'Suche nach ID, Name, Benutzer oder Plattform. Sortiere Geräte in Ordner, Gruppen und Tags.',
		devicesAlt: 'Die Geräteliste in der Web-Konsole von NeoDesk: links Ordner und Gruppen, daneben eine Tabelle der Geräte mit ID, Hostname, Plattform, zuletzt gesehen, Status und Tags',
		detailTitle: 'Gerät öffnen und <span class="teal">verbinden</span>',
		detailLead: 'Öffne ein Gerät, sieh nach, was es ist und was es gerade tut, und verbinde dich.',
		factApproval: '<b>Erst freigeben:</b> Im Modus „Verwaltet“ warten neue Clients, bis jemand sie genehmigt.',
		factAudit: '<b>Audit-Protokoll</b> über alles, was Benutzer in der Konsole tun.',
		factSignIn: '<b>Anmeldung</b> über LDAP, Active Directory oder OIDC.',
		factWazuh: '<b>Wazuh-Integration:</b> NeoDesk sendet seine Ereignisse an Wazuh, und jedes Gerät zeigt seinen Wazuh-Agenten und seine Alerts.',
		detailAlt: 'Ein Gerät in der Konsole: seine aktuelle Auslastung und Identität, mit Tabs für Hardware, Metriken, Live-Daten, Tags und Notizen sowie Aktionen, und die Schaltfläche Verbinden',
		dataTitle: 'Deine Daten bleiben auf <span class="blue">deinem Server</span>',
		dataLead: 'NeoDesk schickt keine Analysedaten, Absturzberichte oder Nutzungsdaten. Der Code steht unter der AGPL-3.0. Mehr dazu in den <a class="teal" href="{{PREFIX}}/docs/project/privacy">Hinweisen zum Datenschutz</a> und in der <a class="teal" href="{{PREFIX}}/docs/project/license">Lizenz</a>.',
		questionsTitle: 'Fragen und Antworten',
		installOn: 'Installieren auf',
		docsPageHas: '<a class="teal" href="{href}">Auf der Doku-Seite</a> stehen alle Optionen.',
		copyCommands: 'Die Installationsbefehle für {os} kopieren'
	}
};

const KEYS = (Object.keys(HOME.en) as (keyof HomeStrings)[]).filter((k) => k !== 'summary');

/** The home page strings a language still lacks; empty when it has them all. */
export function missingHomeStrings(code: string): string[] {
	const have = HOME[code] ?? {};
	const missing: string[] = KEYS.filter((k) => !have[k]).map((k) => `home.${k}`);
	if (code !== 'en' && !have.summary) missing.push('home.summary');
	return missing;
}

/** The home page strings of a language. Only call it for a language that has them all. */
export const homeStringsOf = (code: string) => ({ ...HOME.en, ...HOME[code] }) as HomeStrings;
