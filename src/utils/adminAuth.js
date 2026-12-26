/* ============ ADMIN AUTH HELPERS ============
 * The real admin check happens in the Google Apps Script (server side).
 * This file only handles the OFFLINE fallback (when the Sheet can't be reached),
 * which unlocks the invite-link generator on this device.
 *
 * No plaintext password is shipped in the website bundle: only a salted
 * SHA-256 fingerprint. To change the fallback password, run:
 *   node -e "console.log(require('crypto').createHash('sha256').update('pavan-shalini-2027::' + 'NEW_PASSWORD').digest('hex'))"
 * and paste the result into ADMIN_FALLBACK_HASH below.
 */
const SALT = 'pavan-shalini-2027::';
export const ADMIN_FALLBACK_HASH =
  '405d4c5733d4aef8ecb9e63781895bc785dabee533ecbc117d10d108fadfbf95';

export const LOCAL_PWD_HASH_KEY = 'wed_admin_pwd_hash';
const LEGACY_LOCAL_PWD_KEY = 'wed_admin_pwd'; // old builds stored plaintext here
const LOCKOUT_KEY = 'wed_admin_lock';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

export async function hashAdminPassword(password) {
  const data = new TextEncoder().encode(SALT + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Migrates any plaintext password saved by older builds into a hash. */
async function getLocalExpectedHash() {
  try {
    const legacy = localStorage.getItem(LEGACY_LOCAL_PWD_KEY);
    if (legacy) {
      const h = await hashAdminPassword(legacy);
      localStorage.setItem(LOCAL_PWD_HASH_KEY, h);
      localStorage.removeItem(LEGACY_LOCAL_PWD_KEY);
      return h;
    }
    return localStorage.getItem(LOCAL_PWD_HASH_KEY) || ADMIN_FALLBACK_HASH;
  } catch {
    return ADMIN_FALLBACK_HASH;
  }
}

export async function matchesLocalPassword(password) {
  try {
    const [entered, expected] = await Promise.all([
      hashAdminPassword(password),
      getLocalExpectedHash(),
    ]);
    return entered === expected;
  } catch {
    return false;
  }
}

export async function saveLocalPassword(password) {
  try {
    localStorage.setItem(LOCAL_PWD_HASH_KEY, await hashAdminPassword(password));
    localStorage.removeItem(LEGACY_LOCAL_PWD_KEY);
  } catch {}
}

/* ---- Brute-force guard: 5 wrong tries => 60s cool-down (per device) ---- */
function readLock() {
  try {
    return JSON.parse(localStorage.getItem(LOCKOUT_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getLockoutRemainingMs() {
  const { until = 0 } = readLock();
  return Math.max(0, until - Date.now());
}

export function recordFailedAttempt() {
  const lock = readLock();
  const fails = (Number(lock.fails) || 0) + 1;
  const next = fails >= MAX_ATTEMPTS ? { fails: 0, until: Date.now() + LOCKOUT_MS } : { fails, until: 0 };
  try {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(next));
  } catch {}
}

export function clearFailedAttempts() {
  try {
    localStorage.removeItem(LOCKOUT_KEY);
  } catch {}
}
