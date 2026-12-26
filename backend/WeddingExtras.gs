/**
 * Pavan Krishna & Shalini: Wedding Extras backend
 * ------------------------------------------------
 * Bulk personal invite links, "who opened the invitation" tracking, and
 * Chadivimpulu (UPI gift) tracking for the Groom side and Bride side.
 *
 * This is a SEPARATE Apps Script web app. Your existing script keeps handling
 * RSVPs, the blessings wall and the admin password. Admin actions here are
 * checked by asking your existing script to verify the password, so there is
 * still only one admin password.
 *
 * Setup: see backend/EXTRAS_SETUP.md
 */

// Your EXISTING Apps Script web-app URL (weddingConfig.js → googleSheetEndpoint), used to verify the admin password.
const MAIN_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwV9MyV2iz7DVfZy98ol1hbP_bWZfsqofRO_Momr5Dg20nODRWGp6eAy3xl8IMLeUht/exec';

// Guest mobiles, emails and gift amounts are kept in their OWN private spreadsheet, never in the
// link-shared RSVP sheet. Leave SHEET_ID empty: running setup() once creates "Wedding Extras (private)"
// in your Google Drive. Or paste the ID of a private sheet you created yourself.
const SHEET_ID = '';

const SALT = 'pavan-shalini-2027::';
const TZ = 'Asia/Kolkata';

const TABS = {
  settings: { title: 'Extras_Settings', headers: ['Key', 'Value'] },
  invites: {
    title: 'Extras_Invites',
    headers: ['Invite ID', 'Name', 'Side', 'Language', 'Phone', 'Created', 'Opens', 'First Opened', 'Last Opened', 'Doors Opened'],
  },
  gifts: {
    title: 'Extras_Gifts',
    headers: ['Reference', 'Created', 'Side', 'Name', 'Mobile', 'Email', 'Amount', 'Message', 'Status', 'UTR / Txn ID', 'Paid Marked At', 'Received At', 'Thanked', 'Invite ID'],
  },
};

const GIFT_STATUSES = ['Initiated', 'Paid (guest confirmed)', 'Received', 'Not received'];
const SETTING_KEYS = ['giftsEnabled', 'groomUpiId', 'groomPayee', 'brideUpiId', 'bridePayee', 'notifyEmail', 'guestEmailReceipt'];

