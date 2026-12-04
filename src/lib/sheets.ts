import { WEDDING } from '../config/wedding';

/**
 * Sends a row to the Google Apps Script web app.
 * Uses a form-encoded body + no-cors so the browser does not need a CORS preflight;
 * the response is opaque, so a resolved promise means "sent".
 */
export async function submitToSheet(
  sheet: 'RSVP' | 'WISHES',
  data: Record<string, string>,
): Promise<void> {
  if (!WEDDING.scriptUrl) {
    throw new Error('Google Apps Script URL is not configured.');
  }
  const body = new URLSearchParams({
    sheet,
    ...data,
    pageUrl: window.location.href,
    userAgent: navigator.userAgent,
  });
  await fetch(WEDDING.scriptUrl, { method: 'POST', mode: 'no-cors', body });
}
