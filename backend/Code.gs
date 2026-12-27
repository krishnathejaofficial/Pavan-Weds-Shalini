/**
 * Pavan Krishna & Shalini: Wedding website backend (ONE script for everything)
 * ----------------------------------------------------------------------------
 * Paste this whole file into Code.gs of your existing Apps Script project.
 *
 *  Main site (your existing Google Sheet, tabs Stats / Wishes / RSVP):
 *    GET            -> { blessCount, wishes }
 *    bless, wish, rsvp, adminVerify, adminGetRsvps, deleteWish, changePassword
 *
 *  Extras (kept in a SEPARATE private sheet, never in the link-shared one):
 *    GET ?action=giftConfig, open, giftIntent, giftPaid, giftCancel, adminDeleteGifts,
 *    adminRegisterInvites, adminGetInvites, adminGetGifts,
 *    adminGetGiftConfig, adminSaveGiftConfig, adminUpdateGift
 *
 * After pasting: select "setup" in the toolbar → Run → allow the permissions.
 * (Run setup again after every update: it also colours and arranges all the tabs.)
 * Then Deploy → Manage deployments → ✏️ → Version: New version → Deploy.
 */

// Your existing RSVP / blessings Google Sheet
const MAIN_SHEET_ID = '1u5Lji-c4r7syRDw3qC3GBGn1QW22MWjERFDyOz12AKQ';

// Private sheet for guest mobiles, emails and gift amounts. Leave empty: setup()
// creates "Pavan & Shalini · Wedding Extras (private)" in your Drive automatically.
const SHEET_ID = '';

const SALT = 'pavan-shalini-2027::';
const TZ = 'Asia/Kolkata';

// Hash of the current admin password ("pavanshalini"). Used until you change the
// password from Family Admin; after that the new hash is kept in Script Properties.
const DEFAULT_ADMIN_HASH = '405d4c5733d4aef8ecb9e63781895bc785dabee533ecbc117d10d108fadfbf95';

const MAIN_TABS = {
  stats: { title: 'Stats', headers: ['key', 'value'] },
  wishes: { title: 'Wishes', headers: ['Timestamp', 'Name', 'RelationOrCity', 'Message'] },
  rsvp: {
    title: 'RSVP',
    headers: ['Timestamp', 'GuestName', 'Phone', 'GuestCount', 'EventsAttending', 'TravelOrStayNote', 'SongRequest'],
  },
};

const MAX_WISHES_SHOWN = 300;

const TABS = {
  settings: { title: 'Extras_Settings', headers: ['Key', 'Value'] },
  invites: {
    title: 'Extras_Invites',
    headers: ['Invite ID', 'Name', 'Side', 'Language', 'Phone', 'Created', 'Opens', 'First Opened', 'Last Opened', 'Doors Opened'],
  },
  gifts: {
    title: 'Extras_Gifts',
    headers: ['Reference', 'Created', 'Side', 'Name', 'Mobile', 'Email', 'Amount', 'Message', 'Status', 'UTR / Txn ID', 'Paid Marked At', 'Received At', 'Thanked', 'Invite ID', 'Flag'],
  },
  // Every step of every payment, in order: QR requested → guest says paid → family confirms → email sent
  log: { title: 'Payment_Log', headers: ['Time', 'Reference', 'Side', 'Name', 'Amount', 'Event', 'Details'] },
  // Gifts removed from Family Admin are moved here (never lost), with who/when
  deleted: {
    title: 'Deleted_Gifts',
    headers: ['Reference', 'Created', 'Side', 'Name', 'Mobile', 'Email', 'Amount', 'Message', 'Status', 'UTR / Txn ID', 'Paid Marked At', 'Received At', 'Thanked', 'Invite ID', 'Flag', 'Deleted At', 'Reason'],
  },
};

const GIFT_STATUSES = ['Initiated', 'Paid (guest confirmed)', 'Received', 'Not received', 'Duplicate', 'Cancelled'];
const SETTING_KEYS = ['giftsEnabled', 'groomUpiId', 'groomPayee', 'brideUpiId', 'bridePayee', 'notifyEmail', 'guestEmailReceipt'];

/* ================= HTTP entry points ================= */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || '';
  try {
    if (action === 'giftConfig') return json_(Object.assign({ ok: true }, publicGiftConfig_()));
    if (!action || action === 'state') return json_({ ok: true, blessCount: getBlessCount_(), wishes: readWishes_() });
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Bad request' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    switch (body.action) {
      /* ---- Main site: guests ---- */
      case 'bless':
        return json_({ ok: true, blessCount: addBlessing_() });
      case 'wish':
        return json_(addWish_(body));
      case 'rsvp':
        return json_(addRsvp_(body));

      /* ---- Main site: Family Admin ---- */
      case 'adminVerify':
        return json_({ ok: true, valid: checkAdmin_(body.password) });
      case 'adminGetRsvps':
        requireAdmin_(body.password);
        return json_({ ok: true, rsvps: readRsvps_() });
      case 'deleteWish':
        requireAdmin_(body.password);
        return json_(deleteWish_(body));
      case 'changePassword':
        return json_(changePassword_(body));

      /* ---- Extras: guests ---- */
      case 'open':
        return json_(logOpen_(body));
      case 'giftIntent':
        return json_(giftIntent_(body));
      case 'giftPaid':
        return json_(giftPaid_(body));
      case 'giftCancel':
        return json_(giftCancel_(body));

      /* ---- Extras: Family Admin ---- */
      case 'adminRegisterInvites':
        requireAdmin_(body.password);
        return json_(registerInvites_(body.invites));
      case 'adminGetInvites':
        requireAdmin_(body.password);
        return json_({ ok: true, invites: readRows_('invites') });
      case 'adminGetGifts':
        requireAdmin_(body.password);
        return json_({ ok: true, gifts: readRows_('gifts'), sheetUrl: ss_().getUrl() });
      case 'adminGetGiftConfig':
        requireAdmin_(body.password);
        return json_({ ok: true, config: readSettings_() });
      case 'adminSaveGiftConfig':
        requireAdmin_(body.password);
        return json_(saveGiftConfig_(body.config || {}));
      case 'adminUpdateGift':
        requireAdmin_(body.password);
        return json_(updateGift_(body));
      case 'adminDeleteGifts':
        requireAdmin_(body.password);
        return json_(deleteGifts_(body));

      default:
        return json_({ ok: false, error: 'Unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (e2) {}
  }
}

/* ================= Admin password ================= */

function adminHash_() {
  return PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD_HASH') || DEFAULT_ADMIN_HASH;
}

// Returns true/false. Slows down guessing: 10 wrong tries locks checks for 10 minutes.
function checkAdmin_(password) {
  if (!password || typeof password !== 'string') return false;
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('adm_fails') || 0);
  if (fails >= 10) return false;
  const ok = sha256_(SALT + password) === adminHash_();
  if (!ok) cache.put('adm_fails', String(fails + 1), 600);
  return ok;
}

function requireAdmin_(password) {
  if (!checkAdmin_(password)) throw new Error('Unauthorized');
}

function changePassword_(b) {
  if (!checkAdmin_(b.currentPassword)) throw new Error('Current password is incorrect');
  const next = String(b.newPassword || '').trim();
  if (next.length < 6) throw new Error('New password must be at least 6 characters');
  PropertiesService.getScriptProperties().setProperty('ADMIN_PASSWORD_HASH', sha256_(SALT + next));
  return { ok: true };
}

