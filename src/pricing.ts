// The pricing page, /pricing/ and /de/pricing/. NeoDesk is free and has no paid version
// (content/docs/project/license.md, Price and support), so the page is a joke with true
// facts in it: three plans that cost 0 €, 0.00 € and 0.0000 € and hold the same NeoDesk,
// a comparison table where every plan has every row, a calculator whose sum is zero at
// any size, and short answers. Whatever it says about NeoDesk has to stay true; the
// plans' only difference is the number of decimal places.
//
// The page is static. Monthly and Yearly are two radio buttons the styles read
// (src/pricing.css). The calculator is hidden until its script runs.
import { formatNumber } from './format.ts';
import { localeOf, fill } from './i18n.ts';
import { iconSvg } from './icons.ts';
import { esc } from './html.ts';

/** The plans in their order, each with the decimal places of its price and the brand colour of its number */
export const PLANS = [
	{ id: 'hobby', decimals: 0, colour: 'blue' },
	{ id: 'business', decimals: 2, colour: 'lime' },
	{ id: 'enterprise', decimals: 4, colour: 'teal' }
] as const;
export type PlanId = (typeof PLANS)[number]['id'];

/** The device counts the calculator's slider stops at */
export const DEVICE_STOPS = [1, 2, 3, 5, 10, 15, 25, 50, 100, 150, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
/** Where the slider starts: 250 devices */
const START = DEVICE_STOPS.indexOf(250);
/** The calculator's plan for a number of devices: the largest each plan is "for" */
const HOBBY_MAX = 25;
const BUSINESS_MAX = 1000;
export const planFor = (devices: number): PlanId => (devices <= HOBBY_MAX ? 'hobby' : devices <= BUSINESS_MAX ? 'business' : 'enterprise');

/**
 * A plan's price in the page's language: "0 €", "0.00 €" and "0.0000 €" in English, with a
 * comma in German. The amount is zero for every plan; only the decimal places differ. The
 * space before the sign does not break.
 */
export function priceOf(plan: PlanId, code: string) {
	const { decimals } = PLANS.find((p) => p.id === plan)!;
	return `${formatNumber(0, code, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} €`;
}

interface PlanStrings {
	name: string;
	/** Who the plan is for */
	text: string;
	/** Three lines; {price} is the plan's own price */
	has: string[];
	/** The plan's link to the install pages */
	install: string;
}

export interface PricingStrings {
	/** The h1, and the name in the footer */
	title: string;
	/** <title>, at most 60 characters */
	pageTitle: string;
	/** The meta description, at most 155 characters */
	description: string;
	lead: string;
	billing: string;
	monthly: string;
	yearly: string;
	/** Shown while Yearly is chosen */
	yearlyNote: string;
	perMonth: string;
	perYear: string;
	/** The name of the part with the three plans, for screen readers */
	plansTitle: string;
	plans: Record<PlanId, PlanStrings>;
	sameLink: string;
	compareTitle: string;
	compareLead: string;
	feature: string;
	included: string;
	noLimit: string;
	/** What every plan has, a row each; a row with a value shows it in place of the check */
	rows: { text: string; value?: 'noLimit' }[];
	decimalsRow: string;
	salesRow: string;
	calcTitle: string;
	calcLead: string;
	devices: string;
	/** {n} is the number */
	deviceOne: string;
	deviceMany: string;
	/** {plan} is the plan's name */
	calcPlan: string;
	questionsTitle: string;
	/** HTML; {license}, {sponsor} and {support} are addresses */
	questions: { q: string; a: string }[];
	endTitle: string;
	endInstall: string;
	endDownload: string;
}

export const PRICING: Record<string, PricingStrings> = {
	en: {
		title: 'Pricing',
		pageTitle: 'NeoDesk pricing: 0 € on all three plans',
		description: 'NeoDesk is free and has no paid version. The page has three plans anyway: Hobby for 0 €, Business for 0.00 € and Enterprise for 0.0000 €.',
		lead: 'NeoDesk is free. There is no paid version, and every feature is in the release everyone gets. The three plans differ in their decimal places.',
		billing: 'Billing',
		monthly: 'Monthly',
		yearly: 'Yearly, two months free',
		yearlyNote: 'The other ten months are free too.',
		perMonth: 'a month',
		perYear: 'a year',
		plansTitle: 'Plans',
		plans: {
			hobby: {
				name: 'Hobby',
				text: 'For your own computers and the family\'s.',
				has: ['Every feature', 'No limit on devices or users', 'No account with us and no credit card'],
				install: 'Install'
			},
			business: {
				name: 'Business',
				text: 'For companies. Two decimal places, so it lines up in the spreadsheet.',
				has: ['Everything in Hobby', 'Nothing on top, Hobby already has it all', 'Sign-in with LDAP, OIDC or SAML, for {price} extra'],
				install: 'Install with two decimals'
			},
			enterprise: {
				name: 'Enterprise',
				text: 'For procurement. Four decimal places show how closely we calculated.',
				has: ['Everything in Business', 'Audit log, SCIM and SIEM forwarding, same as in Hobby', 'No call with sales before you see the price'],
				install: 'Skip the call and install'
			}
		},
		sameLink: 'All three links lead to the same install pages.',
		compareTitle: 'Compare the plans',
		compareLead: 'Every plan has every row. They differ in the last two.',
		feature: 'What you get',
		included: 'Included',
		noLimit: 'No limit',
		rows: [
			{ text: 'Devices', value: 'noLimit' },
			{ text: 'Users', value: 'noLimit' },
			{ text: 'Sign-in with LDAP, Active Directory, OIDC and SAML' },
			{ text: 'Provisioning with SCIM' },
			{ text: 'Two-factor sign-in and passkeys' },
			{ text: 'Organizations, roles and permissions' },
			{ text: 'Audit log and forwarding to a SIEM' },
			{ text: 'Wazuh integration' },
			{ text: 'Session recordings' },
			{ text: 'Tickets and help requests' },
			{ text: 'Your name, logo and colour on the apps' },
			{ text: 'Webhooks and API tokens' },
			{ text: 'Prometheus metrics' }
		],
		decimalsRow: 'Decimal places in the price',
		salesRow: 'Calls with sales',
		calcTitle: 'Price calculator',
		calcLead: 'Set the slider to the number of devices you look after.',
		devices: 'Devices',
		deviceOne: '{n} device',
		deviceMany: '{n} devices',
		calcPlan: 'Plan for this size: {plan}',
		questionsTitle: 'Questions',
		questions: [
			{
				q: 'What is the catch?',
				a: 'The license is the AGPL-3.0. If you change NeoDesk and run it as a network service, you make your changes available to the people who use that service. <a href="{license}">License</a> has the details.'
			},
			{ q: 'What does cost money?', a: 'The machine NeoDesk runs on. You bring that one, and your data stays on it.' },
			{ q: 'Is there a free trial?', a: 'Yes. It has no end date.' },
			{ q: 'Do you need my credit card?', a: 'No. This site has no field for one.' },
			{ q: 'Is VAT included?', a: 'Yes. 19% of 0 € is 0 €.' },
			{ q: 'Can I pay anyway?', a: 'Yes. <a href="{sponsor}" rel="noopener">Sponsor the project on GitHub</a>, or ask for <a href="{support}">paid support</a> and help with a setup.' },
			{ q: 'Why three plans?', a: 'Pricing pages have three. They are the same NeoDesk three times, and the only difference is the number of zeros.' }
		],
		endTitle: 'Pick any plan',
		endInstall: 'Install NeoDesk',
		endDownload: 'Download the apps'
	},
	de: {
		title: 'Preise',
		pageTitle: 'NeoDesk-Preise: 0 € in allen drei Tarifen',
		description: 'NeoDesk ist kostenlos, eine bezahlte Version gibt es nicht. Drei Tarife gibt es trotzdem: Hobby für 0 €, Business für 0,00 €, Enterprise für 0,0000 €.',
		lead: 'NeoDesk ist kostenlos. Es gibt keine bezahlte Version, und jede Funktion steckt in dem Release, das alle bekommen. Die drei Tarife unterscheiden sich in den Nachkommastellen.',
		billing: 'Abrechnung',
		monthly: 'Monatlich',
		yearly: 'Jährlich, zwei Monate gratis',
		yearlyNote: 'Die anderen zehn Monate sind auch gratis.',
		perMonth: 'pro Monat',
		perYear: 'pro Jahr',
		plansTitle: 'Tarife',
		plans: {
			hobby: {
				name: 'Hobby',
				text: 'Für deine eigenen Computer und die der Familie.',
				has: ['Jede Funktion', 'Kein Limit für Geräte oder Benutzer', 'Kein Konto bei uns und keine Kreditkarte'],
				install: 'Installieren'
			},
			business: {
				name: 'Business',
				text: 'Für Unternehmen. Zwei Nachkommastellen, damit es in der Tabelle sauber untereinander steht.',
				has: ['Alles aus Hobby', 'Nichts obendrauf, Hobby hat schon alles', 'Anmeldung über LDAP, OIDC oder SAML, für {price} Aufpreis'],
				install: 'Mit zwei Nachkommastellen installieren'
			},
			enterprise: {
				name: 'Enterprise',
				text: 'Für den Einkauf. Vier Nachkommastellen zeigen, wie knapp wir kalkuliert haben.',
				has: ['Alles aus Business', 'Audit-Protokoll, SCIM und SIEM-Weiterleitung, wie in Hobby', 'Kein Gespräch mit dem Vertrieb, bevor du den Preis siehst'],
				install: 'Gespräch überspringen und installieren'
			}
		},
		sameLink: 'Alle drei Links führen zu denselben Installationsseiten.',
		compareTitle: 'Tarife vergleichen',
		compareLead: 'Jeder Tarif hat jede Zeile. Sie unterscheiden sich in den letzten beiden.',
		feature: 'Was du bekommst',
		included: 'Enthalten',
		noLimit: 'Kein Limit',
		rows: [
			{ text: 'Geräte', value: 'noLimit' },
			{ text: 'Benutzer', value: 'noLimit' },
			{ text: 'Anmeldung über LDAP, Active Directory, OIDC und SAML' },
			{ text: 'Bereitstellung mit SCIM' },
			{ text: 'Zwei-Faktor-Anmeldung und Passkeys' },
			{ text: 'Organisationen, Rollen und Berechtigungen' },
			{ text: 'Audit-Protokoll und Weiterleitung an ein SIEM' },
			{ text: 'Wazuh-Integration' },
			{ text: 'Sitzungsaufzeichnungen' },
			{ text: 'Tickets und Hilfeanfragen' },
			{ text: 'Dein Name, dein Logo und deine Farbe in den Apps' },
			{ text: 'Webhooks und API-Tokens' },
			{ text: 'Metriken für Prometheus' }
		],
		decimalsRow: 'Nachkommastellen im Preis',
		salesRow: 'Gespräche mit dem Vertrieb',
		calcTitle: 'Preisrechner',
		calcLead: 'Stell den Regler auf die Zahl der Geräte, die du betreust.',
		devices: 'Geräte',
		deviceOne: '{n} Gerät',
		deviceMany: '{n} Geräte',
		calcPlan: 'Tarif für diese Größe: {plan}',
		questionsTitle: 'Fragen',
		questions: [
			{
				q: 'Wo ist der Haken?',
				a: 'Die Lizenz ist die AGPL-3.0. Wenn du NeoDesk änderst und als Netzwerkdienst betreibst, stellst du deine Änderungen den Menschen bereit, die diesen Dienst nutzen. Mehr steht auf der Seite <a href="{license}">Lizenz</a>.'
			},
			{ q: 'Was kostet dann Geld?', a: 'Die Maschine, auf der NeoDesk läuft. Die bringst du mit, und deine Daten bleiben darauf.' },
			{ q: 'Gibt es eine kostenlose Testphase?', a: 'Ja. Sie hat kein Enddatum.' },
			{ q: 'Braucht ihr meine Kreditkarte?', a: 'Nein. Diese Website hat kein Feld dafür.' },
			{ q: 'Ist die Mehrwertsteuer enthalten?', a: 'Ja. 19 % von 0 € sind 0 €.' },
			{ q: 'Kann ich trotzdem zahlen?', a: 'Ja. <a href="{sponsor}" rel="noopener">Unterstütze das Projekt auf GitHub</a> oder frag nach <a href="{support}">bezahltem Support</a> und Hilfe bei der Einrichtung.' },
			{ q: 'Warum drei Tarife?', a: 'Preisseiten haben drei. Es ist dreimal dasselbe NeoDesk, und der einzige Unterschied ist die Zahl der Nullen.' }
		],
		endTitle: 'Nimm irgendeinen Tarif',
		endInstall: 'NeoDesk installieren',
		endDownload: 'Apps herunterladen'
	}
};

/** Where the page's links lead, in the page's language */
export interface PricingLinks {
	/** The docs' Getting started section */
	install: string;
	download: string;
	/** The docs' License page */
	license: string;
	/** Paid support on the Support page */
	support: string;
	/** GitHub Sponsors */
	sponsor: string;
}

/**
 * The calculator's script: the slider's position is a device count of DEVICE_STOPS, the
 * plan follows from the count as planFor says, and the sum is that plan's zero. The
 * numbers are written in the page's Formats locale.
 */
function calcScript() {
	return `<script>
(function () {
  var box = document.getElementById('pr-calc');
  var range = document.getElementById('pr-devices');
  if (!box || !range || !window.Intl) return;
  var stops = ${JSON.stringify(DEVICE_STOPS)};
  var plans = JSON.parse(box.getAttribute('data-plans'));
  var format = new Intl.NumberFormat(box.getAttribute('data-format'));
  var sum = document.getElementById('pr-sum');
  var plan = document.getElementById('pr-calc-plan');
  function show() {
    var n = stops[Number(range.value)];
    var p = n <= ${HOBBY_MAX} ? plans[0] : n <= ${BUSINESS_MAX} ? plans[1] : plans[2];
    var count = box.getAttribute(n === 1 ? 'data-one' : 'data-many').replace('{n}', format.format(n));
    range.setAttribute('aria-valuetext', count);
    sum.textContent = count + ' \\u00d7 ' + p.price + ' = ' + p.price;
    sum.className = 'pr-sum pr-' + p.colour;
    plan.textContent = box.getAttribute('data-plan').replace('{plan}', p.name);
  }
  range.addEventListener('input', show);
  show();
  box.hidden = false;
})();
</script>`;
}

/** The page's content: the plans, the comparison, the calculator, the questions and the way on. */
export function pricingMain(code: string, links: PricingLinks) {
	const d = PRICING[code] ?? PRICING.en;
	const check = `<span class="pr-check">${iconSvg('check')}<span class="vh">${esc(d.included)}</span></span>`;
	const zero = (decimals: number) => formatNumber(0, code, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

	const plans = PLANS.map((plan) => {
		const s = d.plans[plan.id];
		const price = priceOf(plan.id, code);
		return `        <section class="pr-plan" aria-labelledby="pr-${plan.id}">
          <h2 id="pr-${plan.id}">${esc(s.name)}</h2>
          <p class="pr-price pr-${plan.colour}">${price} <span class="pr-per pr-monthly">${esc(d.perMonth)}</span><span class="pr-per pr-yearly">${esc(d.perYear)}</span></p>
          <p class="pr-for">${esc(s.text)}</p>
          <ul class="pr-has">
${s.has.map((x) => `            <li>${iconSvg('check')}<span>${esc(fill(x, { price }))}</span></li>`).join('\n')}
          </ul>
          <a class="pr-pick" href="${esc(links.install)}">${esc(s.install)}</a>
        </section>`;
	}).join('\n');

	const cells = (text: string, value: (plan: (typeof PLANS)[number]) => string) => `          <tr><th scope="row">${esc(text)}</th>${PLANS.map((p) => `<td>${value(p)}</td>`).join('')}</tr>`;
	const table = `      <div class="table-wrap">
        <table class="pr-table" aria-labelledby="pr-compare-title">
          <thead><tr><th scope="col">${esc(d.feature)}</th>${PLANS.map((p) => `<th scope="col">${esc(d.plans[p.id].name)}</th>`).join('')}</tr></thead>
          <tbody>
${d.rows.map((r) => cells(r.text, () => (r.value ? esc(d[r.value]) : check))).join('\n')}
${cells(d.decimalsRow, (p) => `<b class="pr-${p.colour}">${p.decimals}</b>`)}
${cells(d.salesRow, (p) => `<b class="pr-${p.colour}">${zero(p.decimals)}</b>`)}
          </tbody>
        </table>
      </div>`;

	const calcPlans = PLANS.map((p) => ({ name: d.plans[p.id].name, price: priceOf(p.id, code), colour: p.colour }));
	const calc = `    <section class="pr-calc" id="pr-calc" aria-labelledby="pr-calc-title" hidden data-format="${esc(localeOf(code).formats)}" data-one="${esc(d.deviceOne)}" data-many="${esc(d.deviceMany)}" data-plan="${esc(d.calcPlan)}" data-plans="${esc(JSON.stringify(calcPlans))}">
      <h2 id="pr-calc-title">${esc(d.calcTitle)}</h2>
      <p class="pr-lead">${esc(d.calcLead)}</p>
      <div class="pr-calc-row">
        <div class="pr-slider">
          <label for="pr-devices">${esc(d.devices)}</label>
          <input type="range" id="pr-devices" min="0" max="${DEVICE_STOPS.length - 1}" step="1" value="${START}">
        </div>
        <div class="pr-result">
          <output class="pr-sum" id="pr-sum" for="pr-devices"></output>
          <p class="pr-calc-plan" id="pr-calc-plan"></p>
        </div>
      </div>
    </section>
${calcScript()}`;

	const questions = d.questions.map((x) => `        <div class="pr-q"><h3>${esc(x.q)}</h3><p>${fill(x.a, { license: links.license, sponsor: links.sponsor, support: links.support })}</p></div>`).join('\n');

	return `    <div class="pr">
    <div class="pr-hero">
      <h1 class="display">${esc(d.title)}</h1>
      <p class="lead">${esc(d.lead)}</p>
    </div>
    <section class="pr-offer" aria-label="${esc(d.plansTitle)}">
      <fieldset class="pr-billing">
        <legend>${esc(d.billing)}</legend>
        <label><input type="radio" name="pr-billing" id="pr-bill-monthly" checked> ${esc(d.monthly)}</label>
        <label><input type="radio" name="pr-billing" id="pr-bill-yearly"> ${esc(d.yearly)}</label>
        <p class="pr-yearly-note pr-yearly" role="status">${esc(d.yearlyNote)}</p>
      </fieldset>
      <div class="pr-plans">
${plans}
      </div>
      <p class="pr-same">${esc(d.sameLink)}</p>
    </section>
    <section class="pr-compare">
      <h2 id="pr-compare-title">${esc(d.compareTitle)}</h2>
      <p class="pr-lead">${esc(d.compareLead)}</p>
${table}
    </section>
${calc}
    <section class="pr-questions" aria-labelledby="pr-questions-title">
      <h2 id="pr-questions-title">${esc(d.questionsTitle)}</h2>
      <div class="pr-qs">
${questions}
      </div>
    </section>
    <section class="pr-end" aria-labelledby="pr-end-title">
      <h2 id="pr-end-title">${esc(d.endTitle)}</h2>
      <div class="pr-end-links"><a class="pr-btn" href="${esc(links.install)}">${esc(d.endInstall)}</a><a href="${esc(links.download)}">${esc(d.endDownload)}</a></div>
    </section>
    </div>`;
}
