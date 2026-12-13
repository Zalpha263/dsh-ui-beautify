/**
 * dsh-ui-beautify — Host half.
 *
 * The browser half owns the appearance engine and UI; this half owns durable state,
 * the built-in/user theme library and the wallpaper files. Keeping the file layout
 * small and JSON-shaped makes the Host testable without a browser.
 */
export { apply, CONTRIBUTION, UiBeautifyService } from './host/service.js'
