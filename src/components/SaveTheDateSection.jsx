import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, ChevronDown, MapPin, Radio, ScrollText, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { downloadWeddingICS, formatIST, formatTimeIST } from '../utils/dateFormat';
import { SectionHeader } from './RoyalOrnament';
import { SacredMandala3D } from './HinduSymbols';
import GoldScratchCard from './GoldScratchCard';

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

export default function SaveTheDateSection({ lang, t, onToast, onRevealSound }) {
  const [revealMode, setRevealMode] = useState('scratch'); // 'scratch' | 'scroll'
  const [unrolled, setUnrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [previewLive, setPreviewLive] = useState(false);
  const dragStartY = useRef(null);
  const dragStartProg = useRef(0);
  const cardRef = useRef(null);

  const istToday = getISTDateKey();
  const isActualWeddingDay = istToday === '2027-02-25' || istToday === '2027-02-26';
  const showLiveMode = isActualWeddingDay || previewLive;
  const activeDay = istToday === '2027-02-25' ? 1 : 2;

  useEffect(() => {
    const updateCountdown = () => {
      const diff = Math.max(0, Math.floor((new Date(WEDDING_CONFIG.start) - Date.now()) / 1000));
      setTimeLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const fireBurst = () => {
    onRevealSound?.();
    const rect = cardRef.current?.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('wedding-burst', {
        detail: {
          x: rect ? rect.left + rect.width / 2 : Math.min(window.innerWidth, 440) / 2,
          y: rect ? rect.top + rect.height * 0.45 : window.innerHeight / 2,
          count: 80,
        },
      })
    );
  };

  const triggerReveal = () => {
    if (unrolled) return;
    setProgress(1);
    setUnrolled(true);
    fireBurst();
  };

  const handlePointerDown = (e) => {
    if (unrolled) return;
    dragStartY.current = e.clientY;
    dragStartProg.current = progress;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (dragStartY.current === null || unrolled) return;
    const dy = e.clientY - dragStartY.current;
    const next = Math.max(0, Math.min(1, dragStartProg.current + dy / 220));
    setProgress(next);
  };

  const handlePointerUp = (e) => {
    if (dragStartY.current === null || unrolled) return;
    const dy = Math.abs(e.clientY - dragStartY.current);
    dragStartY.current = null;
    if (dy < 8 || progress > 0.32) {
      triggerReveal();
    } else {
      setProgress(0);
    }
  };

  const weekday = formatIST(WEDDING_CONFIG.start, lang, { weekday: 'long' });
  const dayNum = formatIST(WEDDING_CONFIG.start, lang, { day: 'numeric' });
  const monthYear = formatIST(WEDDING_CONFIG.start, lang, { month: 'long', year: 'numeric' });
  const timeStr = formatTimeIST(WEDDING_CONFIG.start, lang);

  const revealedHeight = unrolled ? 385 : Math.round(92 + progress * 293);

  return (
    <section id="save-the-date" className="relative z-10 overflow-hidden px-4 py-14">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 opacity-20">
        <SacredMandala3D size={420} />
      </div>

      <SectionHeader eyebrow={t.unrolled} title={t.std} subtitle={t.stdSub} />

      {/* Switcher: Gold Scratch Card vs Royal Scroll */}
      <div className="mx-auto mb-5 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-surface/95 p-1 shadow-lg">
        <button
          type="button"
          onClick={() => setRevealMode('scratch')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
            revealMode === 'scratch'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/80 hover:text-[#F7E7B7]'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span>{t.modeScratch}</span>
        </button>

        <button
          type="button"
          onClick={() => setRevealMode('scroll')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
            revealMode === 'scroll'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/80 hover:text-[#F7E7B7]'
          }`}
        >
          <ScrollText className="h-3 w-3" />
          <span>{t.modeScroll}</span>
        </button>
      </div>

      <div ref={cardRef} className="mx-auto w-full max-w-[360px]" style={{ perspective: '1200px' }}>
        {revealMode === 'scratch' ? (
          <GoldScratchCard
            weekday={weekday}
            dayNum={dayNum}
            monthYear={monthYear}
            timeStr={timeStr}
            t={t}
            onRevealed={fireBurst}
          />
        ) : (
          <div className="relative">
            {/* Top Gold Rod */}
            <div className="relative z-20 flex items-center">
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-[#FFF4CC] via-[#D4AF5A] to-[#8C6419] shadow-md" />
              <div className="h-2.5 flex-1 rounded-full bg-gradient-to-b from-[#F7E7B7] via-[#C99B3B] to-[#7B5613] shadow-lg" />
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-[#FFF4CC] via-[#D4AF5A] to-[#8C6419] shadow-md" />
            </div>

            {/* Unrolling Parchment Body */}
            <motion.div
              animate={{ height: revealedHeight, rotateX: unrolled ? 0 : 4 }}
              transition={
                dragStartY.current !== null
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 120, damping: 18 }
              }
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              className="relative mx-2 overflow-hidden border-x-2 border-[#D4AF5A]/80 bg-[#FBF7EE] shadow-[0_24px_55px_rgba(0,0,0,0.55)]"
            >
              <img
                src={WEDDING_CONFIG.images.stationeryBg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95"
              />

              <div className="relative z-10 flex h-[385px] flex-col items-center justify-center px-5 text-center text-theme-surface">
                <img
                  src={WEDDING_CONFIG.images.royalCrest}
                  alt="Ganesha Crest"
                  className="mb-2 h-14 w-14 rounded-full border border-[#D4AF5A] object-cover shadow-md"
                />
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8C6419]">
                  శుభ ముహూర్తం
                </p>
                <p className="mt-1 font-serif text-lg tracking-wide text-theme-elevated">{weekday}</p>
                <p className="font-serif text-7xl font-bold leading-none text-theme-surface drop-shadow-sm">
                  {dayNum}
                </p>
                <p className="mt-1 font-serif text-lg uppercase tracking-[0.16em] text-theme-elevated">
                  {monthYear}
                </p>
                <div className="my-3 h-px w-24 bg-gradient-to-r from-transparent via-[#9A7424] to-transparent" />
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-theme-accent">
                  {t.muh} <span className="text-theme-surface">{timeStr}</span>
                </p>
                <p className="mt-1 text-xs font-medium text-theme-surface/80">
                  {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
                </p>
              </div>
            </motion.div>

            {/* Bottom Roller Handle + Pull Tassel */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') triggerReveal();
              }}
              aria-label={t.pull}
              className={`relative z-20 -mt-1 flex flex-col items-center touch-none select-none ${
                unrolled ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <div className="relative flex w-full items-center">
                <span className="h-7 w-3.5 rounded-l-md bg-gradient-to-r from-[#7B5613] via-[#F7E7B7] to-[#9A7424] shadow-md" />
                <div className="h-6 flex-1 rounded-full border border-[#9A7424]/50 bg-gradient-to-b from-[#DFC597] via-[#FDF7EC] to-[#B79355] shadow-[0_10px_24px_rgba(0,0,0,0.45)]" />
                <span className="h-7 w-3.5 rounded-r-md bg-gradient-to-r from-[#9A7424] via-[#F7E7B7] to-[#7B5613] shadow-md" />
              </div>

              {!unrolled && (
                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex flex-col items-center pt-1"
                >
                  <span className="h-5 w-[2px] bg-[#D4AF5A]" />
                  <span className="h-3.5 w-3.5 rounded-full border border-[#F7E7B7]/60 bg-gradient-to-br from-[#D4AF5A] to-theme-elevated shadow" />
                  <span
                    className="-mt-0.5 h-8 w-6 bg-gradient-to-b from-theme-accent to-theme-surface shadow-md"
                    style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)' }}
                  />
                  <div className="mt-2.5 flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-theme-card/95 px-4 py-1.5 text-[11px] font-medium tracking-wide text-[#F7E7B7] shadow-lg">
                    <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#D4AF5A]" />
                    <span>{t.pull}</span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* Countdown OR Wedding Day Live Mode */}
        {showLiveMode ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 rounded-3xl border border-[#D4AF5A] bg-gradient-to-b from-theme-elevated/95 to-theme-surface p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/60 bg-theme-outer/90 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F7E7B7]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Radio className="h-3 w-3 text-[#D4AF5A]" />
              <span>{t.liveHappening}</span>
            </div>

            <div className="mt-4 space-y-3 text-left">
              <div
                className={`rounded-2xl border p-3.5 ${
                  activeDay === 1
                    ? 'border-[#D4AF5A] bg-theme-card'
                    : 'border-[#D4AF5A]/35 bg-theme-card/75'
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                  25 Feb 2027
                </p>
                <p className="font-serif text-lg font-semibold text-[#F7E7B7]">{t.liveDay1Title}</p>
                <p className="mt-1 text-xs text-[#FBF7EE]/85">{t.liveDay1Desc}</p>
              </div>

              <div
                className={`rounded-2xl border p-3.5 ${
                  activeDay === 2
                    ? 'border-[#D4AF5A] bg-theme-card'
                    : 'border-[#D4AF5A]/35 bg-theme-card/75'
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                  26 Feb 2027
                </p>
                <p className="font-serif text-lg font-semibold text-[#F7E7B7]">{t.liveDay2Title}</p>
                <p className="mt-1 text-xs text-[#FBF7EE]/85">{t.liveDay2Desc}</p>
              </div>
            </div>

            <a
              href={WEDDING_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7]"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{t.liveNavigate}</span>
            </a>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.65 }}
            className="mt-8 grid grid-cols-4 gap-2"
          >
            {[
              { val: timeLeft.d, label: t.days },
              { val: pad(timeLeft.h), label: t.hrs },
              { val: pad(timeLeft.m), label: t.min },
              { val: pad(timeLeft.s), label: t.sec },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center rounded-2xl border border-[#D4AF5A]/50 bg-gradient-to-b from-theme-elevated/90 to-theme-card/95 px-1.5 py-3 shadow-lg backdrop-blur-md"
              >
                <span className="gold-foil font-serif text-2xl font-bold leading-none">
                  {item.val}
                </span>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#EBD399]/80">
                  {item.label}
                </span>
              </div>
            ))}
          </motion.div>
        )}

        {/* Calendar + Live Mode Preview Toggle */}
        <div className="mt-5 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              downloadWeddingICS({
                reception: WEDDING_CONFIG.reception,
                start: WEDDING_CONFIG.start,
                address: WEDDING_CONFIG.address,
              });
              onToast(t.calAdded);
            }}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-xl transition hover:brightness-110 active:scale-95"
          >
            <CalendarPlus className="h-4 w-4 text-[#F7E7B7]" />
            <span>{t.cal}</span>
          </button>

          {!isActualWeddingDay && (
            <button
              type="button"
              onClick={() => setPreviewLive((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/40 bg-theme-card/90 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#EBD399] transition hover:border-[#D4AF5A]"
            >
              <Radio className="h-3 w-3 text-[#D4AF5A]" />
              <span>{previewLive ? t.livePreviewOff : t.livePreviewOn}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
