import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CalendarPlus, ChevronDown, MapPin, Radio, RotateCcw, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { downloadWeddingICS } from '../utils/dateFormat';
import { SacredMandala3D, TempleToranStrip } from './HinduSymbols';
import Tilt3DCard from './Tilt3DCard';

const pad = (n) => String(n).padStart(2, '0');

function getISTDateKey(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(5px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
});

/**
 * First Screen right after opening the Golden Temple Doors:
 * Couple Photo + Couple Names + Countdown / Wedding Day Live Mode + Calendar CTA.
 */
export default function HeroSection({ t, side = 'both', unveiled, onToast, onActionSound, onRevealSound }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [previewLive, setPreviewLive] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);

  const revealSpecialDate = (e) => {
    if (dateRevealed) return;
    setScratchPct(100);
    setDateRevealed(true);
    onRevealSound?.();
    const rect = e?.currentTarget?.getBoundingClientRect?.();
    window.dispatchEvent(
      new CustomEvent('wedding-burst', {
        detail: {
          shower: true,
          count: 48,
          x: rect ? rect.left + rect.width / 2 : Math.min(window.innerWidth, 440) / 2,
          y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.55,
        },
      })
    );
  };

  const istToday = getISTDateKey();
  const isActualWeddingDay = istToday === '2027-02-25' || istToday === '2027-02-26';
  const showLiveMode = isActualWeddingDay || previewLive;
  const activeDay = istToday === '2027-02-25' ? 1 : 2;

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(WEDDING_CONFIG.start) - Date.now()) / 1000));
      setTimeLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 pb-8 pt-24 text-center"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-theme-outer/75 via-theme-deep/65 to-transparent" />
      <TempleToranStrip />

      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Sacred Ganesha Blessing Pill */}
        <motion.div
          {...(unveiled ? fadeUp(0.08) : {})}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/50 bg-theme-card/90 px-3.5 py-1.5 shadow-lg backdrop-blur-sm"
        >
          <img
            src={WEDDING_CONFIG.images.royalCrest}
            alt=""
            className="h-5 w-5 rounded-full border border-[#D4AF5A]/75 object-cover"
          />
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBD399]">
            {t.blessing}
          </span>
        </motion.div>

        {/* Hindu Temple-Arch Couple Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93, rotateX: 8 }}
          animate={unveiled ? { opacity: 1, scale: 1, rotateX: 0 } : {}}
          transition={{ duration: 0.95, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-5 w-full max-w-[300px]"
        >
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <SacredMandala3D size={340} className="opacity-45" />
          </div>

          <Tilt3DCard maxTilt={7} className="rounded-t-[165px] rounded-b-3xl">
            <div className="relative overflow-hidden rounded-t-[165px] rounded-b-3xl border-2 border-[#D4AF5A]/80 bg-theme-deep p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
              <div className="relative aspect-[5/4] overflow-hidden rounded-t-[156px] rounded-b-2xl border border-[#D4AF5A]/35">
                <motion.img
                  src={WEDDING_CONFIG.heroPhoto}
                  alt="Pavan Krishna & Shalini"
                  initial={{ scale: 1.06 }}
                  animate={unveiled ? { scale: [1.0, 1.07, 1.0] } : {}}
                  transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full object-cover object-[48%_22%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-theme-outer/75 via-transparent to-transparent" />
              </div>
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* Couple Names */}
        <motion.div {...(unveiled ? fadeUp(0.28) : {})} className="w-full">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D4AF5A]">
            {t.heroEyebrow || 'Subha Vivaha Mahotsavam'}
          </p>
          <h1 className="gold-foil mt-1 font-serif text-[clamp(1.95rem,7.8vw,2.55rem)] font-semibold leading-tight tracking-wide">
            {side === 'bride' ? (
              <>
                {t.bshort} <span className="italic font-normal">&amp;</span> {t.gshort}
              </>
            ) : (
              <>
                {t.gshort} <span className="italic font-normal">&amp;</span> {t.bshort}
              </>
            )}
          </h1>
        </motion.div>

        {/* Countdown OR Wedding Day Live Mode */}
        <motion.div
          {...(unveiled ? fadeUp(0.4) : {})}
          className="mt-4 w-full max-w-[340px]"
        >
          {showLiveMode ? (
            <div className="rounded-3xl border border-[#D4AF5A] bg-theme-card/95 p-4 text-center shadow-[0_18px_45px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/60 bg-theme-outer/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F7E7B7]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>{t.liveHappening}</span>
              </div>

              <div className="mt-3 space-y-2 text-left">
                <div
                  className={`rounded-2xl border p-2.5 ${
                    activeDay === 1
                      ? 'border-[#D4AF5A] bg-theme-elevated/85'
                      : 'border-[#D4AF5A]/30 bg-theme-surface/80'
                  }`}
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    25 Feb 2027 · {t.liveDay1Title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#FBF7EE]/90">{t.liveDay1Desc}</p>
                </div>

                <div
                  className={`rounded-2xl border p-2.5 ${
                    activeDay === 2
                      ? 'border-[#D4AF5A] bg-theme-elevated/85'
                      : 'border-[#D4AF5A]/30 bg-theme-surface/80'
                  }`}
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    26 Feb 2027 · {t.liveDay2Title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#FBF7EE]/90">{t.liveDay2Desc}</p>
                </div>
              </div>

              <a
                href={WEDDING_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7E7B7]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.liveNavigate}</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {[
                { val: timeLeft.d, label: t.days },
                { val: pad(timeLeft.h), label: t.hrs },
                { val: pad(timeLeft.m), label: t.min },
                { val: pad(timeLeft.s), label: t.sec },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col items-center rounded-2xl border border-[#D4AF5A]/50 bg-theme-card/90 px-1 py-2.5 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-md"
                >
                  <span className="gold-foil font-serif text-2xl font-bold leading-none">
                    {item.val}
                  </span>
                  <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#EBD399]/90">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Interactive Special Date Reveal Card */}
        <motion.div
          {...(unveiled ? fadeUp(0.5) : {})}
          className="mt-4 w-full max-w-[340px]"
        >
          <AnimatePresence mode="wait">
            {!dateRevealed ? (
              <motion.button
                key="sealed-date"
                type="button"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04, filter: 'blur(4px)' }}
                onClick={revealSpecialDate}
                onPointerMove={(e) => {
                  if (e.buttons === 1 || e.pointerType === 'touch') {
                    setScratchPct((p) => {
                      const next = p + 18;
                      if (next >= 100) revealSpecialDate(e);
                      return next;
                    });
                  }
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="group relative w-full overflow-hidden rounded-2xl border-2 border-[#FFF3C4]/80 bg-gradient-to-r from-[#B88428] via-[#F7E7B7] to-[#C89432] p-3.5 text-[#3F0812] shadow-[0_12px_34px_rgba(212,175,90,0.45)]"
              >
                {/* Animated Metallic Sheen */}
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#5A0E17]/30 bg-[#5A0E17] text-[#FFF3C4] shadow-md">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                  </div>

                  <div className="flex-1 text-left">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#5A0E17]/85">
                      {t.std || 'Save the Date'}
                    </p>
                    <p className="font-serif text-[15px] font-bold leading-tight text-[#3A060F]">
                      {t.scratchHint || 'Tap or Rub Gold Seal to Reveal Date'}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#5A0E17] px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#FFF3C4] shadow">
                    Reveal
                  </span>
                </div>

                {scratchPct > 0 && scratchPct < 100 && (
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#5A0E17]/20">
                    <div
                      className="h-full bg-[#5A0E17] transition-all duration-100"
                      style={{ width: `${scratchPct}%` }}
                    />
                  </div>
                )}
              </motion.button>
            ) : (
              <motion.div
                key="revealed-date"
                initial={{ opacity: 0, scale: 0.9, rotateX: -12 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 18 }}
                className="relative overflow-hidden rounded-2xl border border-[#D4AF5A]/80 bg-theme-card/95 p-3 shadow-[0_14px_40px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#FFF3C4]/15"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    <Calendar className="h-3 w-3" />
                    <span>February 2027 · Shubha Dates</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setScratchPct(0);
                      setDateRevealed(false);
                    }}
                    title="Seal again"
                    className="rounded-full p-1 text-[#EBD399]/60 hover:text-[#FFF3C4]"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-2.5 py-2 text-center">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                      Thu · 25 Feb
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-bold text-[#FFF3C4]">
                      Reception · 6 PM
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#D4AF5A]/70 bg-gradient-to-b from-theme-elevated/90 to-theme-deep px-2.5 py-2 text-center">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
                      Fri · 26 Feb
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-bold text-[#FFF3C4]">
                      Muhurtham · 3–4 AM
                    </p>
                  </div>
                </div>

                <div className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/30 bg-theme-deep/75 px-3 py-1 text-[10.5px] font-medium text-[#F7E7B7]">
                  <MapPin className="h-3 w-3 text-[#D4AF5A]" />
                  <span>{WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Calendar & Live Mode Controls (brought directly onto the First Screen) */}
        <motion.div
          {...(unveiled ? fadeUp(0.6) : {})}
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
        >
          <button
            type="button"
            onClick={() => {
              onActionSound?.();
              downloadWeddingICS({
                reception: WEDDING_CONFIG.reception,
                start: WEDDING_CONFIG.start,
                address: WEDDING_CONFIG.address,
              });
              onToast?.(t.calAdded);
            }}
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[#F7E7B7]" />
            <span>{t.cal}</span>
          </button>

          {!isActualWeddingDay && (
            <button
              type="button"
              onClick={() => {
                onActionSound?.();
                setPreviewLive((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-theme-card/90 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EBD399] transition hover:border-[#D4AF5A] active:scale-95"
            >
              <Radio className="h-3 w-3 text-[#D4AF5A]" />
              <span>{previewLive ? t.livePreviewOff : t.livePreviewOn}</span>
            </button>
          )}
        </motion.div>

        {/* Scroll Prompt */}
        <motion.a
          href="#patrika"
          initial={{ opacity: 0 }}
          animate={unveiled ? { opacity: 1 } : {}}
          transition={{ delay: 0.78, duration: 0.6 }}
          className="mt-5 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#D4AF5A]/90"
        >
          <span>{t.scrollDown}</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
