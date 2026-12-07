import { WEDDING } from '../config/wedding';

const SCRIPT_URL: string =
  (import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL as string | undefined)?.trim() || WEDDING.scriptUrl;

/**
 * Sends a row to the Google Apps Script web app.
 * The body is form-encoded (a "simple" request, so no CORS preflight). Apps Script answers
 * through a redirect that allows any origin, so we can read its JSON reply and surface errors
 * (e.g. a deployment that is not shared with "Anyone") instead of failing silently.
 */
export async function submitToSheet(
  sheet: 'RSVP' | 'WISHES',
  data: Record<string, string>,
): Promise<void> {
  if (!SCRIPT_URL) {
    throw new Error('Google Apps Script URL is not configured.');
  }
  const body = new URLSearchParams({
    sheet,
    ...data,
    pageUrl: window.location.href,
    userAgent: navigator.userAgent,
  });

  const res = await fetch(SCRIPT_URL, { method: 'POST', body, redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`Google Sheet endpoint returned HTTP ${res.status}`);
  }
  const text = await res.text();
  let reply: { ok?: boolean; error?: string } | null = null;
  try {
    reply = JSON.parse(text);
  } catch {
    throw new Error('Google Sheet endpoint did not return JSON. Check the web app deployment access.');
  }
  if (!reply || reply.ok !== true) {
    throw new Error(reply?.error || 'Google Sheet rejected the submission.');
  }
}
