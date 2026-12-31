import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Copy, Gift, HelpCircle, IndianRupee, Loader2, Smartphone, X } from 'lucide-react';
import { TemplePillarCorners } from './TempleFrames';
import { HaldiKumkumCorners } from './TraditionalEffects';
import { cancelGift, createGiftIntent, extrasConfigured, fetchGiftConfig, markGiftPaid } from '../utils/extrasBackend';

/**
 * Chadivimpulu (ఆశీర్వాద కానుక): separate Groom-side and Bride-side UPI QR codes.
 * The guest leaves their name + mobile/email first, gets a reference (e.g. PS-G-7K2Q)
 * that travels inside the UPI payment note, then confirms "I've paid" (optional UTR).
 * The family matches the reference in their UPI history and marks it Received in Family Admin.
 */

const AMOUNTS = [501, 1116, 2116, 5116];
const PENDING_KEY = 'wed_gift_pending';
const SIDE_INFO = {
  groom: {
    label: 'Groom Side',
    person: 'Pavan Krishna',
    family: 'Gaddam family',
    te: 'పెళ్ళికొడుకు తరఫు',
    // Gold for the groom's side
    ring: 'border-[#D4AF5A]',
    soft: 'bg-[#D4AF5A]/15',
    text: 'text-[#F7D98B]',
    tile: 'bg-gradient-to-br from-[#D4AF5A] to-[#F7E7B7] text-[#3B0915]',
  },
  bride: {
    label: 'Bride Side',
    person: 'Shalini',
    family: 'Bandaru family',
    te: 'పెళ్ళికూతురు తరఫు',
    // Rose-pink for the bride's side, so the two can never look alike
    ring: 'border-[#E58AA8]',
    soft: 'bg-[#E58AA8]/15',
    text: 'text-[#F6B6CB]',
    tile: 'bg-gradient-to-br from-[#E58AA8] to-[#FBD3E0] text-[#4A0A22]',
  },
};