/* ================= Main sheet: blessings, wishes, RSVP ================= */

function mainSs_() {
  return SpreadsheetApp.openById(MAIN_SHEET_ID);
}

function mainTab_(key) {
  const def = MAIN_TABS[key];
  const ss = mainSs_();
  let sh = ss.getSheetByName(def.title);
  if (!sh) {
    sh = ss.insertSheet(def.title);
    sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// Column number of a header in row 1 (falls back to the standard position)
function colOf_(sh, key, header) {
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const heads = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h).trim().toLowerCase();
  });
  const i = heads.indexOf(header.toLowerCase());
  return i !== -1 ? i + 1 : MAIN_TABS[key].headers.indexOf(header) + 1;
}

function statsRow_(sh, name) {
  const row = findRow_(sh, 1, name);
  if (row) return row;
  sh.appendRow([name, 0]);
  return sh.getLastRow();
}

function getBlessCount_() {
  const sh = mainTab_('stats');
  const row = findRow_(sh, 1, 'blessCount');
  return row ? Number(sh.getRange(row, 2).getValue()) || 0 : 0;
}

function addBlessing_() {
  const sh = mainTab_('stats');
  const row = statsRow_(sh, 'blessCount');
  const next = (Number(sh.getRange(row, 2).getValue()) || 0) + 1;
  sh.getRange(row, 2).setValue(next);
  return next;
}

function readWishes_() {
  const sh = mainTab_('wishes');
  const last = sh.getLastRow();
  if (last < 2) return [];
  const cT = colOf_(sh, 'wishes', 'Timestamp');
  const cN = colOf_(sh, 'wishes', 'Name');
  const cC = colOf_(sh, 'wishes', 'RelationOrCity');
  const cM = colOf_(sh, 'wishes', 'Message');
  const width = Math.max(cT, cN, cC, cM);
  const first = Math.max(2, last - MAX_WISHES_SHOWN + 1);
  const values = sh.getRange(first, 1, last - first + 1, width).getValues();
  const out = [];
  for (let i = values.length - 1; i >= 0; i--) {
    const r = values[i];
    const name = String(r[cN - 1] || '').trim();
    const message = String(r[cM - 1] || '').trim();
    if (!name && !message) continue;
    const t = r[cT - 1];
    out.push({
      row: first + i,
      name: name,
      city: String(r[cC - 1] || '').trim(),
      message: message,
      timestamp: t instanceof Date ? t.toISOString() : String(t || ''),
    });
  }
  return out; // newest first
}

function addWish_(b) {
  const name = cleanText_(b.name, 60);
  const city = cleanText_(b.city, 60);
  const message = cleanText_(b.message, 500);
  if (name.length < 2 || !message) throw new Error('Please enter your name and blessing');

  // Spam guard: at most 40 blessings a minute for the whole site
  const cache = CacheService.getScriptCache();
  const used = Number(cache.get('wish_rate') || 0);
  if (used >= 40) throw new Error('Too many blessings right now. Please try again in a minute.');
  cache.put('wish_rate', String(used + 1), 60);

  const sh = mainTab_('wishes');
  const now = new Date();
  const row = new Array(Math.max(sh.getLastColumn(), 4)).fill('');
  row[colOf_(sh, 'wishes', 'Timestamp') - 1] = now;
  row[colOf_(sh, 'wishes', 'Name') - 1] = safe_(name);
  row[colOf_(sh, 'wishes', 'RelationOrCity') - 1] = safe_(city);
  row[colOf_(sh, 'wishes', 'Message') - 1] = safe_(message);
  sh.appendRow(row);
  return {
    ok: true,
    wish: { row: sh.getLastRow(), name: name, city: city, message: message, timestamp: now.toISOString() },
  };
}

