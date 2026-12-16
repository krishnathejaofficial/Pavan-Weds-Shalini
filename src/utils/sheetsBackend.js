import { WEDDING_CONFIG } from '../data/weddingConfig';

const ENDPOINT = WEDDING_CONFIG.googleSheetEndpoint;

export async function fetchSheetState(signal) {
  if (!ENDPOINT) return null;
  const sep = ENDPOINT.includes('?') ? '&' : '?';
  const res = await fetch(`${ENDPOINT}${sep}t=${Date.now()}`, {
    method: 'GET',
    redirect: 'follow',
    signal,
  });
  if (!res.ok) throw new Error('Failed to fetch sheet data');
  return res.json();
}

async function postToSheet(payload) {
  if (!ENDPOINT) throw new Error('Google Sheet endpoint not configured');
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    // Send text/plain to avoid CORS preflight OPTIONS on Google Apps Script
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    redirect: 'follow',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to submit to Google Sheet');
  return res.json();
}

export function sendBlessingToSheet() {
  return postToSheet({ action: 'bless' });
}

export function submitWishToSheet({ name, city, message }) {
  return postToSheet({ action: 'wish', name, city, message });
}

export function submitRsvpToSheet({ name, phone, guests, events, stayHelp, songRequest }) {
  return postToSheet({
    action: 'rsvp',
    name,
    phone,
    guests,
    events,
    stayHelp,
    songRequest,
  });
}

export function verifyAdminWithSheet(password) {
  return postToSheet({ action: 'adminVerify', password });
}

export function fetchAdminRsvpsFromSheet(password) {
  return postToSheet({ action: 'adminGetRsvps', password });
}

export function deleteWishFromSheet({ password, row, name, message }) {
  return postToSheet({ action: 'deleteWish', password, row, name, message });
}

export function changeAdminPasswordInSheet({ currentPassword, newPassword }) {
  return postToSheet({ action: 'changePassword', currentPassword, newPassword });
}
