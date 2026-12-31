import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SAPTAPADI } from '../data/saptapadi';

/**
 * Traditional Telugu wedding effects:
 *  AgarbattiSmoke ....... incense smoke curling up from the brass lamps
 *  DiyaScrollRail ....... a row of diyas that light one by one as the guest scrolls
 *  HaldiKumkumCorners ... turmeric & kumkum touches on the patrika corners
 *  PeacockCorners ....... gold peacock ornaments for card corners
 *  Saptapadi ............ seven kumkum footprints with the seven vows
 *  SumuhurthamMoment .... Jeelakarra-Bellam screen at the exact Muhurtham
 *  burstTalambralu ...... pearl & turmeric-rice shower (used at the Muhurtham)
 */

const gen = () => WEDDING_CONFIG.images.generated;

export function burstTalambralu(count = 170) {
  window.dispatchEvent(new CustomEvent('wedding-burst', { detail: { grains: 'talambralu', count } }));
}

/* ---------------- Agarbatti smoke ---------------- */

export function AgarbattiSmoke({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute h-[95%] w-[130%] ${className}`}>
      {[0, 1, 2].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 100"
          className="smoke-wisp absolute bottom-0 left-1/2 h-full w-[46%]"
          style={{ animationDelay: `${i * 2.1}s`, marginLeft: `${(i - 1) * 8 - 10}%` }}
        >
          <path
            d="M10 100 C 2 84, 18 72, 10 58 S 1 32, 11 18 S 16 4, 9 0"
            fill="none"
            stroke="rgba(240,234,224,0.85)"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

/* ---------------- Diyas lighting while scrolling ---------------- */

function MiniDiya({ on }) {
  return (
    <div className="relative h-[19px] w-[15px]">
      <span
        className="diya-flame absolute left-1/2 top-0 h-[10px] w-[5px] -translate-x-1/2 transition-opacity duration-700"
        style={{ opacity: on ? 1 : 0 }}
      />
      <span
        className="absolute left-1/2 top-[1px] h-[12px] w-[12px] -translate-x-1/2 rounded-full transition-opacity duration-700"
        style={{ opacity: on ? 1 : 0, boxShadow: '0 0 10px 4px rgba(255,165,60,0.55)' }}
      />
      {!on && <span className="absolute left-1/2 top-[7px] h-[3px] w-[1.5px] -translate-x-1/2 bg-[#2b1a0c]" />}
      <svg viewBox="0 0 15 8" className="absolute bottom-0 left-0 h-[8px] w-[15px]">
        <path d="M0.5 1.2 Q7.5 10.5 14.5 1.2 Q7.5 3.2 0.5 1.2 Z" fill="url(#diya-brass)" />
        <ellipse cx="7.5" cy="1.4" rx="7" ry="1.2" fill="#F7D98A" opacity="0.85" />
      </svg>
    </div>
  );
}

export function DiyaScrollRail({ visible, count = 9 }) {
  const [lit, setLit] = useState(1);

  useEffect(() => {
    // Page height is measured on resize / every few seconds, never inside a scroll event
    let max = 0;
    let raf = 0;
    const measure = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
    };
    const update = () => {
      raf = 0;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setLit(1 + Math.round(p * (count - 1)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    const timer = setInterval(measure, 3000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [count]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, delay: 0.8 }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 left-1/2 z-[35] w-full max-w-[440px] -translate-x-1/2"
        >
          <svg width="0" height="0" className="absolute">
            <defs>
              <linearGradient id="diya-brass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F3CF7A" />
                <stop offset="0.55" stopColor="#B8862E" />
                <stop offset="1" stopColor="#6E4A12" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute right-[1px] top-1/2 flex -translate-y-1/2 origin-right scale-[0.86] flex-col gap-[20px]">
            {Array.from({ length: count }).map((_, i) => (
              <MiniDiya key={i} on={i < lit} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Haldi & kumkum corner touches ---------------- */

export function HaldiKumkumCorners({ inset = '5%' }) {
  const corners = [
    { top: inset, left: inset },
    { top: inset, right: inset },
    { bottom: inset, left: inset },
    { bottom: inset, right: inset },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      {corners.map((pos, i) => (
        <span key={i} className="absolute flex items-center gap-[3px]" style={pos}>
          <span
            className="block h-[13px] w-[14px]"
            style={{
              borderRadius: '58% 42% 55% 45% / 48% 60% 40% 52%',
              background: 'radial-gradient(circle at 45% 40%, #F7C62F 0%, #E2A611 55%, rgba(214,150,10,0.55) 100%)',
              boxShadow: '0 0 2px rgba(150,95,0,0.5)',
              transform: `rotate(${i * 37}deg)`,
            }}
          />
          <span
            className="block h-[8px] w-[8px]"
            style={{
              borderRadius: '50% 46% 52% 48%',
              background: 'radial-gradient(circle at 40% 35%, #E0263F 0%, #B3122A 60%, #8E0C20 100%)',
            }}
          />
        </span>
      ))}
    </div>
  );
}

/* ---------------- Gold peacock corners ---------------- */

export function PeacockCorners({ className = 'w-[22%]', bottom = false }) {
  const src = gen().peacockCorner;
  const base = `pointer-events-none absolute z-10 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)] ${className}`;
  return (
    <>
      <img src={src} alt="" aria-hidden="true" loading="lazy" className={`${base} left-1 top-1`} />
      <img src={src} alt="" aria-hidden="true" loading="lazy" className={`${base} right-1 top-1 -scale-x-100`} />
      {bottom && (
        <>
          <img src={src} alt="" aria-hidden="true" loading="lazy" className={`${base} bottom-1 left-1 -scale-y-100`} />
          <img src={src} alt="" aria-hidden="true" loading="lazy" className={`${base} bottom-1 right-1 rotate-180`} />
        </>
      )}
    </>
  );
}

/* ---------------- Saptapadi: seven kumkum footprints ---------------- */

function KumkumFootprint({ left }) {
  return (
    <svg viewBox="0 0 40 80" className={`h-12 w-6 shrink-0 ${left ? '' : '-scale-x-100'}`} aria-hidden="true">
      <defs>
        <radialGradient id="kumkum-foot" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#E0263F" />
          <stop offset="0.7" stopColor="#B3122A" />
          <stop offset="1" stopColor="#8E0C20" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <g fill="url(#kumkum-foot)" opacity="0.92">
        <path d="M21 24 C 31 24, 35 36, 33 48 C 31 58, 29 64, 30 70 C 31 77, 25 80, 19 78 C 12 76, 11 69, 12 62 C 13 54, 8 46, 9 37 C 10 28, 14 24, 21 24 Z" />
        <ellipse cx="11" cy="17" rx="4.6" ry="5.6" />
        <ellipse cx="19.5" cy="12.5" rx="3.6" ry="4.4" />
        <ellipse cx="26.5" cy="12.8" rx="3.1" ry="3.8" />
        <ellipse cx="32" cy="15.8" rx="2.6" ry="3.2" />
        <ellipse cx="35.5" cy="20.5" rx="2.2" ry="2.7" />
      </g>
      <circle cx="21" cy="50" r="4" fill="#F2B51E" opacity="0.8" />
    </svg>
  );
}

export function Saptapadi({ lang = 'en' }) {
  const data = SAPTAPADI[lang] || SAPTAPADI.en;
  return (
    <div className="mx-auto mt-10 max-w-sm px-4">
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF5A]">{data.eyebrow}</p>
        <h3 className="gold-foil mt-1 font-serif text-2xl font-semibold">{data.title}</h3>
      </div>
      <ol className="relative mt-5 space-y-2.5">
        {/* faint path the couple walks around the fire */}
        <span className="absolute inset-y-3 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#D4AF5A]/30 to-transparent" />
        {data.vows.map((vow, i) => {
          const left = i % 2 === 0;
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.7 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className={`relative flex items-center gap-3 ${left ? 'flex-row' : 'flex-row-reverse text-right'}`}
            >
              <div className={`flex w-1/2 items-center gap-2 ${left ? 'justify-end' : 'justify-start'}`}>
                <motion.div
                  initial={{ scale: 1.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.9 }}
                  transition={{ duration: 0.45, delay: 0.25, ease: [0.3, 1.4, 0.6, 1] }}
                >
                  <KumkumFootprint left={left} />
                </motion.div>
              </div>
              <div className="w-1/2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D4AF5A]">
                  {data.step(i + 1)}
                </p>
                <p className="mt-0.5 font-serif text-[13px] leading-snug text-[#F7E7B7]">{vow}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Sumuhurtham: Jeelakarra-Bellam moment ---------------- */

const MUHURTHAM_WINDOW_MS = 90 * 60 * 1000;

export function SumuhurthamMoment({ enabled, onBell }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    const start = new Date(WEDDING_CONFIG.start).getTime();
    const preview = new URLSearchParams(window.location.search).get('sumuhurtham') === '1';
    const check = () => {
      let seen = false;
      try {
        seen = sessionStorage.getItem('wed_sumuhurtham_seen') === '1';
      } catch {}
      const now = Date.now();
      if (!seen && (preview || (now >= start && now < start + MUHURTHAM_WINDOW_MS))) {
        try {
          sessionStorage.setItem('wed_sumuhurtham_seen', '1');
        } catch {}
        setOpen(true);
        onBell?.();
        setTimeout(() => burstTalambralu(200), 700);
        return true;
      }
      return false;
    };
    if (check()) return undefined;
    const timer = setInterval(() => {
      if (check()) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [enabled, onBell]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="fixed left-1/2 top-0 z-[74] flex h-[100dvh] w-full max-w-[440px] -translate-x-1/2 flex-col items-center justify-center bg-black/88 px-6 text-center backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface/90 text-[#F7E7B7]"
          >
            <X className="h-4 w-4" />
          </button>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-square w-[72%] max-w-[290px]"
          >
            <div className="sumuhurtham-ring absolute -inset-[7%] rounded-full" />
            <div className="absolute -inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(255,190,90,0.35)_0%,transparent_65%)]" />
            <img loading="lazy" decoding="async"
              src={gen().jeelakarraBellam}
              alt="Jeelakarra-Bellam"
              className="relative h-full w-full rounded-full object-cover shadow-[0_0_60px_rgba(255,180,80,0.45)]"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.9 }}
          >
            <p lang="te" className="gold-foil font-telugu-callig mt-7 text-4xl leading-snug">
              శుభ ముహూర్తం
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D4AF5A]">
              Sumuhurtham · Jeelakarra-Bellam
            </p>
            <p className="mt-3 font-serif text-lg italic text-[#F7E7B7]">
              Pavan Krishna &amp; Shalini are now one
            </p>
            <p className="mt-1 text-xs text-[#EBD399]/80">26 February 2027 · 3:00 AM · Bless the couple</p>
            <button
              type="button"
              onClick={() => {
                onBell?.();
                burstTalambralu(200);
              }}
              className="btn-shimmer mt-6 inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Shower Talambralu</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
