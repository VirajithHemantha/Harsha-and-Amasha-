/**
 * Wedding Invitation – RSVP & Wishes → Google Sheets
 * Paste this whole file into Extensions > Apps Script (Code.gs) of your spreadsheet.
 * Sheets "RSVP" and "Wishes" (with headers) are created automatically.
 */

const SPREADSHEET_ID = '1mzwIKtc24J9V_wPF60awBdPHIkA-y67qIOajTO986ow';

const SHEETS = {
  RSVP: {
    name: 'RSVP',
    headers: ['Timestamp', 'Name', 'Phone', 'Attendance', 'Guests', 'Dietary Notes', 'Invited As', 'Page URL', 'Device'],
    widths: [160, 200, 140, 130, 70, 260, 200, 260, 260],
    textColumns: [3], // Phone – keep leading zeros / "+" as text
    row: function (p) {
      return [
        new Date(),
        p.name || '',
        p.phone || '',
        p.attendance || '',
        Number(p.guests) || 0,
        p.dietaryRestrictions || p.dietaryNotes || '',
        p.invitedAs || '',
        p.pageUrl || '',
        p.userAgent || '',
      ];
    },
  },
  WISHES: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Message', 'Page URL', 'Device'],
    widths: [160, 200, 450, 260, 260],
    textColumns: [],
    row: function (p) {
      return [new Date(), p.name || '', p.message || '', p.pageUrl || '', p.userAgent || ''];
    },
  },
};

// Accept older keys the site may still send
const SHEET_ALIASES = { RSVP: 'RSVP', WISH: 'WISHES', WISHES: 'WISHES' };

const HEADER_BG = '#b76e79';   // rose gold
const HEADER_FG = '#ffffff';
const BAND_BG = '#fbf3ea';     // champagne

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    const payload = parsePayload_(e);
    const key = SHEET_ALIASES[String(payload.sheet || '').toUpperCase()];
    if (!key) {
      return jsonResponse_({ ok: false, error: 'Invalid sheet. Use RSVP or WISHES.' });
    }

    const config = SHEETS[key];
    const sheet = getOrCreateSheet_(SpreadsheetApp.openById(SPREADSHEET_ID), config);
    const row = config.row(payload).map(sanitize_);
    sheet.appendRow(row);

    return jsonResponse_({ ok: true });
  } catch (error) {
    return jsonResponse_({ ok: false, error: String(error && error.message ? error.message : error) });
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

function doGet() {
  return jsonResponse_({ ok: true, message: 'Wedding form endpoint is running.' });
}

/** Optional: run once from the editor to create both sheets right away. */
function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SHEETS).forEach(function (k) { getOrCreateSheet_(ss, SHEETS[k]); });
}

function getOrCreateSheet_(ss, config) {
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  const firstCell = sheet.getRange(1, 1).getValue();
  if (sheet.getLastRow() === 0 || firstCell === '') {
    writeHeaders_(sheet, config);
  }
  return sheet;
}

function writeHeaders_(sheet, config) {
  const n = config.headers.length;
  const header = sheet.getRange(1, 1, 1, n);
  header
    .setValues([config.headers])
    .setFontWeight('bold')
    .setFontColor(HEADER_FG)
    .setBackground(HEADER_BG)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);

  config.widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });
  sheet.getRange(2, 1, Math.max(1, sheet.getMaxRows() - 1), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  config.textColumns.forEach(function (c) {
    sheet.getRange(2, c, Math.max(1, sheet.getMaxRows() - 1), 1).setNumberFormat('@');
  });

  // Soft champagne banding for readability
  const bandings = sheet.getBandings();
  if (bandings.length === 0) {
    sheet.getRange(1, 1, sheet.getMaxRows(), n)
      .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
      .setHeaderRowColor(HEADER_BG)
      .setFirstRowColor('#ffffff')
      .setSecondRowColor(BAND_BG);
  }

  // Remove the default 'Sheet1' if it is empty and unused
  const ss = sheet.getParent();
  const def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
}

/** Prevents formula injection (values starting with = + - @) while keeping the text. */
function sanitize_(value) {
  if (typeof value !== 'string') return value;
  const v = value.trim().slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function parsePayload_(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (Object.keys(params).length > 0) return params;

  const contents = e && e.postData && e.postData.contents ? e.postData.contents : '';
  if (!contents) return {};

  try {
    return JSON.parse(contents);
  } catch (_err) {
    return parseQueryString_(contents);
  }
}

function parseQueryString_(query) {
  const out = {};
  String(query).split('&').forEach(function (part) {
    if (!part) return;
    const idx = part.indexOf('=');
    const k = idx >= 0 ? part.slice(0, idx) : part;
    const v = idx >= 0 ? part.slice(idx + 1) : '';
    out[decodeURIComponent(k.replace(/\+/g, ' '))] = decodeURIComponent(v.replace(/\+/g, ' '));
  });
  return out;
}

function jsonResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
