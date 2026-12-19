/** Pages that open on an ink section and use the full width. */
const INK_PAGES = new Set(["/", "/how-it-works", "/build", "/lab", "/about"]);
/** Every other route of the app. An address outside both lists shows the 404 page, which is an ink page too. */
const APP_PAGES = /^\/(ipos|reports|upload|me)(\/|$)/;

export const isInkPage = (path: string): boolean => INK_PAGES.has(path) || !APP_PAGES.test(path);