/** Line-art portraits: groom in a pagadi (turban), bride with maang-tikka and veil. */
function SideIcon({ side, className = 'h-10 w-10' }) {
  const groom = side === 'groom';
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="currentColor" opacity="0.12" />
      <circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      {groom ? (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {/* pagadi */}
          <path d="M14.5 19.5c0-6 4.3-9.5 9.5-9.5s9.5 3.5 9.5 9.5" />
          <path d="M14.5 19.5c3-1.6 6.2-2.4 9.5-2.4s6.5.8 9.5 2.4" />
          <path d="M17 14.5c2.2 1.4 4.5 2 7 2s4.8-.6 7-2" />
          <path d="M24 10V6.5" />
          <circle cx="24" cy="5.5" r="1.2" fill="currentColor" />
          {/* face */}
          <path d="M16.2 20.5c0 5.6 3.4 9.8 7.8 9.8s7.8-4.2 7.8-9.8" />
          <path d="M21 25.2c1.6 1 4.4 1 6 0" />
          <path d="M22.5 22h0M25.5 22h0" strokeWidth="2.2" />
          {/* sherwani collar & mala */}
          <path d="M13 41c1.5-5.5 5.6-8.6 11-8.6S33.5 35.5 35 41" />
          <path d="M20 32.8c.8 3.4 2.2 5.4 4 5.4s3.2-2 4-5.4" strokeDasharray="0.1 2.2" strokeWidth="2.2" />
        </g>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {/* veil / pallu */}
          <path d="M12 40c-.5-12 3.5-27 12-27s12.5 15 12 27" />
          {/* maang-tikka */}
          <path d="M24 13v4.2" />
          <circle cx="24" cy="18.6" r="1.4" fill="currentColor" />
          {/* face */}
          <path d="M17.2 22c0 5.2 3 9 6.8 9s6.8-3.8 6.8-9" />
          <circle cx="24" cy="22.2" r="0.9" fill="currentColor" />
          <path d="M21.6 26.6c1.5.9 3.3.9 4.8 0" />
          <path d="M21.5 23.6h0M26.5 23.6h0" strokeWidth="2.2" />
          {/* jhumkas */}
          <path d="M16.6 25.5v2.2M31.4 25.5v2.2" />
          <circle cx="16.6" cy="28.6" r="0.9" fill="currentColor" />
          <circle cx="31.4" cy="28.6" r="0.9" fill="currentColor" />
          {/* necklace */}
          <path d="M18.5 33.5c1.4 2.6 3.3 3.8 5.5 3.8s4.1-1.2 5.5-3.8" strokeDasharray="0.1 2.2" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
}

// Where each UPI app shows the 12-digit UTR (also called UPI Ref No. / UPI transaction ID)
const UTR_HELP = [
  {
    app: 'Google Pay',
    steps: 'Open GPay → tap the person / your recent payment → tap the payment → "UPI transaction ID" (12 digits).',
  },
  {
    app: 'PhonePe',
    steps: 'Tap History → tap this payment → under Transaction details copy the "UTR" number.',
  },
  {
    app: 'Paytm',
    steps: 'Tap Balance & History → tap this payment → copy the "UPI Ref No." (12 digits).',
  },
  {
    app: 'BHIM / bank app',
    steps: 'Open Transactions / History → tap this payment → copy the "UPI Ref No." or "RRN".',
  },
];

const newToken = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function upiLink({ upiId, payee, amount, ref }) {
  const p = new URLSearchParams({
    pa: upiId,
    pn: payee || 'Wedding Gift',
    tn: `Chadivimpulu ${ref}`,
    cu: 'INR',
  });
  if (amount) p.set('am', `${Number(amount).toFixed(2)}`);
  return `upi://pay?${p.toString().replace(/\+/g, '%20')}`;
}

export default function GiftSection({ guestName = '', side = 'both', inviteId = '' }) {
  const [config, setConfig] = useState(null);
  const [active, setActive] = useState(side === 'bride' ? 'bride' : 'groom');
  const [form, setForm] = useState({
    name: guestName,
    mobile: '',
    email: '',
    amount: '',
    message: '',
  });
  const [pending, setPending] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [qr, setQr] = useState('');
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [showUtrHelp, setShowUtrHelp] = useState(false);
  const [noUtrWarned, setNoUtrWarned] = useState(false);
  // Step between the form and the QR: "You are sending to the BRIDE side, right?"
  const [confirming, setConfirming] = useState(false);
  // Guards against double taps: a second tap while a request is running is ignored,
  // and the same one-time token is sent so the server never saves the gift twice
  const inFlight = useRef(false);
  const tokenRef = useRef(newToken());

  // Close on Escape, and stop the page behind from scrolling while the gift window is open
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!extrasConfigured()) return;
    fetchGiftConfig()
      .then((c) => {
        if (!c?.ok || !c.enabled || (!c.groom && !c.bride)) return;
        setConfig(c);
        setActive((cur) => (c[cur] ? cur : c.groom ? 'groom' : 'bride'));
      })
      .catch(() => {});
  }, []);

  const link = useMemo(() => (pending ? upiLink(pending) : ''), [pending]);

  useEffect(() => {
    if (!link) {
      setQr('');
      return undefined;
    }
    let alive = true;
    import('qrcode').then(({ default: QRCode }) =>
      QRCode.toDataURL(link, {
        width: 560,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#3B0915', light: '#FFFDF6' },
      }).then((url) => alive && setQr(url))
    );
    return () => {
      alive = false;
    };
  }, [link]);

  if (!config) return null;

  const sides = ['groom', 'bride'].filter((s) => config[s]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const savePending = (p) => {
    setPending(p);
    try {
      if (p) localStorage.setItem(PENDING_KEY, JSON.stringify(p));
      else localStorage.removeItem(PENDING_KEY);
    } catch {}
  };

  // Start a brand-new gift (another amount, another side, or for someone else in the family).
  // The old unpaid QR is cancelled on the server so it never shows up as a duplicate.
  const startNewGift = ({ ask = true } = {}) => {
    if (pending) {
      if (
        ask &&
        !window.confirm(
          `Start a new gift?\n\nThe QR with reference ${pending.ref} will be cancelled.\n` +
            `If you have ALREADY PAID it, tap "Cancel" here and use "I have paid" first.`
        )
      )
        return;
      cancelGift(pending.ref).catch(() => {});
    }
    savePending(null);
    tokenRef.current = newToken();
    setDone(null);
    setConfirming(false);
    setUtr('');
    setError('');
    setNoUtrWarned(false);
    setShowUtrHelp(false);
    setForm((f) => ({ ...f, amount: '', message: '' }));
  };

  const handleStart = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    setError('');
    const mobileDigits = form.mobile.replace(/\D/g, '');
    if (form.name.trim().length < 2) return setError('Please enter your name');
    if (!mobileDigits && !form.email.trim()) return setError('Please enter your mobile number or email');
    if (mobileDigits && mobileDigits.length < 10) return setError('Please enter a valid 10-digit mobile number');
    setConfirming(true);
  };

  const confirmAndCreate = async () => {
    if (inFlight.current) return;
    setError('');
    inFlight.current = true;
    setBusy(true);
    try {
      const res = await createGiftIntent({
        token: tokenRef.current,
        side: active,
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        amount: form.amount,
        message: form.message.trim(),
        inviteId,
      });
      savePending({
        ref: res.ref,
        side: active,
        upiId: res.upiId,
        payee: res.payee,
        amount: res.amount,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      tokenRef.current = newToken(); // next gift gets a fresh token
      setConfirming(false);
      setNoUtrWarned(false);
    } catch (err) {
      setError(err.message || 'Could not connect. Please try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const handlePaid = async () => {
    if (inFlight.current) return;
    setError('');
    const cleanUtr = utr.replace(/\s/g, '');
    if (cleanUtr && !/^\d{12}$/.test(cleanUtr)) {
      setError('The UTR number has exactly 12 digits. Please check it in your UPI app.');
      return;
    }
    if (!cleanUtr && !noUtrWarned) {
      setNoUtrWarned(true);
      setShowUtrHelp(true);
      setError(
        'Adding the 12-digit UTR helps the family find your gift quickly. Tap "I have paid" again to continue without it.'
      );
      return;
    }
    inFlight.current = true;
    setBusy(true);
    try {
      await markGiftPaid({ ref: pending.ref, utr: cleanUtr });
      setDone({ ...pending, hasEmail: Boolean(pending.email) });
      savePending(null);
      setUtr('');
      setNoUtrWarned(false);
      setShowUtrHelp(false);
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: {
            shower: true,
            count: 24,
            grains: 'akshintalu',
            grainCount: 120,
          },
        })
      );
    } catch (err) {
      setError(err.message || 'Could not connect. Please try again.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(pending.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const inputCls =
    'w-full rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3.5 py-2.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]';

  return (
    <section id="chadivimpulu" className="relative z-10 flex flex-col items-center px-4 py-8">
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileTap={{ scale: 0.96 }}
        className="btn-shimmer inline-flex items-center gap-2.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-7 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#F7E7B7] shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition hover:brightness-110"
      >
        <Gift className="h-5 w-5 text-[#FFF3C4]" />
        <span>{pending ? 'Continue Gift' : 'Gift'}</span>
      </motion.button>
      {pending && (
        <button
          type="button"
          onClick={() => {
            startNewGift();
            setOpen(true);
          }}
          className="mt-2 text-[10.5px] font-medium text-[#F7E7B7] underline decoration-[#D4AF5A]/60 underline-offset-4"
        >
          or make a new gift
        </button>
      )}
      <p className="mt-2 text-[10px] tracking-[0.14em] text-[#EBD399]/70">
        <span lang="te">చదివింపులు</span> · Chadivimpulu
      </p>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key="gift-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[95] flex items-start justify-center overflow-y-auto bg-black/80 px-3 py-6 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label="Chadivimpulu gift"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                className="relative my-auto w-full max-w-[380px] overflow-hidden rounded-3xl border border-[#D4AF5A]/60 bg-theme-card/95 p-4 pt-5 shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10"
              >
                <TemplePillarCorners />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="absolute right-2.5 top-2.5 z-20 rounded-full border border-[#D4AF5A]/45 bg-theme-deep/90 p-1.5 text-[#EBD399] hover:text-[#FFF3C4]"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mb-3 pr-8 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                    <span lang="te">చదివింపులు</span> · Chadivimpulu
                  </p>
                  <h3 className="gold-foil font-serif text-2xl font-semibold">Ashirvada Kanuka</h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-[#FBF7EE]/80">
                    Your presence and blessings are our greatest gift. For loved ones who wish to bless the couple, each
                    side has its own UPI QR.
                  </p>
                </div>

                {/* Groom side / Bride side: icon, person and colour make the choice unmistakable */}
                {!pending && !done && !confirming && (
                  <div className={`mb-4 grid ${sides.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}>
                    {sides.map((s) => {
                      const on = active === s;
                      const info = SIDE_INFO[s];
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setActive(s)}
                          aria-pressed={on}
                          className={`relative flex flex-col items-center rounded-2xl border-2 px-2 pb-2 pt-2.5 text-center transition ${
                            on
                              ? `${info.ring} ${info.soft} shadow-[0_0_18px_rgba(212,175,90,0.25)]`
                              : 'border-[#D4AF5A]/20 bg-theme-deep/80 opacity-70'
                          }`}
                        >
                          {on && <CheckCircle2 className={`absolute right-1.5 top-1.5 h-4 w-4 ${info.text}`} />}
                          <SideIcon side={s} className={`h-11 w-11 ${info.text}`} />
                          <span
                            className={`mt-1 block text-[11px] font-bold uppercase tracking-[0.12em] ${on ? info.text : 'text-[#EBD399]'}`}
                          >
                            {info.label}
                          </span>
                          <span className="block text-[10px] font-medium text-[#FBF7EE]/85">For {info.person}</span>
                          <span className="block text-[9px] text-[#EBD399]/70">{info.family}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {done ? (
                    <motion.div
                      key="done"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="py-4 text-center"
                    >
                      <CheckCircle2 className="mx-auto h-10 w-10 text-[#D4AF5A]" />
                      <h3 className="gold-foil mt-2 font-serif text-2xl font-semibold">Dhanyavadalu</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#FBF7EE]/90">
                        Thank you, {done.name}, for your loving blessings. The {SIDE_INFO[done.side].family} will check
                        their account and confirm.{' '}
                        {done.hasEmail
                          ? 'You will get a thank-you email with all the details once it is confirmed.'
                          : ''}
                      </p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-[#D4AF5A]">
                        Reference · {done.ref}
                      </p>
                      <div className="mt-4 flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startNewGift({ ask: false })}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A] bg-[#D4AF5A]/15 px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FFF3C4]"
                        >
                          <Gift className="h-3.5 w-3.5" /> Make another gift
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDone(null);
                            setOpen(false);
                          }}
                          className="rounded-full border border-[#D4AF5A]/45 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EBD399]"
                        >
                          Done
                        </button>
                      </div>
                    </motion.div>
                  ) : pending ? (
                    <motion.div
                      key="pay"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      <div
                        className={`flex items-center gap-3 rounded-2xl border-2 ${SIDE_INFO[pending.side].ring} ${SIDE_INFO[pending.side].soft} px-3 py-2`}
                      >
                        <SideIcon
                          side={pending.side}
                          className={`h-11 w-11 shrink-0 ${SIDE_INFO[pending.side].text}`}
                        />
                        <div className="text-left">
                          <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#EBD399]/75">
                            You are paying the
                          </p>
                          <p
                            className={`font-serif text-lg font-bold uppercase leading-tight ${SIDE_INFO[pending.side].text}`}
                          >
                            {SIDE_INFO[pending.side].label}
                          </p>
                          <p className="text-[10.5px] text-[#FBF7EE]/85">
                            For {SIDE_INFO[pending.side].person} · {SIDE_INFO[pending.side].family}
                          </p>
                        </div>
                      </div>

                      {/* QR on cream patrika paper with haldi-kumkum corners, framed in the side's colour */}
                      <div
                        className={`relative mx-auto mt-3 w-[78%] rounded-2xl border-[3px] ${SIDE_INFO[pending.side].ring} bg-[#FFFDF6] p-3 shadow-inner`}
                      >
                        <HaldiKumkumCorners inset="3%" />
                        {qr ? (
                          <img loading="lazy" decoding="async" src={qr} alt="UPI QR code" className="aspect-square w-full" />
                        ) : (
                          <div className="flex aspect-square w-full items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-[#9B1124]" />
                          </div>
                        )}
                        <p className="mt-1.5 text-center font-serif text-[13px] font-semibold text-[#5A0E17]">
                          {pending.payee}
                        </p>
                      </div>

                      <div className="mt-3 space-y-1.5 rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/85 p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#EBD399]/80">UPI ID</span>
                          <button
                            type="button"
                            onClick={copyUpi}
                            className="inline-flex items-center gap-1 font-medium text-[#FFF3C4]"
                          >
                            <span className="max-w-[170px] truncate">{pending.upiId}</span>
                            {copied ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5 text-[#D4AF5A]" />
                            )}
                          </button>
                        </div>
                        {pending.amount ? (
                          <div className="flex items-center justify-between">
                            <span className="text-[#EBD399]/80">Amount</span>
                            <span className="font-semibold text-[#FFF3C4]">{inr(pending.amount)}</span>
                          </div>
                        ) : null}
                        <div className="flex items-center justify-between">
                          <span className="text-[#EBD399]/80">Your reference</span>
                          <span className="font-semibold tracking-wider text-[#FFF3C4]">{pending.ref}</span>
                        </div>
                      </div>
                      <p className="mt-2 text-center text-[10px] leading-relaxed text-[#EBD399]/75">
                        Scan with any UPI app. The note <b className="text-[#FFF3C4]">Chadivimpulu {pending.ref}</b> is
                        added automatically so the family can recognise your blessing.
                      </p>

                      {isMobile && (
                        <a
                          href={link}
                          className="btn-shimmer mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg"
                        >
                          <Smartphone className="h-4 w-4" />
                          <span>Pay with UPI app</span>
                        </a>
                      )}

                      <div className="mt-4 border-t border-[#D4AF5A]/25 pt-3">
                        <p className="mb-2 text-center text-[10.5px] leading-relaxed text-[#FBF7EE]/85">
                          <b className="text-[#FFF3C4]">After paying</b>, copy the 12-digit{' '}
                          <b className="text-[#FFF3C4]">UTR number</b> from your UPI app, paste it below and tap{' '}
                          <b className="text-[#FFF3C4]">I have paid</b>.
                        </p>
                        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                          UTR / UPI Ref No. (12 digits)
                        </label>
                        <input
                          value={utr}
                          onChange={(e) => {
                            setUtr(e.target.value.replace(/[^\d\s]/g, '').slice(0, 16));
                            setError('');
                          }}
                          inputMode="numeric"
                          maxLength={16}
                          placeholder="e.g. 412345678901"
                          className={`${inputCls} tracking-[0.12em]`}
                        />
                        <p
                          className={`mt-1 text-right text-[9.5px] ${utr.replace(/\s/g, '').length === 12 ? 'text-emerald-400' : 'text-[#EBD399]/55'}`}
                        >
                          {utr.replace(/\s/g, '').length}/12 digits
                          {utr.replace(/\s/g, '').length === 12 ? ' ✓' : ''}
                        </p>

                        <button
                          type="button"
                          onClick={() => setShowUtrHelp((v) => !v)}
                          className="mt-1 inline-flex w-full items-center justify-between rounded-xl border border-[#D4AF5A]/35 bg-theme-deep/70 px-3 py-2 text-[10.5px] font-medium text-[#F7E7B7]"
                          aria-expanded={showUtrHelp}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <HelpCircle className="h-3.5 w-3.5 text-[#D4AF5A]" /> How do I find my UTR number?
                          </span>
                          <ChevronDown className={`h-3.5 w-3.5 transition ${showUtrHelp ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {showUtrHelp && (
                            <motion.ol
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-1.5 space-y-1.5 overflow-hidden"
                            >
                              {UTR_HELP.map((h) => (
                                <li
                                  key={h.app}
                                  className="rounded-xl border border-[#D4AF5A]/20 bg-theme-deep/60 px-3 py-2 text-[10px] leading-relaxed text-[#FBF7EE]/85"
                                >
                                  <b className="text-[#FFF3C4]">{h.app}:</b> {h.steps}
                                </li>
                              ))}
                              <li className="px-1 text-[9.5px] leading-relaxed text-[#EBD399]/70">
                                You can also find it in the bank SMS for this payment. It is always a 12-digit number
                                (for example 412345678901). Long-press it to copy.
                              </li>
                            </motion.ol>
                          )}
                        </AnimatePresence>
                        {error && <p className="mt-2 text-center text-[11px] text-rose-300">{error}</p>}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handlePaid}
                          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-[#D4AF5A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-theme-surface shadow-lg transition hover:brightness-110 disabled:opacity-60"
                        >
                          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          <span>I have paid</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => startNewGift()}
                          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/45 px-5 py-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#EBD399] hover:text-[#FFF3C4]"
                        >
                          <Gift className="h-3.5 w-3.5" /> New gift (different amount / side / person)
                        </button>
                        <p className="mt-1 text-center text-[9.5px] text-[#EBD399]/55">
                          Already paid this one? Tap <b>I have paid</b> first, then you can make another gift.
                        </p>
                      </div>
                    </motion.div>
                  ) : confirming ? (
                    <motion.div
                      key="confirm"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center"
                      role="alertdialog"
                      aria-label="Confirm which side you are sending to"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                        Please confirm
                      </p>
                      <p className="mt-1 text-xs text-[#FBF7EE]/85">You are sending your Chadivimpulu to</p>
                      <div
                        className={`mx-auto mt-3 rounded-2xl border-2 ${SIDE_INFO[active].ring} ${SIDE_INFO[active].soft} px-4 py-4`}
                      >
                        <SideIcon side={active} className={`mx-auto h-16 w-16 ${SIDE_INFO[active].text}`} />
                        <p
                          className={`mt-2 font-serif text-2xl font-bold uppercase tracking-[0.08em] ${SIDE_INFO[active].text}`}
                        >
                          {SIDE_INFO[active].label}
                        </p>
                        <p className="text-sm font-semibold text-[#FFF3C4]">
                          For {SIDE_INFO[active].person} · {SIDE_INFO[active].family}
                        </p>
                        <p className="mt-1 text-[11px] text-[#EBD399]/80" lang="te">
                          {SIDE_INFO[active].te}
                        </p>
                        <div className="mt-3 space-y-0.5 text-[11px] text-[#FBF7EE]/85">
                          <p>
                            Money goes to:{' '}
                            <b className="text-[#FFF3C4]">{config[active].payee || config[active].upiId}</b>
                          </p>
                          {form.amount && (
                            <p>
                              Amount: <b className="text-[#FFF3C4]">{inr(form.amount)}</b>
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="mt-3 text-[10.5px] leading-relaxed text-[#EBD399]/80">
                        Are you from the <b className="text-[#FFF3C4]">{SIDE_INFO[active].label.toLowerCase()}</b>? If
                        you meant the other family, tap <b className="text-[#FFF3C4]">Change side</b>.
                      </p>
                      {error && <p className="mt-2 text-[11px] text-rose-300">{error}</p>}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={confirmAndCreate}
                        className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 ${SIDE_INFO[active].ring} ${SIDE_INFO[active].tile} px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] shadow-lg transition hover:brightness-110 disabled:opacity-60`}
                      >
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        <span>Yes, {SIDE_INFO[active].label}</span>
                      </button>
                      {sides.length > 1 && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setActive((cur) => (cur === 'groom' ? 'bride' : 'groom'));
                            setConfirming(false);
                          }}
                          className="mt-2 w-full rounded-full border border-[#D4AF5A]/40 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#EBD399]"
                        >
                          Change side → {SIDE_INFO[active === 'groom' ? 'bride' : 'groom'].label}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirming(false)}
                        className="mt-1.5 w-full text-[10px] uppercase tracking-[0.14em] text-[#EBD399]/60"
                      >
                        Back
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleStart}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-2.5"
                    >
                      <p className="text-center text-[11px] text-[#EBD399]/85">
                        <span lang="te">{SIDE_INFO[active].te}</span> · so the family knows whom to thank
                      </p>
                      <input
                        value={form.name}
                        onChange={set('name')}
                        maxLength={60}
                        placeholder="Your name *"
                        className={inputCls}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={form.mobile}
                          onChange={set('mobile')}
                          inputMode="tel"
                          maxLength={15}
                          placeholder="Mobile number"
                          className={inputCls}
                        />
                        <input
                          value={form.email}
                          onChange={set('email')}
                          type="email"
                          maxLength={100}
                          placeholder="Email"
                          className={inputCls}
                        />
                      </div>
                      <p className="-mt-1 text-[9.5px] text-[#EBD399]/60">Mobile number or email, at least one</p>

                      <div>
                        <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                          <IndianRupee className="h-3 w-3" /> Amount (optional)
                        </p>
                        <div className="grid grid-cols-4 gap-1.5">
                          {AMOUNTS.map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() => setForm((f) => ({ ...f, amount: String(a) }))}
                              className={`rounded-xl border py-1.5 text-[11px] font-semibold transition ${
                                form.amount === String(a)
                                  ? 'border-[#D4AF5A] bg-[#D4AF5A]/25 text-[#FFF3C4]'
                                  : 'border-[#D4AF5A]/30 bg-theme-deep/80 text-[#EBD399]'
                              }`}
                            >
                              {inr(a)}
                            </button>
                          ))}
                        </div>
                        <input
                          value={form.amount}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              amount: e.target.value.replace(/\D/g, '').slice(0, 7),
                            }))
                          }
                          inputMode="numeric"
                          placeholder="Or enter any amount"
                          className={`${inputCls} mt-1.5`}
                        />
                      </div>

                      <textarea
                        value={form.message}
                        onChange={set('message')}
                        maxLength={200}
                        rows={2}
                        placeholder="A short blessing for the couple (optional)"
                        className={`${inputCls} resize-none`}
                      />

                      {error && <p className="text-center text-[11px] text-rose-300">{error}</p>}

                      <button
                        type="submit"
                        disabled={busy}
                        className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 disabled:opacity-60"
                      >
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
                        <SideIcon side={active} className="h-5 w-5" />
                        <span>Continue · {SIDE_INFO[active].label}</span>
                      </button>
                      <p className="text-center text-[9.5px] leading-relaxed text-[#EBD399]/55">
                        Your number or email is shared only with the family, to thank you.
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}