function deleteWish_(b) {
  const sh = mainTab_('wishes');
  const cN = colOf_(sh, 'wishes', 'Name');
  const cM = colOf_(sh, 'wishes', 'Message');
  const matches = function (row) {
    if (!row || row < 2 || row > sh.getLastRow()) return false;
    const n = String(sh.getRange(row, cN).getValue()).replace(/^'/, '').trim();
    const m = String(sh.getRange(row, cM).getValue()).replace(/^'/, '').trim();
    return n === String(b.name || '').trim() && m === String(b.message || '').trim();
  };
  let row = Number(b.row) || 0;
  // Rows shift after earlier deletes: if the row moved, find the wish by name + message
  if (!matches(row)) {
    row = 0;
    for (let r = sh.getLastRow(); r >= 2; r--) {
      if (matches(r)) {
        row = r;
        break;
      }
    }
  }
  if (!row) throw new Error('Blessing not found (refresh the wall and try again)');
  sh.deleteRow(row);
  return { ok: true };
}

function addRsvp_(b) {
  const name = cleanText_(b.name, 60);
  if (name.length < 2) throw new Error('Please enter your name');
  const phone = String(b.phone || '').replace(/[^\d+ ]/g, '').trim().slice(0, 16);
  const guests = Math.min(50, Math.max(1, Math.round(Number(b.guests) || 1)));

  const sh = mainTab_('rsvp');
  const row = new Array(Math.max(sh.getLastColumn(), 7)).fill('');
  const put = function (header, value) {
    row[colOf_(sh, 'rsvp', header) - 1] = value;
  };
  put('Timestamp', new Date());
  put('GuestName', safe_(name));
  put('Phone', phone ? "'" + phone : '');
  put('GuestCount', guests);
  put('EventsAttending', safe_(cleanText_(b.events, 40)));
  put('TravelOrStayNote', safe_(cleanText_(b.stayHelp, 60)));
  put('SongRequest', safe_(cleanText_(b.songRequest, 120)));
  sh.appendRow(row);
  return { ok: true };
}

function readRsvps_() {
  const sh = mainTab_('rsvp');
  const last = sh.getLastRow();
  if (last < 2) return [];
  const width = sh.getLastColumn();
  const values = sh.getRange(2, 1, last - 1, width).getDisplayValues();
  const c = function (h) {
    return colOf_(sh, 'rsvp', h) - 1;
  };
  const iN = c('GuestName'), iP = c('Phone'), iG = c('GuestCount'), iE = c('EventsAttending'), iS = c('TravelOrStayNote'), iR = c('SongRequest'), iT = c('Timestamp');
  return values
    .filter(function (r) {
      return String(r[iN] || '').trim();
    })
    .map(function (r) {
      return {
        timestamp: r[iT],
        name: r[iN],
        phone: r[iP],
        guests: Number(r[iG]) || 1,
        events: r[iE],
        stayHelp: r[iS] || 'Not Needed',
        songRequest: r[iR],
      };
    })
    .reverse();
}

/* ================= One-time setup & sheet styling ================= */

// Run from the editor (select "setup" → Run) after every update of this file.
// It grants permissions, creates the private sheet, and colours / arranges every tab.
function setup() {
  Object.keys(MAIN_TABS).forEach(mainTab_);
  Object.keys(TABS).forEach(tab_);
  styleAllSheets_();
  const url = ss_().getUrl();
  Logger.log('Main sheet OK: ' + mainSs_().getName());
  Logger.log('Private Wedding Extras sheet: ' + url);
  Logger.log('Bless count now: ' + getBlessCount_());
  return url;
}

const PALETTE = {
  maroon: '#5A0E17',
  gold: '#F7E7B7',
  goldDark: '#C9A24A',
  cream: '#FFFDF6',
  band: '#FFF4DC',
  green: '#D9F2E3',
  greenText: '#1E6B3F',
  amber: '#FFF0C2',
  amberText: '#8A5A00',
  red: '#FAD4D4',
  redText: '#9B1C1C',
  grey: '#EFEFEF',
  greyText: '#666666',
};

function styleAllSheets_() {
  // Main (link-shared) sheet
  styleTab_(mainTab_('wishes'), { widths: [150, 150, 150, 420], wrap: [4], date: [1] });
  styleTab_(mainTab_('rsvp'), { widths: [150, 170, 130, 95, 150, 150, 200], wrap: [7], date: [1], center: [4], text: [3] });
  styleTab_(mainTab_('stats'), { widths: [160, 120] });

  // Private extras sheet
  const gifts = tab_('gifts');
  styleTab_(gifts, {
    widths: [105, 140, 70, 160, 115, 190, 90, 220, 160, 125, 140, 140, 150, 85, 220],
    wrap: [8, 15],
    center: [1, 3, 9],
    text: [5, 10],
    money: [7],
  });
  giftRules_(gifts);
  const invites = tab_('invites');
  styleTab_(invites, { widths: [85, 180, 70, 75, 115, 140, 60, 140, 140, 140], center: [1, 3, 4, 7], text: [5] });
  invitesRules_(invites);
  styleTab_(tab_('settings'), { widths: [160, 260] });
  const log = tab_('log');
  styleTab_(log, { widths: [150, 105, 70, 160, 90, 200, 320], wrap: [7], center: [2, 3], money: [5] });
  logRules_(log);
  const bin = tab_('deleted');
  styleTab_(bin, { widths: [105, 140, 70, 160, 115, 190, 90, 220, 160, 125, 140, 140, 150, 85, 200, 140, 200], wrap: [8, 15, 17], center: [1, 3, 9], text: [5, 10], money: [7] });
  bin.setTabColor('#999999');
  tab_('gifts').setTabColor(PALETTE.goldDark);
  log.setTabColor('#1F3F7A');
  giftRules_(tab_('gifts'));
  buildSummary_();
}

// Maroon header with gold text, frozen, cream banded rows, sensible widths and formats
function styleTab_(sh, opt) {
  const cols = Math.max(sh.getLastColumn(), 1);
  const maxRows = Math.max(sh.getMaxRows(), 500);
  if (sh.getMaxRows() < maxRows) sh.insertRowsAfter(sh.getMaxRows(), maxRows - sh.getMaxRows());

  sh.setFrozenRows(1);
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, cols)
    .setBackground(PALETTE.maroon)
    .setFontColor(PALETTE.gold)
    .setFontWeight('bold')
    .setFontFamily('Georgia')
    .setFontSize(11)
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center')
    .setWrap(true);

  const body = sh.getRange(2, 1, maxRows - 1, cols);
  body.setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle').setFontColor('#2B1A12');

  sh.getBandings().forEach(function (b) { b.remove(); });
  const banding = sh.getRange(1, 1, maxRows, cols).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  banding.setHeaderRowColor(PALETTE.maroon).setFirstRowColor(PALETTE.cream).setSecondRowColor(PALETTE.band);

  (opt.widths || []).forEach(function (w, i) {
    if (i < cols) sh.setColumnWidth(i + 1, w);
  });
  (opt.wrap || []).forEach(function (c) { sh.getRange(2, c, maxRows - 1, 1).setWrap(true); });
  (opt.center || []).forEach(function (c) { sh.getRange(2, c, maxRows - 1, 1).setHorizontalAlignment('center'); });
  (opt.text || []).forEach(function (c) { sh.getRange(2, c, maxRows - 1, 1).setNumberFormat('@'); });
  (opt.money || []).forEach(function (c) {
    sh.getRange(2, c, maxRows - 1, 1).setNumberFormat('[$₹-4009]#,##0').setHorizontalAlignment('right').setFontWeight('bold');
  });
  (opt.date || []).forEach(function (c) { sh.getRange(2, c, maxRows - 1, 1).setNumberFormat('dd mmm yyyy, hh:mm am/pm'); });
}

function giftRules_(sh) {
  const H = TABS.gifts.headers;
  const L = function (name) { return colLetter_(H.indexOf(name) + 1); };
  const last = colLetter_(H.length);
  const rows = Math.max(sh.getMaxRows(), 500);
  const all = sh.getRange('A2:' + last + rows);
  const status = sh.getRange(L('Status') + '2:' + L('Status') + rows);
  const f = function (formula, bg, color, bold) {
    const r = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula).setBackground(bg).setFontColor(color);
    if (bold) r.setBold(true);
    return r.setRanges([all]).build();
  };
  const S = '$' + L('Status') + '2';
  const F = '$' + L('Flag') + '2';
  sh.setConditionalFormatRules([
    // Red first: duplicates win over every other colour
    f('=OR(' + S + '="Duplicate",LEN(' + F + ')>0)', PALETTE.red, PALETTE.redText, true),
    f('=' + S + '="Received"', PALETTE.green, PALETTE.greenText, false),
    f('=' + S + '="Paid (guest confirmed)"', PALETTE.amber, PALETTE.amberText, false),
    f('=' + S + '="Not received"', '#F3E3E3', '#7A2E2E', false),
    f('=' + S + '="Initiated"', PALETTE.grey, PALETTE.greyText, false),
    f('=' + S + '="Cancelled"', '#F5F5F5', '#9E9E9E', false),
  ]);
  // Status dropdown so nobody types a wrong value by hand
  status.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(GIFT_STATUSES, true).setAllowInvalid(false).build()
  );
  sh.getRange(L('Status') + '2:' + L('Status') + rows).setFontWeight('bold');
  sh.getRange(L('Reference') + '2:' + L('Reference') + rows).setFontFamily('Courier New').setFontWeight('bold');
}

function logRules_(sh) {
  const rows = Math.max(sh.getMaxRows(), 500);
  const all = sh.getRange('A2:G' + rows);
  const rule = function (text, bg, color) {
    return SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=ISNUMBER(SEARCH("' + text + '",$F2))')
      .setBackground(bg).setFontColor(color).setRanges([all]).build();
  };
  sh.setConditionalFormatRules([
    rule('duplicate', PALETTE.red, PALETTE.redText),
    rule('Deleted', '#EEEEEE', '#777777'),
    rule('Cancelled', '#F5F5F5', '#9E9E9E'),
    rule('Received', PALETTE.green, PALETTE.greenText),
    rule('email', '#E3ECFA', '#1F3F7A'),
    rule('paid', PALETTE.amber, PALETTE.amberText),
  ]);
}

// Adds one line to the Payment_Log tab (never stops the main action if it fails)
function logGift_(rec, event, details) {
  try {
    tab_('log').appendRow([
      now_(),
      rec['Reference'] || '',
      rec['Side'] || '',
      safe_(rec['Name'] || ''),
      rec['Amount'] ? Number(String(rec['Amount']).replace(/[^\d.]/g, '')) || '' : '',
      event,
      safe_(details || ''),
    ]);
  } catch (err) {}
}

function invitesRules_(sh) {
  const rows = Math.max(sh.getMaxRows(), 500);
  const all = sh.getRange('A2:J' + rows);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=LEN($J2)>0').setBackground(PALETTE.green).setFontColor(PALETTE.greenText).setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=N($G2)>0').setBackground(PALETTE.amber).setFontColor(PALETTE.amberText).setRanges([all]).build(),
  ]);
}

