import { WEDDING_CONFIG } from '../data/weddingConfig';

// Client for backend/WeddingExtras.gs (bulk invites, opened tracking, Chadivimpulu gifts)
const ENDPOINT = WEDDING_CONFIG.extrasEndpoint;

export const extrasConfigured = () => Boolean(ENDPOINT);

async function get(action) {
  if (!ENDPOINT) throw new Error('Extras backend not configured');
  const sep = ENDPOINT.includes('?') ? '&' : '?';
  const res = await fetch(`${ENDPOINT}${sep}action=${encodeURIComponent(action)}&t=${Date.now()}`, { redirect: 'follow' });
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

async function post(payload) {
  if (!ENDPOINT) throw new Error('Extras backend not configured');
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    // text/plain avoids a CORS preflight on Apps Script
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    redirect: 'follow',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Network error');
  const data = await res.json();
  if (!data?.ok) throw new Error(data?.error || 'Request failed');
  return data;
}

// Guest side
export const fetchGiftConfig = () => get('giftConfig');
export const logInviteOpen = (d) => post({ action: 'open', ...d });
export const createGiftIntent = (d) => post({ action: 'giftIntent', ...d });
export const markGiftPaid = (d) => post({ action: 'giftPaid', ...d });
export const cancelGift = (ref) => post({ action: 'giftCancel', ref });

// Family Admin
export const adminRegisterInvites = (password, invites) => post({ action: 'adminRegisterInvites', password, invites });
export const adminGetInvites = (password) => post({ action: 'adminGetInvites', password });
export const adminGetGifts = (password) => post({ action: 'adminGetGifts', password });
export const adminGetGiftConfig = (password) => post({ action: 'adminGetGiftConfig', password });
export const adminSaveGiftConfig = (password, config) => post({ action: 'adminSaveGiftConfig', password, config });
export const adminDeleteGifts = (password, refs, reason) => post({ action: 'adminDeleteGifts', password, refs, reason });
export const adminUpdateGift = (password, ref, patch) => post({ action: 'adminUpdateGift', password, ref, ...patch });
