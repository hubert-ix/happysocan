/**
 * App-wide settings. Change the name here and it updates the header,
 * the login page and every browser tab title.
 * The first word of the name is shown in bold in the header.
 */
export const APP_NAME = 'Happy Stats';

/** Number of entries shown in each dashboard card. */
export const DASHBOARD_TOP = 5;

/** "Works" -> "Works | Happy Stats"; no argument -> "Happy Stats". */
export function pageTitle(title) {
	return title ? `${title} | ${APP_NAME}` : APP_NAME;
}