// A "Summary" tab with live totals (formulas), so the family can read everything at a glance
function buildSummary_() {
  const ss = ss_();
  let sh = ss.getSheetByName('Summary');
  if (!sh) sh = ss.insertSheet('Summary', 0);
  sh.clear();
  sh.getBandings().forEach(function (b) { b.remove(); });
  const G = "'" + TABS.gifts.title + "'!";
  const I = "'" + TABS.invites.title + "'!";
  const H = TABS.gifts.headers;
  const c = function (name) { return G + colLetter_(H.indexOf(name) + 1) + ':' + colLetter_(H.indexOf(name) + 1); };
  const side = c('Side'), st = c('Status'), amt = c('Amount');
  const sumIf = function (s, status) { return '=SUMIFS(' + amt + ',' + side + ',"' + s + '",' + st + ',"' + status + '")'; };
  const cntIf = function (s, status) { return '=COUNTIFS(' + side + ',"' + s + '",' + st + ',"' + status + '")'; };

  const data = [
    ['🪔 Pavan & Shalini · Wedding Extras', '', ''],
    ['Updates automatically from the other tabs', '', ''],
    ['', '', ''],
    ['CHADIVIMPULU', 'Groom side · Gaddam', 'Bride side · Bandaru'],
    ['Received (₹)', sumIf('Groom', 'Received'), sumIf('Bride', 'Received')],
    ['To verify (₹) · guest says paid', sumIf('Groom', 'Paid (guest confirmed)'), sumIf('Bride', 'Paid (guest confirmed)')],
    ['Gifts received (count)', cntIf('Groom', 'Received'), cntIf('Bride', 'Received')],
    ['Waiting to verify (count)', cntIf('Groom', 'Paid (guest confirmed)'), cntIf('Bride', 'Paid (guest confirmed)')],
    ['Started, not paid (count)', cntIf('Groom', 'Initiated'), cntIf('Bride', 'Initiated')],
    ['Not found in bank (count)', cntIf('Groom', 'Not received'), cntIf('Bride', 'Not received')],
    ['⚠ Duplicates / flagged', '=COUNTIFS(' + side + ',"Groom",' + c('Flag') + ',"?*")', '=COUNTIFS(' + side + ',"Bride",' + c('Flag') + ',"?*")'],
    ['', '', ''],
    ['INVITATIONS', 'Count', ''],
    ['Personal links sent', '=COUNTA(' + I + 'A2:A)', ''],
    ['Opened the invitation', '=COUNTIF(' + I + 'G2:G,">0")', ''],
    ['Opened the temple doors', '=COUNTA(' + I + 'J2:J)', ''],
    ['Not opened yet', '=B14-B15', ''],
  ];
  sh.getRange(1, 1, data.length, 3).setValues(data);

  sh.setColumnWidth(1, 270);
  sh.setColumnWidth(2, 190);
  sh.setColumnWidth(3, 190);
  sh.getRange('A1:C1').merge().setBackground(PALETTE.maroon).setFontColor(PALETTE.gold).setFontFamily('Georgia').setFontSize(16).setFontWeight('bold').setHorizontalAlignment('center');
  sh.setRowHeight(1, 44);
  sh.getRange('A2:C2').merge().setFontColor('#8A6A2E').setFontStyle('italic').setHorizontalAlignment('center');
  [4, 13].forEach(function (r) {
    sh.getRange(r, 1, 1, 3).setBackground(PALETTE.goldDark).setFontColor('#3B0915').setFontWeight('bold').setFontFamily('Georgia').setHorizontalAlignment('center');
    sh.setRowHeight(r, 30);
  });
  sh.getRange('A5:C11').setBackground(PALETTE.cream).setBorder(true, true, true, true, true, true, '#E6D3A3', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('A14:B17').setBackground(PALETTE.cream).setBorder(true, true, true, true, true, true, '#E6D3A3', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('A5:A17').setFontWeight('bold').setFontColor('#3B0915');
  sh.getRange('B5:C6').setNumberFormat('[$₹-4009]#,##0').setFontSize(13).setFontWeight('bold').setFontColor(PALETTE.greenText);
  sh.getRange('B6:C6').setFontColor(PALETTE.amberText);
  sh.getRange('B7:C11').setNumberFormat('0');
  sh.getRange('A11:C11').setBackground(PALETTE.red).setFontColor(PALETTE.redText);
  sh.getRange('B5:C17').setHorizontalAlignment('center');
  sh.setFrozenRows(1);
  ss.setActiveSheet(sh);
  ss.moveActiveSheet(1);
}

function colLetter_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/* ---------------- Gift settings ---------------- */

function readSettings_() {
  const sh = tab_('settings');
  const values = sh.getDataRange().getValues().slice(1);
  const out = {};
  SETTING_KEYS.forEach(function (k) {
    out[k] = '';
  });
  values.forEach(function (r) {
    if (SETTING_KEYS.indexOf(String(r[0])) !== -1) out[r[0]] = String(r[1]);
  });
  return out;
}

function saveGiftConfig_(cfg) {
  const clean = {};
  clean.giftsEnabled = cfg.giftsEnabled === 'yes' ? 'yes' : 'no';
  clean.guestEmailReceipt = cfg.guestEmailReceipt === 'no' ? 'no' : 'yes';
  ['groom', 'bride'].forEach(function (side) {
    const upi = String(cfg[side + 'UpiId'] || '').trim();
    if (upi && !isUpiId_(upi)) throw new Error('Invalid UPI ID for ' + side + ' side');
    clean[side + 'UpiId'] = upi;
    clean[side + 'Payee'] = String(cfg[side + 'Payee'] || '').trim().slice(0, 50);
  });
  const notify = String(cfg.notifyEmail || '').trim();
  if (notify && !isEmail_(notify)) throw new Error('Invalid notification email');
  clean.notifyEmail = notify;

  const sh = tab_('settings');
  sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 2).clearContent();
  const rows = SETTING_KEYS.map(function (k) {
    return [k, clean[k]];
  });
  sh.getRange(2, 1, rows.length, 2).setValues(rows);
  return { ok: true, config: clean };
}

function publicGiftConfig_() {
  const s = readSettings_();
  const side = function (key) {
    const upi = s[key + 'UpiId'];
    return upi ? { upiId: upi, payee: s[key + 'Payee'] || '' } : null;
  };
  return { enabled: s.giftsEnabled === 'yes', groom: side('groom'), bride: side('bride') };
}

/* ---------------- Chadivimpulu (gift) tracking ---------------- */

function giftIntent_(b) {
  const cfg = publicGiftConfig_();
  const side = b.side === 'bride' ? 'bride' : 'groom';
  if (!cfg.enabled || !cfg[side]) throw new Error('Gifts are not open for this side');

  const name = cleanText_(b.name, 60);
  const mobile = String(b.mobile || '').replace(/[^\d+]/g, '').slice(0, 15);
  const email = String(b.email || '').trim().toLowerCase().slice(0, 100);
  if (name.length < 2) throw new Error('Please enter your name');
  if (mobile && mobile.replace(/\D/g, '').length < 10) throw new Error('Please enter a valid mobile number');
  if (email && !isEmail_(email)) throw new Error('Please enter a valid email');
  if (!mobile && !email) throw new Error('Please enter your mobile number or email');

  let amount = '';
  if (b.amount !== undefined && b.amount !== null && String(b.amount).trim() !== '') {
    const n = Math.round(Number(b.amount));
    if (!isFinite(n) || n < 1 || n > 1000000) throw new Error('Please enter a valid amount');
    amount = n;
  }

  const sh = tab_('gifts');
  const H = TABS.gifts.headers;
  const reply = function (row, reused) {
    const g = rowObject_(sh, row, H);
    return { ok: true, ref: g['Reference'], upiId: cfg[side].upiId, payee: cfg[side].payee, amount: amount, reused: reused };
  };

  // 1. Same button tapped twice (or the network retried): the browser sends the same one-time token
  const cache = CacheService.getScriptCache();
  const token = String(b.token || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 48);
  if (token) {
    const seenRef = cache.get('gtok_' + token);
    const seenRow = seenRef ? findRow_(sh, 1, seenRef) : 0;
    if (seenRow) return reply(seenRow, true);
  }

  // 2. Same person, same side, same amount, still unpaid: hand back the SAME reference, no new row
  const sideLabel = side === 'groom' ? 'Groom' : 'Bride';
  const contact = contactKey_(mobile, email);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, H.length).getValues() : [];
  let earlierPaidRef = '';
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (String(r[2]) !== sideLabel) continue;
    if (contactKey_(r[4], r[5]) !== contact && !sameContact_(r[4], r[5], mobile, email)) continue;
    if (String(r[6]) !== String(amount)) continue;
    if (r[8] === 'Initiated') {
      if (token) cache.put('gtok_' + token, String(r[0]), 21600);
      return reply(i + 2, true);
    }
    if (!earlierPaidRef && r[8] !== 'Duplicate' && r[8] !== 'Cancelled') earlierPaidRef = String(r[0]);
  }

  // Light spam guard: at most 8 new gift requests per contact per hour
  const rateKey = 'gi_' + sha256_(contact).slice(0, 24);
  const used = Number(cache.get(rateKey) || 0);
  if (used >= 8) throw new Error('Too many requests. Please try again later.');
  cache.put(rateKey, String(used + 1), 3600);

  const existing = rows.map(function (r) { return r[0]; });
  let ref;
  do {
    ref = 'PS-' + (side === 'groom' ? 'G' : 'B') + '-' + randomCode_(5);
  } while (existing.indexOf(ref) !== -1);

  const record = {};
  record['Reference'] = ref;
  record['Created'] = now_();
  record['Side'] = sideLabel;
  record['Name'] = safe_(name);
  record['Mobile'] = mobile ? "'" + mobile : '';
  record['Email'] = safe_(email);
  record['Amount'] = amount;
  record['Message'] = safe_(cleanText_(b.message, 200));
  record['Status'] = 'Initiated';
  record['Invite ID'] = safe_(cleanText_(b.inviteId, 16));
  // Same details as a gift that was already paid: allowed (could be a second gift) but flagged in red
  record['Flag'] = earlierPaidRef ? 'Possible duplicate of ' + earlierPaidRef : '';
  sh.appendRow(H.map(function (h) { return record[h] !== undefined ? record[h] : ''; }));

  if (token) cache.put('gtok_' + token, ref, 21600);
  logGift_(record, 'QR requested', [
    'Mobile ' + (mobile || '-'),
    'Email ' + (email || '-'),
    record['Flag'] ? '⚠ ' + record['Flag'] : '',
  ].filter(Boolean).join(' · '));
  return reply(sh.getLastRow(), false);
}

