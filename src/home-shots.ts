// The pictures of the home page. The app's are parts of the docs' screenshots
// (content/screenshots), cut out at build time, so they follow a new screenshot. The
// console's are files of their own in content/home, which shots/home.ts takes.
// src/home.html places one with {{shot:name}}. The two pictures of a step have the same
// proportions; a new one with other proportions needs a new box here.

export interface HomeShot {
	/** The file without its theme: "<file>-light.png" and "<file>-dark.png" */
	file: string;
	/** The part of it to show, in its pixels: left, top, width, height */
	box?: [number, number, number, number];
	/** How wide the page shows it, for the browser to pick a file; half the page without it */
	sizes?: string;
}

export const HOME_SHOTS = {
	link: { file: 'content/home/link' },
	consent: { file: 'content/screenshots/quick-support-consent-app', box: [0, 0, 960, 1280] },
	session: { file: 'content/home/session', sizes: '(min-width: 1512px) 1400px, (min-width: 900px) 92vw, 660px' },
	tickets: { file: 'content/home/tickets' },
	ticketForm: { file: 'content/screenshots/companion-ticket-form', box: [0, 0, 880, 1162] },
	device: { file: 'content/home/device' },
	hours: { file: 'content/screenshots/companion-unattended' }
} satisfies Record<string, HomeShot>;

export type HomeShotName = keyof typeof HOME_SHOTS;
