import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Gift,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  Save,
  Send,
  FileSpreadsheet,
  FileText,
  Trash2,
  TriangleAlert,
  XCircle,
} from 'lucide-react';
import { LANGS } from '../data/translations';
import { buildInviteUrl, downloadCsv, inviteIdFor } from '../utils/inviteId';
import {
  adminDeleteGifts,
  adminGetGiftConfig,
  adminGetGifts,
  adminGetInvites,
  adminRegisterInvites,
  adminSaveGiftConfig,
  adminUpdateGift,
  extrasConfigured,
} from '../utils/extrasBackend';

const label = 'mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]';
const input =
  'w-full rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3.5 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]';
const chip = (on) =>
  `rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
    on ? 'border-[#D4AF5A] bg-[#D4AF5A]/25 text-[#FFF3C4]' : 'border-[#D4AF5A]/30 text-[#EBD399]/80'
  }`;
const smallBtn =
  'inline-flex items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-deep/85 px-2.5 py-1 text-[10px] font-semibold text-[#FFF3C4] transition hover:border-[#D4AF5A] disabled:opacity-50';
const goldBtn =
  'btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFF3C4] shadow disabled:opacity-60';

const waNumber = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d;
};
const openWhatsApp = (phone, text) =>
  window.open(`https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');

export function SetupNotice() {
  if (extrasConfigured()) return null;
  return (
    <p className="rounded-2xl border border-amber-300/40 bg-amber-500/10 p-3 text-[10.5px] leading-relaxed text-amber-100/90">
      Gifts and tracking are not connected on this version of the site. Publish the latest build (it uses the same
      Apps Script link as RSVPs), then reopen Family Admin.
    </p>
  );
}

/* =================== 21. Bulk personal links =================== */

function parseLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[,\t;]/).map((p) => p.trim()).filter(Boolean);
      let phone = '';
      if (parts.length > 1 && parts[parts.length - 1].replace(/\D/g, '').length >= 10) phone = parts.pop();
      return { name: parts.join(', ').slice(0, 40), phone: phone.replace(/[^\d+]/g, '') };
    })
    .filter((r) => r.name);
}

export function BulkInvitesTab({ password, baseUrl, buildMessage, onToast }) {
  const [side, setSide] = useState('groom');
  const [lang, setLang] = useState('en');
  const [text, setText] = useState('');
  const [rows, setRows] = useState([]);
  const [sent, setSent] = useState({});
  const [saving, setSaving] = useState(false);

  const generate = async () => {
    const parsed = parseLines(text).slice(0, 400);
    if (!parsed.length) return onToast?.('Add at least one family name');
    const next = parsed.map((r) => {
      const url = buildInviteUrl(baseUrl, { name: r.name, side, lang });
      return { ...r, side, lang, id: inviteIdFor(r.name, side), url, message: buildMessage(r.name, lang, url, '', side) };
    });
    setRows(next);
    setSent({});
    if (!extrasConfigured()) return onToast?.(`${next.length} links ready (tracking not connected)`);
    setSaving(true);
    try {
      const res = await adminRegisterInvites(
        password,
        next.map(({ id, name, side: s, lang: l, phone }) => ({ id, name, side: s, lang: l, phone }))
      );
      onToast?.(`${next.length} links ready · ${res.added} new, ${res.updated} updated in tracking`);
    } catch (err) {
      onToast?.(`Links ready, but tracking save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const nextUnsent = rows.findIndex((r, i) => !sent[i]);

  const send = (i) => {
    const r = rows[i];
    openWhatsApp(r.phone, r.message);
    setSent((s) => ({ ...s, [i]: true }));
  };

  const copyAll = async () => {
    const t = rows.map((r) => `${r.name}: ${r.url}`).join('\n');
    try {
      await navigator.clipboard.writeText(t);
      onToast?.('All links copied');
    } catch {}
  };

  return (
    <div className="space-y-3">
      <SetupNotice />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className={label}>Side</span>
          <div className="flex gap-1">
            {['groom', 'bride'].map((s) => (
              <button key={s} type="button" onClick={() => setSide(s)} className={chip(side === s)}>
                {s === 'groom' ? 'Groom' : 'Bride'}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className={label}>Language</span>
          <select value={lang} onChange={(e) => setLang(e.target.value)} className={input}>
            {Object.entries(LANGS).map(([code, l]) => (
              <option key={code} value={code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className={label}>Families: one per line · Name, mobile (optional)</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder={'Suresh Uncle & Family, 9876543210\nLakshmi Garu & Family, 9123456780\nRavi Mavaiah & Family'}
          className={`${input} resize-y font-mono text-[11px]`}
        />
        <p className="mt-1 text-[9.5px] text-[#EBD399]/60">
          Tip: copy two columns (Name, Mobile) from Excel or Google Sheets and paste here.
        </p>
      </div>

      <button type="button" onClick={generate} disabled={saving} className={`${goldBtn} w-full`}>
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        <span>Create {parseLines(text).length || ''} personal links</span>
      </button>

      {rows.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {nextUnsent !== -1 && (
              <button type="button" onClick={() => send(nextUnsent)} className={goldBtn}>
                <MessageCircle className="h-3.5 w-3.5" />
                <span>
                  Send next ({Object.keys(sent).length + 1}/{rows.length})
                </span>
              </button>
            )}
            <button type="button" onClick={copyAll} className={smallBtn}>
              <Copy className="h-3 w-3" /> Copy all
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsv(`invites-${side}.csv`, [
                  ['Name', 'Mobile', 'Side', 'Language', 'Invite ID', 'Link', 'Message'],
                  ...rows.map((r) => [r.name, r.phone, r.side, r.lang, r.id, r.url, r.message]),
                ])
              }
              className={smallBtn}
            >
              <Download className="h-3 w-3" /> CSV
            </button>
          </div>
          <p className="text-[9.5px] text-[#EBD399]/60">
            WhatsApp opens one chat at a time. Press “Send next”, tap send in WhatsApp, come back, repeat.
          </p>
          <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {rows.map((r, i) => (
              <li
                key={r.id + i}
                className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 ${
                  sent[i] ? 'border-emerald-400/30 bg-emerald-500/5' : 'border-[#D4AF5A]/25 bg-theme-deep/80'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-semibold text-[#FFF3C4]">{r.name}</p>
                  <p className="text-[9.5px] text-[#EBD399]/70">{r.phone || 'no mobile: choose contact in WhatsApp'}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(r.message);
                        onToast?.('Message copied');
                      } catch {}
                    }}
                    className={smallBtn}
                    aria-label="Copy message"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button type="button" onClick={() => send(i)} className={smallBtn}>
                    {sent[i] ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <MessageCircle className="h-3 w-3" />}
                    {sent[i] ? 'Sent' : 'Send'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* =================== 22. Who opened the invitation =================== */

export function OpenedTab({ password, baseUrl, buildMessage, onToast }) {
  const [invites, setInvites] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [side, setSide] = useState('all');

  const load = async () => {
    if (!extrasConfigured()) return;
    setLoading(true);
    try {
      const res = await adminGetInvites(password);
      setInvites(res.invites || []);
    } catch (err) {
      onToast?.(`Could not load: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(() => {
    const all = invites || [];
    return all
      .filter((r) => side === 'all' || r.Side.toLowerCase() === side)
      .filter((r) => {
        const opened = Number(r.Opens) > 0;
        return filter === 'all' || (filter === 'opened' ? opened : !opened);
      });
  }, [invites, filter, side]);

  const stats = useMemo(() => {
    const all = invites || [];
    const opened = all.filter((r) => Number(r.Opens) > 0).length;
    return { total: all.length, opened, notOpened: all.length - opened, doors: all.filter((r) => r['Doors Opened']).length };
  }, [invites]);

  const remind = (r) => {
    const s = r.Side === 'Bride' ? 'bride' : r.Side === 'Groom' ? 'groom' : 'both';
    const url = buildInviteUrl(baseUrl, { name: r.Name, side: s, lang: r.Language || 'en' });
    const msg = `🙏 Gentle reminder, ${r.Name}!\n\n${buildMessage(r.Name, r.Language || 'en', url, '', s)}`;
    openWhatsApp(r.Phone, msg);
  };

  return (
    <div className="space-y-3">
      <SetupNotice />
      {invites && (
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {[
            ['Sent', stats.total],
            ['Opened', stats.opened],
            ['Not yet', stats.notOpened],
            ['Doors', stats.doors],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-[#D4AF5A]/30 bg-theme-deep/80 py-2">
              <p className="gold-foil font-serif text-xl font-bold leading-none">{v}</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-[#EBD399]/80">{k}</p>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1">
        {[
          ['all', 'All'],
          ['opened', 'Opened'],
          ['not', 'Not opened'],
        ].map(([id, l]) => (
          <button key={id} type="button" onClick={() => setFilter(id)} className={chip(filter === id)}>
            {l}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-[#D4AF5A]/30" />
        {[
          ['all', 'Both'],
          ['groom', 'Groom'],
          ['bride', 'Bride'],
        ].map(([id, l]) => (
          <button key={id} type="button" onClick={() => setSide(id)} className={chip(side === id)}>
            {l}
          </button>
        ))}
        <button type="button" onClick={load} disabled={loading} className={`${smallBtn} ml-auto`}>
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <p className="text-[9.5px] text-[#EBD399]/60">
        “Doors” = guest also lit the deepam and opened the temple doors. Opens from this admin device are not counted.
      </p>
      {invites && (
        <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
          {list.length === 0 && <li className="py-4 text-center text-[11px] text-[#EBD399]/60">No invites here yet</li>}
          {list.map((r) => {
            const opened = Number(r.Opens) > 0;
            return (
              <li key={r['Invite ID']} className="flex items-center justify-between gap-2 rounded-xl border border-[#D4AF5A]/25 bg-theme-deep/80 px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-semibold text-[#FFF3C4]">
                    {r.Name} <span className="text-[9px] font-medium text-[#D4AF5A]">· {r.Side}</span>
                  </p>
                  <p className="text-[9.5px] text-[#EBD399]/70">
                    {opened ? (
                      <>
                        <Eye className="mr-0.5 inline h-2.5 w-2.5" /> {r.Opens}× · last {r['Last Opened']}
                        {r['Doors Opened'] ? ' · doors ✓' : ''}
                      </>
                    ) : (
                      'Not opened yet'
                    )}
                  </p>
                </div>
                {!opened && (
                  <button type="button" onClick={() => remind(r)} className={`${smallBtn} shrink-0`}>
                    <MessageCircle className="h-3 w-3" /> Remind
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* =================== Chadivimpulu: UPI settings & gift tracking =================== */

const STATUS_STYLE = {
  Initiated: 'text-[#EBD399]/70',
  'Paid (guest confirmed)': 'text-amber-300',
  Received: 'text-emerald-400',
  'Not received': 'text-rose-300',
  Duplicate: 'text-rose-400',
  Cancelled: 'text-[#EBD399]/45',
};

/** Finds repeated gifts: same side + same mobile/email + same amount, or the same UTR used twice. */
function findDuplicates(gifts) {
  const reasons = {};
  const add = (ref, why) => {
    reasons[ref] = reasons[ref] ? `${reasons[ref]} · ${why}` : why;
  };
  const groups = {};
  const utrs = {};
  (gifts || []).forEach((g) => {
    if (g.Status === 'Duplicate') return;
    const mobile = String(g.Mobile || '').replace(/\D/g, '').slice(-10);
    const email = String(g.Email || '').trim().toLowerCase();
    const amount = String(g.Amount || '').replace(/[^\d]/g, '');
    [mobile && `m:${mobile}`, email && `e:${email}`].filter(Boolean).forEach((c) => {
      const key = `${g.Side}|${c}|${amount}`;
      (groups[key] = groups[key] || []).push(g.Reference);
    });
    const utr = String(g['UTR / Txn ID'] || '').trim();
    if (utr) (utrs[utr] = utrs[utr] || []).push(g.Reference);
  });
  Object.values(groups).forEach((refs) => {
    const uniq = [...new Set(refs)];
    if (uniq.length > 1) uniq.forEach((r) => add(r, `Same person & amount as ${uniq.filter((x) => x !== r).join(', ')}`));
  });
  Object.values(utrs).forEach((refs) => {
    if (refs.length > 1) refs.forEach((r) => add(r, `Same UTR as ${refs.filter((x) => x !== r).join(', ')}`));
  });
  (gifts || []).forEach((g) => {
    if (g.Flag && !reasons[g.Reference]) reasons[g.Reference] = g.Flag;
  });
  return reasons;
}

const thankText = (g) =>
  `🙏 Dear ${g.Name},\n\nThank you so much for your loving blessings and Chadivimpulu for the wedding of Pavan Krishna & Shalini. ` +
  `It means a lot to our family.\n\nWith love and gratitude,\n${g.Side === 'Bride' ? 'Bandaru' : 'Gaddam'} family`;

export function GiftsTab({ password, onToast }) {
  const [cfg, setCfg] = useState(null);
  const [gifts, setGifts] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [side, setSide] = useState('all');
  const [status, setStatus] = useState('all');
  const [busyRef, setBusyRef] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [exporting, setExporting] = useState('');
  // Open/closed is decided once when settings load, never while typing (typing used to collapse it)
  const [settingsOpen, setSettingsOpen] = useState(false);

  const load = async () => {
    if (!extrasConfigured()) return;
    setLoading(true);
    try {
      const [c, g] = await Promise.all([adminGetGiftConfig(password), adminGetGifts(password)]);
      setCfg(c.config.giftsEnabled ? c.config : { ...c.config, giftsEnabled: 'yes' });
      setSettingsOpen((wasOpen) => wasOpen || (!c.config.groomUpiId && !c.config.brideUpiId));
      setGifts((g.gifts || []).reverse());
      if (g.sheetUrl) setSheetUrl(g.sheetUrl);
    } catch (err) {
      onToast?.(`Could not load: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveCfg = async (patch) => {
    const next = { ...cfg, ...(patch || {}) };
    if (next.giftsEnabled === 'yes' && !next.groomUpiId?.trim() && !next.brideUpiId?.trim()) {
      onToast?.('Enter at least one UPI ID first, then show the Gift button');
      return;
    }
    setSaving(true);
    try {
      const res = await adminSaveGiftConfig(password, next);
      setCfg(res.config);
      onToast?.(
        res.config.giftsEnabled === 'yes'
          ? 'UPI settings saved · Gift button is now live for guests'
          : 'UPI settings saved · Gift button is HIDDEN (tap the red switch to show it)'
      );
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const update = async (g, patch) => {
    if (patch.status === 'Received') {
      const ok = window.confirm(
        `Confirm ${g.Side} side gift received?\n\n` +
          `${g.Name} · ${g.Amount ? inr(String(g.Amount).replace(/[^\d]/g, '')) : 'amount not entered'}\n` +
          `UTR: ${g['UTR / Txn ID'] || 'not given'} · Ref: ${g.Reference}\n\n` +
          `Only confirm after you see this money in your bank / UPI account.` +
          (g.Email ? `\nA thank-you email will be sent to ${g.Email}.` : '')
      );
      if (!ok) return;
    }
    setBusyRef(g.Reference);
    try {
      const res = await adminUpdateGift(password, g.Reference, patch);
      setGifts((list) => list.map((x) => (x.Reference === g.Reference ? res.gift : x)));
      if (patch.status === 'Received') {
        onToast?.(
          res.emailed
            ? `Marked received · thank-you email sent to ${res.emailed}`
            : g.Email
              ? 'Marked received (email was already sent, or guest emails are switched off)'
              : 'Marked received · no email given, use WhatsApp / SMS to thank'
        );
      }
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setBusyRef('');
    }
  };

  const thank = (g, via) => {
    const msg = thankText(g);
    if (via === 'whatsapp') openWhatsApp(g.Mobile, msg);
    if (via === 'sms') {
      const sep = /iPad|iPhone|iPod/.test(navigator.userAgent) ? '&' : '?';
      window.location.href = `sms:${String(g.Mobile).replace(/[^\d+]/g, '')}${sep}body=${encodeURIComponent(msg)}`;
    }
    if (via === 'email')
      window.location.href = `mailto:${encodeURIComponent(g.Email)}?subject=${encodeURIComponent(
        'Thank you for your blessings: Pavan Krishna & Shalini'
      )}&body=${encodeURIComponent(msg)}`;
    update(g, { thanked: true, thankedVia: via });
  };

  const dupes = useMemo(() => findDuplicates(gifts), [gifts]);

  const toggleSelect = (ref) =>
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(ref)) next.delete(ref);
      else next.add(ref);
      return next;
    });

  // Delete fake / test / duplicate entries. The server moves them to the "Deleted_Gifts" tab (not lost).
  const removeGifts = async (refs) => {
    if (!refs.length) return;
    const items = gifts.filter((g) => refs.includes(g.Reference));
    if (items.some((g) => g.Status === 'Received')) {
      if (!window.confirm('Some selected gifts are marked RECEIVED (real money). Delete them anyway?')) return;
    }
    const preview = items
      .slice(0, 6)
      .map((g) => `• ${g.Reference} · ${g.Name} · ${g.Amount ? inr(String(g.Amount).replace(/[^\d]/g, '')) : '-'} · ${g.Status}`)
      .join('\n');
    const ok = window.confirm(
      `Delete ${refs.length} ${refs.length === 1 ? 'entry' : 'entries'} from the Gifts list?\n\n${preview}${
        items.length > 6 ? `\n…and ${items.length - 6} more` : ''
      }\n\nThey are moved to the "Deleted_Gifts" tab of the Google Sheet, so nothing is lost.`
    );
    if (!ok) return;
    setBusyRef(refs.length === 1 ? refs[0] : '__bulk__');
    try {
      const res = await adminDeleteGifts(password, refs, 'Removed from Family Admin');
      setGifts((list) => list.filter((g) => !refs.includes(g.Reference)));
      setSelected(new Set());
      setSelecting(false);
      onToast?.(`${res.deleted} ${res.deleted === 1 ? 'entry' : 'entries'} deleted (kept in Deleted_Gifts tab)`);
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setBusyRef('');
    }
  };

  const exportTitle = () =>
    [
      side === 'all' ? 'Both sides' : side === 'groom' ? 'Groom side' : 'Bride side',
      status === 'all'
        ? 'all statuses'
        : status === 'dupes'
          ? 'duplicates'
          : { 'Paid (guest confirmed)': 'to verify', Initiated: 'started' }[status] || status.toLowerCase(),
    ].join(' · ');

  const runExport = async (kind) => {
    setExporting(kind);
    try {
      const mod = await import('../utils/giftExport');
      const fn = kind === 'pdf' ? mod.exportGiftsPdf : mod.exportGiftsExcel;
      await fn(list, { title: exportTitle(), dupes });
      onToast?.(`${kind === 'pdf' ? 'PDF' : 'Excel'} downloaded · ${list.length} entries (${exportTitle()})`);
    } catch (err) {
      onToast?.(`Could not create the file: ${err.message}`);
    } finally {
      setExporting('');
    }
  };
  const dupeCount = Object.keys(dupes).length;

  const list = useMemo(
    () =>
      (gifts || [])
        .filter((g) => side === 'all' || g.Side.toLowerCase() === side)
        .filter((g) => (status === 'dupes' ? Boolean(dupes[g.Reference]) : status === 'all' || g.Status === status)),
    [gifts, side, status, dupes]
  );

  const totals = useMemo(() => {
    const t = { groom: { r: 0, p: 0, n: 0 }, bride: { r: 0, p: 0, n: 0 } };
    (gifts || []).forEach((g) => {
      const k = g.Side === 'Bride' ? 'bride' : 'groom';
      const amt = Number(String(g.Amount).replace(/[^\d.]/g, '')) || 0;
      if (g.Status === 'Received') t[k].r += amt;
      if (g.Status === 'Paid (guest confirmed)') t[k].p += amt;
      if (g.Status === 'Received' || g.Status === 'Paid (guest confirmed)') t[k].n += 1;
    });
    return t;
  }, [gifts]);

  const setField = (k) => (e) => setCfg((c) => ({ ...c, [k]: e.target.value }));
  const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-3">
      <SetupNotice />
      {extrasConfigured() && !cfg && (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-[#D4AF5A]" />
        </div>
      )}

      {cfg && (
        <details className="rounded-2xl border border-[#D4AF5A]/35 bg-theme-deep/70 p-3" open={settingsOpen}
          onToggle={(e) => setSettingsOpen(e.currentTarget.open)}
        >
          <summary className="cursor-pointer text-[11px] font-semibold text-[#FFF3C4]">
            <Gift className="mr-1 inline h-3.5 w-3.5 text-[#D4AF5A]" /> UPI settings · Chadivimpulu{' '}
            <span className={cfg.giftsEnabled === 'yes' ? 'text-emerald-400' : 'text-[#EBD399]/60'}>
              ({cfg.giftsEnabled === 'yes' ? 'shown to guests' : 'hidden'})
            </span>
          </summary>
          <div className="mt-3 space-y-2.5">
            {/* Big, obvious switch: tapping it saves straight away */}
            <button
              type="button"
              disabled={saving}
              onClick={() => saveCfg({ giftsEnabled: cfg.giftsEnabled === 'yes' ? 'no' : 'yes' })}
              className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-60 ${
                cfg.giftsEnabled === 'yes'
                  ? 'border-emerald-400/60 bg-emerald-500/15'
                  : 'border-rose-400/60 bg-rose-500/15'
              }`}
            >
              <span>
                <span className="block text-[11px] font-semibold text-[#FFF3C4]">
                  Gift button on the website: {cfg.giftsEnabled === 'yes' ? 'SHOWN' : 'HIDDEN'}
                </span>
                <span className="block text-[9.5px] text-[#EBD399]/75">
                  {cfg.giftsEnabled === 'yes' ? 'Guests can see it. Tap to hide.' : 'Guests cannot see it. Tap to show.'}
                </span>
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  cfg.giftsEnabled === 'yes' ? 'bg-emerald-500' : 'bg-[#EBD399]/25'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    cfg.giftsEnabled === 'yes' ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </span>
            </button>
            {['groom', 'bride'].map((s) => (
              <div key={s} className="rounded-xl border border-[#D4AF5A]/25 p-2.5">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                  {s === 'groom' ? 'Groom side · Gaddam' : 'Bride side · Bandaru'}
                </p>
                <input value={cfg[`${s}UpiId`]} onChange={setField(`${s}UpiId`)} placeholder="UPI ID, e.g. name@okhdfcbank" className={input} />
                <input
                  value={cfg[`${s}Payee`]}
                  onChange={setField(`${s}Payee`)}
                  placeholder="Account holder name (shown on QR)"
                  className={`${input} mt-1.5`}
                />
              </div>
            ))}
            <div>
              <span className={label}>Email me when a guest marks paid (optional)</span>
              <input value={cfg.notifyEmail} onChange={setField('notifyEmail')} type="email" placeholder="family@gmail.com" className={input} />
            </div>
            <label className="flex items-center gap-2 text-[11px] text-[#FBF7EE]">
              <input
                type="checkbox"
                checked={cfg.guestEmailReceipt !== 'no'}
                onChange={(e) => setCfg((c) => ({ ...c, guestEmailReceipt: e.target.checked ? 'yes' : 'no' }))}
              />
              Send guests an automatic thank-you email (if they gave an email)
            </label>
            <button type="button" onClick={() => saveCfg()} disabled={saving || !cfg} className={`${goldBtn} w-full`}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save UPI settings</span>
            </button>
          </div>
        </details>
      )}

      {gifts && (
        <>
          <div className="grid grid-cols-2 gap-1.5 text-center">
            {['groom', 'bride'].map((s) => (
              <div key={s} className="rounded-xl border border-[#D4AF5A]/30 bg-theme-deep/80 p-2">
                <p className="text-[9px] uppercase tracking-[0.14em] text-[#D4AF5A]">{s === 'groom' ? 'Groom side' : 'Bride side'}</p>
                <p className="gold-foil font-serif text-lg font-bold">{inr(totals[s].r)}</p>
                <p className="text-[9px] text-[#EBD399]/75">
                  received · {inr(totals[s].p)} to verify · {totals[s].n} {totals[s].n === 1 ? 'gift' : 'gifts'}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {[
              ['all', 'All'],
              ['Paid (guest confirmed)', 'To verify'],
              ['Received', 'Received'],
              ['Initiated', 'Started'],
              ['Cancelled', 'Cancelled'],
            ].map(([id, l]) => (
              <button key={id} type="button" onClick={() => setStatus(id)} className={chip(status === id)}>
                {l}
              </button>
            ))}
            {dupeCount > 0 && (
              <button
                type="button"
                onClick={() => setStatus('dupes')}
                className={`${chip(status === 'dupes')} !border-rose-400/70 !text-rose-200`}
              >
                ⚠ Duplicates ({dupeCount})
              </button>
            )}
            <span className="mx-1 h-4 w-px bg-[#D4AF5A]/30" />
            {[
              ['all', 'Both'],
              ['groom', 'Groom'],
              ['bride', 'Bride'],
            ].map(([id, l]) => (
              <button key={id} type="button" onClick={() => setSide(id)} className={chip(side === id)}>
                {l}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={load} disabled={loading} className={smallBtn}>
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button type="button" onClick={() => runExport('excel')} disabled={!!exporting} className={smallBtn}>
              {exporting === 'excel' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileSpreadsheet className="h-3 w-3 text-emerald-400" />} Excel
            </button>
            <button type="button" onClick={() => runExport('pdf')} disabled={!!exporting} className={smallBtn}>
              {exporting === 'pdf' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3 text-rose-300" />} PDF
            </button>
            <button
              type="button"
              onClick={() => {
                setSelecting((v) => !v);
                setSelected(new Set());
              }}
              className={`${smallBtn} ${selecting ? '!border-rose-400/70 !text-rose-200' : ''}`}
            >
              <Trash2 className="h-3 w-3" /> {selecting ? 'Done' : 'Select'}
            </button>
            {sheetUrl && (
              <a href={sheetUrl} target="_blank" rel="noopener noreferrer" className={smallBtn}>
                <Eye className="h-3 w-3" /> Open Google Sheet
              </a>
            )}
          </div>
          <p className="text-[9.5px] leading-relaxed text-[#EBD399]/60">
            Match each reference (e.g. PS-G-7K2Q) with the note in your UPI / bank history, then mark Received.
          </p>

          {selecting && (
            <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-950/80 p-2 text-[10px] text-rose-100">
              <span className="font-semibold">{selected.size} selected</span>
              <button type="button" onClick={() => setSelected(new Set(list.map((g) => g.Reference)))} className={smallBtn}>
                Select all shown ({list.length})
              </button>
              {selected.size > 0 && (
                <button type="button" onClick={() => setSelected(new Set())} className={smallBtn}>
                  Clear
                </button>
              )}
              <button
                type="button"
                disabled={!selected.size || busyRef === '__bulk__'}
                onClick={() => removeGifts([...selected])}
                className={`${smallBtn} !border-rose-400 !bg-rose-600/40 !text-white disabled:opacity-50`}
              >
                {busyRef === '__bulk__' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />} Delete
                selected
              </button>
            </div>
          )}
          <ul className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
            {list.length === 0 && <li className="py-4 text-center text-[11px] text-[#EBD399]/60">No gifts here yet</li>}
            {list.map((g) => (
              <li
                key={g.Reference}
                className={`rounded-xl border p-2.5 ${
                  dupes[g.Reference] || g.Status === 'Duplicate'
                    ? 'border-rose-500/80 bg-rose-950/60 ring-1 ring-rose-500/40'
                    : 'border-[#D4AF5A]/25 bg-theme-deep/80'
                }`}
              >
                {selecting && (
                  <label className="mb-1.5 flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-rose-100">
                    <input
                      type="checkbox"
                      checked={selected.has(g.Reference)}
                      onChange={() => toggleSelect(g.Reference)}
                      className="h-4 w-4 accent-rose-500"
                    />
                    Select to delete
                  </label>
                )}
                {(dupes[g.Reference] || g.Status === 'Duplicate') && (
                  <p className="mb-1.5 flex items-start gap-1 rounded-lg bg-rose-500/20 px-2 py-1 text-[9.5px] font-semibold text-rose-200">
                    <TriangleAlert className="mt-px h-3 w-3 shrink-0" />
                    <span>{g.Status === 'Duplicate' ? 'Marked as duplicate (not counted in totals)' : `Possible duplicate: ${dupes[g.Reference]}`}</span>
                  </p>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-[#FFF3C4]">
                      {g.Name} <span className="text-[9px] font-medium text-[#D4AF5A]">· {g.Side}</span>
                    </p>
                    <p className="text-[9.5px] text-[#EBD399]/75">
                      {g.Reference} · {g.Created}
                    </p>
                    <p className="text-[9.5px] text-[#EBD399]/75">
                      {[g.Mobile, g.Email].filter(Boolean).join(' · ')}
                      {g['UTR / Txn ID'] ? ` · UTR ${g['UTR / Txn ID']}` : ''}
                    </p>
                    {g.Message && <p className="mt-0.5 text-[10px] italic text-[#F7E7B7]/80">“{g.Message}”</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-serif text-sm font-bold text-[#FFF3C4]">{g.Amount ? inr(g.Amount) : '—'}</p>
                    <p className={`text-[9px] font-semibold ${STATUS_STYLE[g.Status] || ''}`}>{g.Status}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {g.Status !== 'Received' && (
                    <button type="button" disabled={busyRef === g.Reference} onClick={() => update(g, { status: 'Received' })} className={smallBtn}>
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Received
                    </button>
                  )}
                  {g.Status !== 'Not received' && g.Status !== 'Initiated' && (
                    <button type="button" disabled={busyRef === g.Reference} onClick={() => update(g, { status: 'Not received' })} className={smallBtn}>
                      <XCircle className="h-3 w-3 text-rose-300" /> Not found
                    </button>
                  )}
                  {dupes[g.Reference] && g.Status !== 'Duplicate' && g.Status !== 'Received' && (
                    <button
                      type="button"
                      disabled={busyRef === g.Reference}
                      onClick={() => update(g, { status: 'Duplicate' })}
                      className={`${smallBtn} !border-rose-400/60 !text-rose-200`}
                    >
                      <TriangleAlert className="h-3 w-3" /> Mark duplicate
                    </button>
                  )}
                  {g.Mobile && g.Status !== 'Duplicate' && (
                    <button type="button" onClick={() => thank(g, 'whatsapp')} className={smallBtn}>
                      <MessageCircle className="h-3 w-3" /> Thank
                    </button>
                  )}
                  {g.Mobile && (
                    <button type="button" onClick={() => thank(g, 'sms')} className={smallBtn}>
                      <MessageSquare className="h-3 w-3" /> SMS
                    </button>
                  )}
                  {g.Email && (
                    <button type="button" onClick={() => thank(g, 'email')} className={smallBtn}>
                      <Mail className="h-3 w-3" /> Email
                    </button>
                  )}
                  {g.Thanked && <span className="self-center text-[9px] text-emerald-400/80">✓ thanked</span>}
                  <button
                    type="button"
                    disabled={busyRef === g.Reference}
                    onClick={() => removeGifts([g.Reference])}
                    className={`${smallBtn} ml-auto !border-rose-400/40 !text-rose-200`}
                    aria-label={`Delete ${g.Reference}`}
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