function giftPaid_(b) {
  const ref = String(b.ref || '').trim().toUpperCase();
  if (!/^PS-[GB]-[A-Z0-9]{5}$/.test(ref)) throw new Error('Unknown reference');
  const sh = tab_('gifts');
  const row = findRow_(sh, 1, ref);
  if (!row) throw new Error('Unknown reference');

  const H = TABS.gifts.headers;
  const col = function (name) { return H.indexOf(name) + 1; };
  const utr = String(b.utr || '').replace(/\s/g, '');
  if (utr && !/^\d{12}$/.test(utr)) throw new Error('The UTR / UPI reference is a 12-digit number. Please check and try again.');

  // The same UTR can belong to only one gift
  if (utr) {
    const other = findRow_(sh, col('UTR / Txn ID'), utr);
    if (other && other !== row) {
      throw new Error('This UTR number is already recorded for another gift. Please check the number in your UPI app.');
    }
  }

  const alreadyMarked = Boolean(sh.getRange(row, col('Paid Marked At')).getValue());
  const status = sh.getRange(row, col('Status')).getValue();
  if (status === 'Initiated') sh.getRange(row, col('Status')).setValue('Paid (guest confirmed)');
  if (utr && !sh.getRange(row, col('UTR / Txn ID')).getValue()) sh.getRange(row, col('UTR / Txn ID')).setValue("'" + utr);
  if (!alreadyMarked) sh.getRange(row, col('Paid Marked At')).setValue(now_());

  const rec = rowObject_(sh, row, H);
  // Tapped "I have paid" twice: the record is updated once and emails go out only the first time
  if (alreadyMarked) return { ok: true, ref: ref, status: rec['Status'], repeat: true };

  logGift_(rec, 'Guest marked paid', 'UTR ' + (rec['UTR / Txn ID'] || 'not given'));

  // Only the FAMILY is told now. The guest's thank-you email goes out after the family confirms
  // the money has actually arrived (Family Admin → Gifts → Received).
  const settings = readSettings_();
  try {
    if (settings.notifyEmail) {
      MailApp.sendEmail({
        to: settings.notifyEmail,
        subject: '🪔 Chadivimpulu: ' + rec['Name'] + ' · ' + rec['Side'] + ' side' + (rec['Amount'] ? ' · ' + inr_(rec['Amount']) : ''),
        body: plainGift_(rec, 'A guest has marked their gift as paid. Match the reference in your UPI / bank history, then mark it Received in Family Admin.'),
        htmlBody: familyEmailHtml_(rec),
        name: 'Pavan & Shalini Wedding',
      });
      logGift_(rec, 'Family alert email sent', settings.notifyEmail);
    }
  } catch (err) {
    logGift_(rec, 'Family alert email failed', String((err && err.message) || err));
  }
  return { ok: true, ref: ref, status: rec['Status'] };
}

// Guest started a new gift instead: the old, unpaid QR is marked Cancelled (paid ones are never touched)
function giftCancel_(b) {
  const ref = String(b.ref || '').trim().toUpperCase();
  if (!/^PS-[GB]-[A-Z0-9]{5}$/.test(ref)) throw new Error('Unknown reference');
  const sh = tab_('gifts');
  const row = findRow_(sh, 1, ref);
  if (!row) return { ok: true };
  const H = TABS.gifts.headers;
  const c = H.indexOf('Status') + 1;
  if (sh.getRange(row, c).getValue() === 'Initiated') {
    sh.getRange(row, c).setValue('Cancelled');
    logGift_(rowObject_(sh, row, H), 'Cancelled by guest', 'Guest started a new gift');
  }
  return { ok: true };
}

