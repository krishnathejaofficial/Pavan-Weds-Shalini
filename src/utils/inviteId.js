// Short, stable ID for each personal invite link (same name + side → same ID),
// so "who opened the invitation" can be tracked without storing anything extra.
export function inviteIdFor(name, side = 'both') {
  const key = `${String(name || '').trim().toLowerCase().replace(/\s+/g, ' ')}|${side}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(7, '0').slice(-7);
}

export function buildInviteUrl(baseUrl, { name, side, lang }) {
  const params = new URLSearchParams();
  if (name?.trim()) params.set('to', name.trim());
  if (lang) params.set('lang', lang);
  if (side) params.set('side', side);
  if (name?.trim()) params.set('i', inviteIdFor(name, side));
  return `${baseUrl}?${params.toString()}`;
}

export function csvCell(v) {
  const s = String(v ?? '');
  const guarded = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

export function downloadCsv(filename, rows) {
  const text = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