/* ---------------- HTTP entry points ---------------- */

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'giftConfig';
  if (action === 'giftConfig') return json_(Object.assign({ ok: true }, publicGiftConfig_()));
  return json_({ ok: false, error: 'Unknown action' });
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
    lock.waitLock(15000);
    switch (body.action) {
      // Public (guest) actions
      case 'open':
        return json_(logOpen_(body));
      case 'giftIntent':
        return json_(giftIntent_(body));
      case 'giftPaid':
        return json_(giftPaid_(body));

      // Family Admin actions (password required)
      case 'adminRegisterInvites':
        requireAdmin_(body.password);
        return json_(registerInvites_(body.invites));
      case 'adminGetInvites':
        requireAdmin_(body.password);
        return json_({ ok: true, invites: readRows_('invites') });
      case 'adminGetGifts':
        requireAdmin_(body.password);
        return json_({ ok: true, gifts: readRows_('gifts') });
      case 'adminGetGiftConfig':
        requireAdmin_(body.password);
        return json_({ ok: true, config: readSettings_() });
      case 'adminSaveGiftConfig':
        requireAdmin_(body.password);
        return json_(saveGiftConfig_(body.config || {}));
      case 'adminUpdateGift':
        requireAdmin_(body.password);
        return json_(updateGift_(body));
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

/* ---------------- Admin check (uses your existing script) ---------------- */

function requireAdmin_(password) {
  if (!password || typeof password !== 'string') throw new Error('Unauthorized');
  const hash = sha256_(SALT + password);
  const cache = CacheService.getScriptCache();
  if (cache.get('adm_' + hash) === '1') return;

  let valid = false;
  if (MAIN_ENDPOINT.indexOf('https://') === 0) {
    try {
      const res = UrlFetchApp.fetch(MAIN_ENDPOINT, {
        method: 'post',
        contentType: 'text/plain;charset=utf-8',
        payload: JSON.stringify({ action: 'adminVerify', password: password }),
        muteHttpExceptions: true,
        followRedirects: true,
      });
      const data = JSON.parse(res.getContentText());
      valid = Boolean(data && data.ok && data.valid);
    } catch (err) {}
  }
  // Optional fallback: Script Property ADMIN_PASSWORD_HASH = sha256('pavan-shalini-2027::' + password)
  if (!valid) {
    const stored = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD_HASH');
    valid = Boolean(stored) && stored === hash;
  }
  if (!valid) throw new Error('Unauthorized');
  cache.put('adm_' + hash, '1', 600);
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
  const email = String(b.email || '').trim().slice(0, 100);
  if (name.length < 2) throw new Error('Please enter your name');
  if (mobile && mobile.replace(/\D/g, '').length < 10) throw new Error('Please enter a valid mobile number');
  if (email && !isEmail_(email)) throw new Error('Please enter a valid email');
  if (!mobile && !email) throw new Error('Please enter your mobile number or email');

  // Light spam guard: at most 8 gift requests per contact per hour
  const cache = CacheService.getScriptCache();
  const rateKey = 'gi_' + sha256_(mobile + '|' + email).slice(0, 24);
  const used = Number(cache.get(rateKey) || 0);
  if (used >= 8) throw new Error('Too many requests. Please try again later.');
  cache.put(rateKey, String(used + 1), 3600);

  let amount = '';
  if (b.amount !== undefined && b.amount !== null && String(b.amount).trim() !== '') {
    const n = Math.round(Number(b.amount));
    if (!isFinite(n) || n < 1 || n > 1000000) throw new Error('Please enter a valid amount');
    amount = n;
  }

  const sh = tab_('gifts');
  const existing = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
  let ref;
  do {
    ref = 'PS-' + (side === 'groom' ? 'G' : 'B') + '-' + randomCode_(5);
  } while (existing.indexOf(ref) !== -1);

  sh.appendRow([
    ref,
    now_(),
    side === 'groom' ? 'Groom' : 'Bride',
    safe_(name),
    safe_(mobile),
    safe_(email),
    amount,
    safe_(cleanText_(b.message, 200)),
    'Initiated',
    '',
    '',
    '',
    '',
    safe_(cleanText_(b.inviteId, 16)),
  ]);

  return { ok: true, ref: ref, upiId: cfg[side].upiId, payee: cfg[side].payee, amount: amount };
}

function giftPaid_(b) {
  const ref = String(b.ref || '').trim().toUpperCase();
  if (!/^PS-[GB]-[A-Z0-9]{5}$/.test(ref)) throw new Error('Unknown reference');
  const sh = tab_('gifts');
  const row = findRow_(sh, 1, ref);
  if (!row) throw new Error('Unknown reference');

  const h = TABS.gifts.headers;
  const col = function (name) { return h.indexOf(name) + 1; };
  const utr = String(b.utr || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 30);
  const status = sh.getRange(row, col('Status')).getValue();
  if (status === 'Initiated') sh.getRange(row, col('Status')).setValue('Paid (guest confirmed)');
  if (utr) sh.getRange(row, col('UTR / Txn ID')).setValue(safe_(utr));
  if (b.amount && !sh.getRange(row, col('Amount')).getValue()) {
    const n = Math.round(Number(b.amount));
    if (isFinite(n) && n > 0 && n <= 1000000) sh.getRange(row, col('Amount')).setValue(n);
  }
  sh.getRange(row, col('Paid Marked At')).setValue(now_());

  const rec = rowObject_(sh, row, h);
  const settings = readSettings_();
  try {
    if (settings.notifyEmail) {
      MailApp.sendEmail(
        settings.notifyEmail,
        'Chadivimpulu: ' + rec['Name'] + ' (' + rec['Side'] + ' side) ' + (rec['Amount'] ? '₹' + rec['Amount'] : ''),
        'A guest has marked their gift as paid.\n\n' +
          'Reference: ' + rec['Reference'] + '\nName: ' + rec['Name'] + '\nSide: ' + rec['Side'] +
          '\nAmount: ' + (rec['Amount'] || 'not entered') + '\nMobile: ' + (rec['Mobile'] || '-') +
          '\nEmail: ' + (rec['Email'] || '-') + '\nUTR / Txn ID: ' + (rec['UTR / Txn ID'] || '-') +
          '\nMessage: ' + (rec['Message'] || '-') +
          '\n\nPlease match the reference in your UPI/bank history and mark it Received in Family Admin.'
      );
    }
    if (settings.guestEmailReceipt !== 'no' && rec['Email']) {
      MailApp.sendEmail(
        String(rec['Email']),
        'Thank you for your blessings: Pavan Krishna & Shalini',
        'Dear ' + rec['Name'] + ',\n\n' +
          'Thank you for your loving blessings and Chadivimpulu for the wedding of Pavan Krishna & Shalini.\n' +
          'Your reference is ' + rec['Reference'] + '. The family will confirm once it reflects in their account.\n\n' +
          'With love and gratitude,\nGaddam & Bandaru families'
      );
    }
  } catch (err) {
    // Mail quota or permission issue: the gift is still recorded
  }
  return { ok: true, ref: ref, status: rec['Status'] };
}

function updateGift_(b) {
  const ref = String(b.ref || '').trim().toUpperCase();
  const sh = tab_('gifts');
  const row = findRow_(sh, 1, ref);
  if (!row) throw new Error('Unknown reference');
  const h = TABS.gifts.headers;
  const col = function (name) { return h.indexOf(name) + 1; };
  if (b.status) {
    if (GIFT_STATUSES.indexOf(b.status) === -1) throw new Error('Invalid status');
    sh.getRange(row, col('Status')).setValue(b.status);
    sh.getRange(row, col('Received At')).setValue(b.status === 'Received' ? now_() : '');
  }
  if (b.thanked) sh.getRange(row, col('Thanked')).setValue('Yes · ' + now_() + (b.thankedVia ? ' · ' + cleanText_(b.thankedVia, 12) : ''));
  return { ok: true, gift: rowObject_(sh, row, h) };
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

// Run this once from the Apps Script editor (select "setup" → Run) to authorise and create the private sheet.
function setup() {
  Object.keys(TABS).forEach(tab_);
  const url = ss_().getUrl();
  Logger.log('Private Wedding Extras sheet: ' + url);
  return url;
}

function ss_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('EXTRAS_SHEET_ID');
  if (!id) {
    id = SpreadsheetApp.create('Pavan & Shalini · Wedding Extras (private)').getId();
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