// Family Admin: remove fake / test / duplicate gifts. Rows are MOVED to Deleted_Gifts, not destroyed.
function deleteGifts_(b) {
  const refs = (Array.isArray(b.refs) ? b.refs : [b.ref])
    .map(function (r) { return String(r || '').trim().toUpperCase(); })
    .filter(function (r) { return /^PS-[GB]-[A-Z0-9]{5}$/.test(r); })
    .slice(0, 200);
  if (!refs.length) throw new Error('Nothing selected');
  const reason = cleanText_(b.reason, 80) || 'Removed by family';
  const sh = tab_('gifts');
  const bin = tab_('deleted');
  const H = TABS.gifts.headers;
  const last = sh.getLastRow();
  if (last < 2) return { ok: true, deleted: 0 };
  const values = sh.getRange(2, 1, last - 1, H.length).getValues();
  const rows = [];
  values.forEach(function (r, i) {
    if (refs.indexOf(String(r[0])) !== -1) rows.push(i + 2);
  });
  const stamp = now_();
  // Copy to the archive first, then delete from the bottom up so row numbers stay valid
  rows.forEach(function (row) {
    const rec = values[row - 2].slice();
    bin.appendRow(rec.concat([stamp, safe_(reason)]));
    const o = {};
    H.forEach(function (h, i) { o[h] = rec[i]; });
    logGift_(o, 'Deleted by family', reason);
  });
  rows.sort(function (a, b) { return b - a; }).forEach(function (row) { sh.deleteRow(row); });
  return { ok: true, deleted: rows.length };
}

function updateGift_(b) {
  const ref = String(b.ref || '').trim().toUpperCase();
  const sh = tab_('gifts');
  const row = findRow_(sh, 1, ref);
  if (!row) throw new Error('Unknown reference');
  const H = TABS.gifts.headers;
  const col = function (name) { return H.indexOf(name) + 1; };
  const before = sh.getRange(row, col('Status')).getValue();
  if (b.status) {
    if (GIFT_STATUSES.indexOf(b.status) === -1) throw new Error('Invalid status');
    sh.getRange(row, col('Status')).setValue(b.status);
    sh.getRange(row, col('Received At')).setValue(b.status === 'Received' ? now_() : '');
    if (b.status === 'Duplicate' && !sh.getRange(row, col('Flag')).getValue()) {
      sh.getRange(row, col('Flag')).setValue('Marked duplicate by family');
    }
  }
  if (b.thanked) sh.getRange(row, col('Thanked')).setValue('Yes · ' + now_() + (b.thankedVia ? ' · ' + cleanText_(b.thankedVia, 12) : ''));
  let rec = rowObject_(sh, row, H);
  if (b.status && b.status !== before) logGift_(rec, b.status === 'Received' ? 'Received · confirmed by family' : 'Status → ' + b.status, 'Was: ' + before);
  if (b.thanked) logGift_(rec, 'Thanked via ' + cleanText_(b.thankedVia || '', 12), '');

  // Family confirmed the money arrived: send the guest a decorated thank-you receipt (only once)
  let emailed = '';
  if (b.status === 'Received' && before !== 'Received' && rec['Email']) {
    const settings = readSettings_();
    const alreadySent = /Email sent/.test(String(rec['Thanked']));
    if (settings.guestEmailReceipt !== 'no' && !alreadySent) {
      try {
        MailApp.sendEmail({
          to: String(rec['Email']),
          subject: '🙏 Dhanyavadalu, ' + rec['Name'] + ' · Your blessings have reached Pavan Krishna & Shalini',
          body: plainGift_(rec, 'Dear ' + rec['Name'] + ', your Chadivimpulu has been received by the family. Thank you for your blessings!'),
          htmlBody: receivedEmailHtml_(rec),
          name: rec['Side'] === 'Bride' ? 'Bandaru Family' : 'Gaddam Family',
        });
        emailed = String(rec['Email']);
        sh.getRange(row, col('Thanked')).setValue('Email sent · ' + now_());
        rec = rowObject_(sh, row, H);
        logGift_(rec, 'Thank-you email sent', emailed);
      } catch (err) {
        logGift_(rec, 'Thank-you email failed', String((err && err.message) || err));
      }
    }
  }
  return { ok: true, gift: rec, emailed: emailed };
}

/* ---------------- Decorated emails ---------------- */

function esc_(v) {
  return String(v === undefined || v === null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inr_(n) {
  const v = Number(String(n).replace(/[^\d.]/g, ''));
  return v ? '₹' + v.toLocaleString('en-IN') : '';
}

function plainGift_(rec, intro) {
  return intro + '\n\n' +
    'Reference: ' + rec['Reference'] + '\nName: ' + rec['Name'] + '\nSide: ' + rec['Side'] +
    '\nAmount: ' + (inr_(rec['Amount']) || 'not entered') + '\nMobile: ' + (rec['Mobile'] || '-') +
    '\nEmail: ' + (rec['Email'] || '-') + '\nUTR: ' + (rec['UTR / Txn ID'] || '-') +
    '\nMessage: ' + (rec['Message'] || '-') + '\n\nPavan Krishna & Shalini · 26 February 2027';
}

function detailRows_(pairs) {
  return pairs
    .filter(function (p) { return p[1]; })
    .map(function (p, i) {
      return '<tr style="background:' + (i % 2 ? '#FFF8E7' : '#FFFFFF') + '">' +
        '<td style="padding:10px 14px;font:600 12px Arial,Helvetica,sans-serif;color:#8A6A2E;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #F0E2BF;width:38%">' + esc_(p[0]) + '</td>' +
        '<td style="padding:10px 14px;font:15px Georgia,\'Times New Roman\',serif;color:#3B0915;border-bottom:1px solid #F0E2BF">' + p[1] + '</td></tr>';
    })
    .join('');
}

function emailShell_(eyebrow, title, introHtml, rowsHtml, footHtml) {
  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#F4EBD9">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EBD9;padding:24px 10px"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFDF6;border:2px solid #C9A24A;border-radius:18px;overflow:hidden">' +
    // Header band
    '<tr><td style="background:#5A0E17;background-image:linear-gradient(135deg,#3B0915,#7A1424 60%,#3B0915);padding:28px 24px;text-align:center">' +
    '<div style="font:13px Georgia,serif;color:#E9C46A;letter-spacing:2px">🪔 &nbsp;శుభమస్తు&nbsp; 🪔</div>' +
    '<div style="font:600 11px Arial,Helvetica,sans-serif;color:#E9C46A;letter-spacing:3px;text-transform:uppercase;margin-top:10px">' + esc_(eyebrow) + '</div>' +
    '<div style="font:italic 30px Georgia,\'Times New Roman\',serif;color:#FFF3C4;margin-top:6px">' + esc_(title) + '</div>' +
    '<div style="font:14px Georgia,serif;color:#F7E7B7;margin-top:8px">Pavan Krishna &amp; Shalini</div>' +
    '</td></tr>' +
    // Gold rule
    '<tr><td style="height:4px;background:#C9A24A;background-image:linear-gradient(90deg,#8A6A2E,#F7E7B7,#C9A24A,#F7E7B7,#8A6A2E)"></td></tr>' +
    // Body
    '<tr><td style="padding:26px 26px 8px;font:15px/1.65 Georgia,\'Times New Roman\',serif;color:#3B0915">' + introHtml + '</td></tr>' +
    '<tr><td style="padding:8px 26px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6D3A3;border-radius:12px;overflow:hidden">' + rowsHtml + '</table></td></tr>' +
    (footHtml ? '<tr><td style="padding:0 26px 22px;font:14px/1.6 Georgia,serif;color:#5A0E17">' + footHtml + '</td></tr>' : '') +
    // Footer
    '<tr><td style="background:#3B0915;padding:18px 24px;text-align:center">' +
    '<div style="font:italic 15px Georgia,serif;color:#F7E7B7">Gaddam &amp; Bandaru Families</div>' +
    '<div style="font:11px Arial,Helvetica,sans-serif;color:#C9A24A;letter-spacing:1px;margin-top:6px">Muhurtham · 26 February 2027 · K.V.C Mahal, Madharapakkam</div>' +
    '</td></tr></table></td></tr></table></body></html>';
}

function guestEmailHtml_(rec, received) {
  const sideFamily = rec['Side'] === 'Bride' ? 'Bandaru family (Bride side)' : 'Gaddam family (Groom side)';
  const intro = received
    ? '<p style="margin:0 0 12px">Dear <b>' + esc_(rec['Name']) + '</b>,</p>' +
      '<p style="margin:0">Your Chadivimpulu has <b style="color:#1E7B45">reached us</b>. The ' + esc_(sideFamily) +
      ' thanks you from the heart for blessing Pavan Krishna &amp; Shalini as they begin their new life together.</p>'
    : '<p style="margin:0 0 12px">Dear <b>' + esc_(rec['Name']) + '</b>,</p>' +
      '<p style="margin:0">Thank you for your loving blessings and Chadivimpulu. We have noted your gift below. The ' +
      esc_(sideFamily) + ' will send a confirmation once it reflects in their account.</p>';
  const rows = detailRows_([
    ['Reference', '<b style="letter-spacing:1px">' + esc_(rec['Reference']) + '</b>'],
    ['Amount', esc_(inr_(rec['Amount']))],
    ['Blessing for', esc_(sideFamily)],
    ['UTR number', esc_(rec['UTR / Txn ID'])],
    ['Date', esc_(received ? rec['Received At'] : rec['Paid Marked At'])],
    ['Status', received ? '<b style="color:#1E7B45">✔ Received</b>' : '<b style="color:#B7791F">Awaiting confirmation</b>'],
  ]);
  const foot = rec['Message'] ? '<p style="margin:0;font-style:italic">Your message: “' + esc_(rec['Message']) + '”</p>' : '';
  return emailShell_(received ? 'Received with gratitude' : 'Chadivimpulu acknowledgement', 'Dhanyavadalu', intro, rows, foot);
}

// The thank-you receipt the guest gets after the family confirms the money arrived
function receivedEmailHtml_(rec) {
  const bride = rec['Side'] === 'Bride';
  const family = bride ? 'Bandaru Family' : 'Gaddam Family';
  const sideLine = bride ? 'Bride side · for Shalini' : 'Groom side · for Pavan Krishna';
  const accent = bride ? '#B0305A' : '#8A6A2E';
  const amount = inr_(rec['Amount']);
  const serif = "Georgia,'Times New Roman',serif";
  const sans = 'Arial,Helvetica,sans-serif';
  const rows = detailRows_([
    ['Name', '<b>' + esc_(rec['Name']) + '</b>'],
    ['Amount', amount ? '<b style="font-size:17px">' + esc_(amount) + '</b>' : ''],
    ['UTR number', rec['UTR / Txn ID'] ? '<span style="font-family:\'Courier New\',monospace;letter-spacing:1px">' + esc_(rec['UTR / Txn ID']) + '</span>' : ''],
    ['Reference', '<span style="font-family:\'Courier New\',monospace;letter-spacing:1px;font-weight:bold">' + esc_(rec['Reference']) + '</span>'],
    ['Blessing for', esc_(sideLine)],
    ['Paid on', esc_(rec['Paid Marked At'])],
    ['Received on', esc_(rec['Received At'])],
    ['Status', '<b style="color:#1E7B45">✔ Received with thanks</b>'],
  ]);
  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#F4EBD9">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4EBD9;padding:24px 10px"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFDF6;border:2px solid #C9A24A;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(59,9,21,0.18)">' +
    // Marigold toran strip
    '<tr><td style="height:10px;background:#E8920C;background-image:repeating-linear-gradient(90deg,#F2A516 0 14px,#E0700A 14px 28px,#3E8E41 28px 34px)"></td></tr>' +
    // Header
    '<tr><td style="background:#5A0E17;background-image:linear-gradient(160deg,#3B0915,#7A1424 55%,#3B0915);padding:30px 24px 26px;text-align:center">' +
    '<div style="font:15px ' + serif + ';color:#E9C46A;letter-spacing:3px">🪔 &nbsp;శ్రీరస్తు · శుభమస్తు&nbsp; 🪔</div>' +
    '<div style="font:italic 38px ' + serif + ';color:#FFF3C4;margin-top:12px;line-height:1.1">Dhanyavadalu</div>' +
    '<div style="font:600 11px ' + sans + ';color:#E9C46A;letter-spacing:4px;text-transform:uppercase;margin-top:10px">Your Chadivimpulu has reached us</div>' +
    '</td></tr>' +
    '<tr><td style="height:4px;background:#C9A24A;background-image:linear-gradient(90deg,#8A6A2E,#F7E7B7,#C9A24A,#F7E7B7,#8A6A2E)"></td></tr>' +
    // Greeting
    '<tr><td style="padding:28px 28px 6px;font:16px/1.7 ' + serif + ';color:#3B0915">' +
    '<p style="margin:0 0 12px">Dear <b>' + esc_(rec['Name']) + '</b> garu,</p>' +
    '<p style="margin:0">With folded hands, the <b>' + family + '</b> thanks you for your loving blessings. ' +
    'Your Chadivimpulu has been <b style="color:#1E7B45">received</b>, and it means the world to us as ' +
    '<b>Pavan Krishna &amp; Shalini</b> begin their new life together.</p>' +
    '</td></tr>' +
    // Amount medallion
    (amount
      ? '<tr><td align="center" style="padding:18px 28px 6px">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" style="border:2px solid #C9A24A;border-radius:16px;background:#FFF4DC;background-image:linear-gradient(180deg,#FFF8E7,#FCEBC4)"><tr>' +
        '<td style="padding:14px 34px;text-align:center">' +
        '<div style="font:600 10px ' + sans + ';color:' + accent + ';letter-spacing:3px;text-transform:uppercase">' + esc_(sideLine) + '</div>' +
        '<div style="font:bold 34px ' + serif + ';color:#5A0E17;margin-top:4px">' + esc_(amount) + '</div>' +
        '<div style="font:12px ' + sans + ';color:#1E7B45;margin-top:2px">✔ Received with gratitude</div>' +
        '</td></tr></table></td></tr>'
      : '') +
    // Details table
    '<tr><td style="padding:18px 28px 8px">' +
    '<div style="font:600 11px ' + sans + ';color:#8A6A2E;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px">Gift details</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E6D3A3;border-radius:12px;overflow:hidden">' + rows + '</table></td></tr>' +
    (rec['Message']
      ? '<tr><td style="padding:12px 28px 4px"><div style="border-left:4px solid #C9A24A;background:#FFF8E7;padding:12px 16px;font:italic 15px/1.6 ' + serif + ';color:#5A0E17">“' + esc_(rec['Message']) + '”<div style="font:12px ' + sans + ';color:#8A6A2E;margin-top:6px;font-style:normal">Your blessing for the couple</div></div></td></tr>'
      : '') +
    // Blessing
    '<tr><td style="padding:22px 28px 26px;text-align:center;font:15px/1.7 ' + serif + ';color:#5A0E17">' +
    '<div style="font-size:20px;color:#C9A24A">❁ ❁ ❁</div>' +
    '<p style="margin:8px 0 0;font-style:italic">May the blessings you shower upon them return to you and your family a thousandfold.</p>' +
    '<p style="margin:14px 0 0;font:bold 17px ' + serif + ';color:#3B0915">With love and gratitude,<br/>' + family + '</p>' +
    '</td></tr>' +
    // Footer
    '<tr><td style="background:#3B0915;padding:18px 24px;text-align:center">' +
    '<div style="font:italic 17px ' + serif + ';color:#F7E7B7">Pavan Krishna &amp; Shalini</div>' +
    '<div style="font:11px ' + sans + ';color:#C9A24A;letter-spacing:1px;margin-top:6px">Reception · 25 Feb 2027 &nbsp;|&nbsp; Muhurtham · 26 Feb 2027<br/>K.V.C Mahal, Madharapakkam</div>' +
    '<div style="font:10px ' + sans + ';color:#9C7F5A;margin-top:10px">Keep this email as your receipt. Reference ' + esc_(rec['Reference']) + '.</div>' +
    '</td></tr>' +
    '<tr><td style="height:10px;background:#E8920C;background-image:repeating-linear-gradient(90deg,#F2A516 0 14px,#E0700A 14px 28px,#3E8E41 28px 34px)"></td></tr>' +
    '</table></td></tr></table></body></html>';
}

function familyEmailHtml_(rec) {
  const intro = '<p style="margin:0">A guest has marked their gift as <b>paid</b>. Please match the reference ' +
    '<b>' + esc_(rec['Reference']) + '</b> (or the UTR) in your UPI / bank history, then tap <b>Received</b> in Family Admin → Gifts.</p>';
  const rows = detailRows_([
    ['Reference', '<b style="letter-spacing:1px">' + esc_(rec['Reference']) + '</b>'],
    ['Name', esc_(rec['Name'])],
    ['Side', esc_(rec['Side'])],
    ['Amount', esc_(inr_(rec['Amount']) || 'not entered')],
    ['UTR number', esc_(rec['UTR / Txn ID'] || 'not given')],
    ['Mobile', esc_(rec['Mobile'])],
    ['Email', esc_(rec['Email'])],
    ['Message', esc_(rec['Message'])],
    ['Marked paid at', esc_(rec['Paid Marked At'])],
    ['⚠ Flag', rec['Flag'] ? '<b style="color:#B91C1C">' + esc_(rec['Flag']) + '</b>' : ''],
  ]);
  const foot = '<p style="margin:0;font:12px Arial,Helvetica,sans-serif;color:#8A6A2E">Only mark it Received after you see the money in your account. A guest tapping "I have paid" is not proof of payment.</p>';
  return emailShell_('New Chadivimpulu · ' + rec['Side'] + ' side', inr_(rec['Amount']) || 'New gift', intro, rows, foot);
}

function contactKey_(mobile, email) {
  const d = String(mobile || '').replace(/\D/g, '').slice(-10);
  return d + '|' + String(email || '').trim().toLowerCase();
}

function sameContact_(m1, e1, m2, e2) {
  const a = String(m1 || '').replace(/\D/g, '').slice(-10);
  const b = String(m2 || '').replace(/\D/g, '').slice(-10);
  const x = String(e1 || '').trim().toLowerCase();
  const y = String(e2 || '').trim().toLowerCase();
  return (a && a === b) || (x && x === y);
}

/* ---------------- Invites & opened tracking ---------------- */

function registerInvites_(list) {
  if (!Array.isArray(list)) throw new Error('No invites');
  const sh = tab_('invites');
  const h = TABS.invites.headers;
  let added = 0;
  let updated = 0;
  list.slice(0, 400).forEach(function (inv) {
    const id = String(inv.id || '').toLowerCase();
    if (!/^[a-z0-9]{4,12}$/.test(id)) return;
    const name = safe_(cleanText_(inv.name, 60));
    const side = inv.side === 'bride' ? 'Bride' : inv.side === 'groom' ? 'Groom' : 'Both';
    const lang = cleanText_(inv.lang, 4);
    const phone = safe_(String(inv.phone || '').replace(/[^\d+]/g, '').slice(0, 15));
    const row = findRow_(sh, 1, id);
    if (row) {
      sh.getRange(row, 2, 1, 4).setValues([[name, side, lang, phone || sh.getRange(row, 5).getValue()]]);
      updated++;
    } else {
      sh.appendRow([id, name, side, lang, phone, now_(), 0, '', '', '']);
      added++;
    }
  });
  return { ok: true, added: added, updated: updated };
}

function logOpen_(b) {
  const id = String(b.id || '').toLowerCase();
  if (!/^[a-z0-9]{4,12}$/.test(id)) throw new Error('Bad id');
  const sh = tab_('invites');
  let row = findRow_(sh, 1, id);
  if (!row) {
    // Link made before tracking was set up: record it with the name from the link
    const name = safe_(cleanText_(b.name, 60));
    if (!name) return { ok: true };
    const side = b.side === 'bride' ? 'Bride' : b.side === 'groom' ? 'Groom' : 'Both';
    sh.appendRow([id, name, side, cleanText_(b.lang, 4), '', '(not registered)', 0, '', '', '']);
    row = sh.getLastRow();
  }
  const stamp = now_();
  if (b.stage === 'unveil') {
    if (!sh.getRange(row, 10).getValue()) sh.getRange(row, 10).setValue(stamp);
    return { ok: true };
  }
  const opens = Number(sh.getRange(row, 7).getValue() || 0) + 1;
  sh.getRange(row, 7).setValue(opens);
  if (!sh.getRange(row, 8).getValue()) sh.getRange(row, 8).setValue(stamp);
  sh.getRange(row, 9).setValue(stamp);
  return { ok: true };
}

/* ---------------- Helpers ---------------- */

function ss_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('EXTRAS_SHEET_ID');
  if (!id) {
    const created = SpreadsheetApp.create('Pavan & Shalini · Wedding Extras (private)');
    id = created.getId();
    props.setProperty('EXTRAS_SHEET_ID', id);
  }
  return SpreadsheetApp.openById(id);
}

function tab_(key) {
  const def = TABS[key];
  const ss = ss_();
  let sh = ss.getSheetByName(def.title);
  if (!sh) {
    sh = ss.insertSheet(def.title);
    sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    // Remove the empty "Sheet1" Google adds to every new spreadsheet
    const blank = ss.getSheetByName('Sheet1');
    if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
  } else {
    // Older sheets: add any new column headers (e.g. "Flag") at the end
    const have = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
    if (have.length < def.headers.length || String(have[0]) === '') {
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold');
    }
  }
  return sh;
}

function readRows_(key) {
  const sh = tab_(key);
  const values = sh.getDataRange().getDisplayValues();
  const headers = values[0];
  return values.slice(1).filter(function (r) { return r[0]; }).map(function (r) {
    const o = {};
    headers.forEach(function (hName, i) {
      o[hName] = r[i];
    });
    return o;
  });
}

function rowObject_(sh, row, headers) {
  const vals = sh.getRange(row, 1, 1, headers.length).getDisplayValues()[0];
  const o = {};
  headers.forEach(function (hName, i) {
    o[hName] = vals[i];
  });
  return o;
}

function findRow_(sh, col, value) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const vals = sh.getRange(2, col, last - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][0]) === String(value)) return i + 2;
  }
  return 0;
}

function cleanText_(v, max) {
  return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

// Stop spreadsheet formula injection from guest-entered text
function safe_(v) {
  const s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function isEmail_(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

function isUpiId_(s) {
  return /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,64}$/.test(s);
}

function randomCode_(n) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

function now_() {
  return Utilities.formatDate(new Date(), TZ, 'dd MMM yyyy, hh:mm a');
}

function sha256_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) {
      return ('0' + ((b + 256) % 256).toString(16)).slice(-2);
    })
    .join('');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
