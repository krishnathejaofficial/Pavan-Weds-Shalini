import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronDown, RotateCw, ScrollText } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { SectionHeader } from './RoyalOrnament';
import { GopuramCrown } from './TempleFrames';
import { TanjoreFrame } from './SouthIndianDecor';
import { HaldiKumkumCorners } from './TraditionalEffects';

export default function PatrikaSection({ lang, side = 'both', t, onFlipSound, onRevealSound, onTapSound }) {
  const [mode, setMode] = useState('scroll'); // 'scroll' | 'patrika'
  const [flipped, setFlipped] = useState(false);

  const isBrideFirst = side === 'bride';
  const patrikaFamilyTe =
    side === 'bride'
      ? 'బండారు వారి పెళ్ళి పిలుపు'
      : side === 'groom'
        ? 'గద్దం వారి పెళ్ళి పిలుపు'
        : 'గద్దం & బండారు వారి పెళ్ళి పిలుపు';

  const groomBlock = (compact = false) => (
    <div>
      <p
        className={`font-serif font-bold leading-tight text-[#6E0D1B] ${
          compact ? 'text-[15.5px]' : 'text-[16px]'
        }`}
      >
        {t.gname}
      </p>
      <p className={`${compact ? 'text-[9.5px]' : 'text-[10px] leading-snug'} text-[#5A0E17]`}>
        {t.son} <span className="font-semibold italic">{t.gpar}</span>
      </p>
      <p className={`${compact ? 'text-[9px]' : 'text-[9.5px] leading-snug'} text-[#6E0D1B]/90`}>
        {t.gson} <span className="font-semibold italic">{t.ggrand}</span>
      </p>
    </div>
  );

  const brideBlock = (compact = false) => (
    <div>
      <p
        className={`font-serif font-bold leading-tight text-[#6E0D1B] ${
          compact ? 'text-[15.5px]' : 'text-[16px]'
        }`}
      >
        {t.bname}
      </p>
      <p className={`${compact ? 'text-[9.5px]' : 'text-[10px] leading-snug'} text-[#5A0E17]`}>
        {t.dau} <span className="font-semibold italic">{t.bpar}</span>
      </p>
    </div>
  );

  const [unrolled, setUnrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const dragStartY = useRef(null);
  const dragStartProg = useRef(0);
  const scrollCardRef = useRef(null);

  const toggleFlip = () => {
    setFlipped((f) => !f);
    onFlipSound?.();
  };

  const triggerUnroll = () => {
    if (unrolled) return;
    setProgress(1);
    setUnrolled(true);
    onRevealSound?.();
    const rect = scrollCardRef.current?.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent('wedding-burst', {
        detail: {
          shower: true,
          count: 55,
          x: rect ? rect.left + rect.width / 2 : Math.min(window.innerWidth, 440) / 2,
          y: rect ? rect.top + rect.height * 0.4 : window.innerHeight / 2,
        },
      })
    );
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
    setProgress(Math.max(0, Math.min(1, dragStartProg.current + dy / 220)));
  };

  const handlePointerUp = (e) => {
    if (dragStartY.current === null || unrolled) return;
    const dy = Math.abs(e.clientY - dragStartY.current);
    dragStartY.current = null;
    if (dy < 8 || progress > 0.3) {
      triggerUnroll();
    } else {
      setProgress(0);
    }
  };

  const weekday = formatIST(WEDDING_CONFIG.start, lang, { weekday: 'long' });
  const dayNum = formatIST(WEDDING_CONFIG.start, lang, { day: 'numeric' });
  const monthYear = formatIST(WEDDING_CONFIG.start, lang, { month: 'long', year: 'numeric' });
  const muhWindowText = t.muhWindow || '3:00 AM – 4:00 AM (Pushkara Kalam)';
  const recDate = formatIST(WEDDING_CONFIG.reception, lang, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const recTime = formatTimeIST(WEDDING_CONFIG.reception, lang);
  const revealedHeight = unrolled ? 470 : Math.round(105 + progress * 365);

  return (
    <section id="patrika" className="relative z-10 px-4 py-12">
      <GopuramCrown className="mb-1" />
      <SectionHeader
        eyebrow={t.patrikaEyebrow}
        title={t.patrikaTitle}
        subtitle={t.patrikaSub}
      />

      {/* Tanjore-style Kalyanam painting: appears once public/images/tanjore-kalyanam.webp exists */}
      <TanjoreFrame src={WEDDING_CONFIG.images.tanjoreKalyanam} alt="Tanjore painting" className="mb-7" />

      {/* Mode Switcher: Royal Scroll (default) vs Lagna Patrika */}
      <div className="mx-auto mb-5 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/50 bg-theme-surface/95 p-1 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setMode('scroll');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium transition ${
            mode === 'scroll'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5" />
          <span>{t.patrikaTabScroll || 'Royal Scroll'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('patrika');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium transition ${
            mode === 'patrika'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>{t.patrikaTabBook || 'Lagna Patrika'}</span>
        </button>
      </div>

      {mode === 'patrika' ? (
        /* Authentic 3:4 Traditional Telugu Subha Lagna Patrika 3D Flip-Book */
        <div className="mx-auto w-full max-w-[360px]" style={{ perspective: '1400px' }}>
          <motion.div
            onClick={toggleFlip}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.85, ease: [0.64, 0.04, 0.35, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative aspect-[3/4] w-full cursor-pointer"
          >
            {/* FRONT COVER */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 overflow-hidden rounded-2xl border-2 border-[#D4AF5A]/80 shadow-[0_26px_65px_rgba(0,0,0,0.75)]"
            >
              <img loading="lazy" decoding="async"
                src={WEDDING_CONFIG.images.patrikaBg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-fill"
              />
              <HaldiKumkumCorners inset="3.2%" />

              {/* Safe inner cream area (avoids top Toran, side borders, and bottom Kalash/Peacocks) */}
              <div className="relative z-10 flex h-full flex-col items-center justify-between px-10 pb-[13%] pt-[22%] text-center text-[#5A0E17]">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-bold tracking-[0.14em] text-[#9B1124]">
                    శ్రీ రస్తు · శుభమస్తు · అవిఘ్నమస్తు
                  </p>
                  <p className="font-serif text-[11px] font-bold uppercase tracking-[0.22em] text-[#7A0E1E]">
                    Subha Lagna Patrika
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="h-[68px] w-[68px] overflow-hidden rounded-full border-2 border-[#B3162F] bg-[#3B0915] p-0.5 shadow-lg ring-2 ring-[#D4AF5A]">
                    <img loading="lazy" decoding="async"
                      src="/images/royal-crest.webp"
                      alt="Sri Ganesha"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>

                  <p className="mt-3 font-serif text-xl font-bold text-[#7A0D1D] sm:text-2xl">
                    {patrikaFamilyTe}
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold italic text-[#9B1124]">
                    {isBrideFirst ? `${t.bshort} & ${t.gshort}` : `${t.gshort} & ${t.bshort}`}
                  </p>

                  <div className="my-2 h-px w-24 bg-gradient-to-r from-transparent via-[#A81327]/65 to-transparent" />

                  <p className="text-xs font-semibold text-[#5A0E17]">
                    {weekday}, {dayNum} {monthYear}
                  </p>
                  <p className="text-[10.5px] font-medium text-[#7A0E1E]">
                    {muhWindowText}
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#6E0D1B]">
                    {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7E7B7]/60 bg-[#9B1124] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FFF3C4] shadow-md">
                  <RotateCw className="h-3 w-3" />
                  <span>{t.patrikaFlipOpen || 'Tap to Open Patrika'}</span>
                </span>
              </div>
            </div>

            {/* INNER SHEET */}
            <div
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              className="absolute inset-0 overflow-hidden rounded-2xl border-2 border-[#D4AF5A]/80 shadow-[0_26px_65px_rgba(0,0,0,0.75)]"
            >
              <img loading="lazy" decoding="async"
                src={WEDDING_CONFIG.images.patrikaBg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-fill"
              />
              <HaldiKumkumCorners inset="3.2%" />

              <div className="relative z-10 flex h-full flex-col items-center justify-between px-9 pb-[11.5%] pt-[20.5%] text-center text-[#4E0B14]">
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.14em] text-[#9B1124]">
                    శ్రీ గణేశాయ నమః · {patrikaFamilyTe}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#5A0E17]">
                    {t.together}
                  </p>
                </div>

                <div className="w-full space-y-1 border-y border-[#B3162F]/35 py-2">
                  {isBrideFirst ? brideBlock(false) : groomBlock(false)}
                  <p className="font-serif text-xs font-bold italic text-[#B3162F]">&amp;</p>
                  {isBrideFirst ? groomBlock(false) : brideBlock(false)}
                </div>

                <div className="space-y-0.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#9B1124]">
                    Sumuhurtham
                  </p>
                  <p className="font-serif text-[13px] font-bold text-[#4E0B14]">
                    {weekday}, {dayNum} {monthYear}
                  </p>
                  <p className="text-[10.5px] font-bold text-[#9B1124]">
                    {muhWindowText}
                  </p>
                  <p className="text-[10.5px] font-medium text-[#5A0E17]">
                    {t.rcp}: {recDate} · {recTime} {t.onw}
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#6E0D1B]">
                    {WEDDING_CONFIG.venueName}, {WEDDING_CONFIG.venueCity}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B3162F]/50 bg-[#FFF9E6] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A1426] shadow-sm">
                  <RotateCw className="h-3 w-3" />
                  <span>{t.patrikaFlipClose || 'Flip Cover'}</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Aesthetic Traditional Royal Scroll Mode */
        <div ref={scrollCardRef} className="mx-auto w-full max-w-[360px]" style={{ perspective: '1200px' }}>
          <div className="relative">
            {/* Top Gold Scroll Finial Rod */}
            <div className="relative z-20 flex items-center">
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-[#FFF4CC] via-[#D4AF5A] to-[#8C6419] shadow-md" />
              <div className="h-2.5 flex-1 rounded-full bg-gradient-to-b from-[#F7E7B7] via-[#C99B3B] to-[#7B5613] shadow-lg" />
              <span className="h-4 w-4 rounded-full bg-gradient-to-br from-[#FFF4CC] via-[#D4AF5A] to-[#8C6419] shadow-md" />
            </div>

            {/* Unrolling Traditional Patrika Parchment */}
            <motion.div
              animate={{ height: revealedHeight, rotateX: unrolled ? 0 : 4 }}
              transition={
                dragStartY.current !== null
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 120, damping: 18 }
              }
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              className="relative mx-2 overflow-hidden border-x-2 border-[#D4AF5A]/85 bg-[#FFF9EA] shadow-[0_24px_55px_rgba(0,0,0,0.6)]"
            >
              <img loading="lazy" decoding="async"
                src={WEDDING_CONFIG.images.patrikaBg}
                alt=""
                className="pointer-events-none absolute inset-0 h-[470px] w-full object-fill"
              />
              <HaldiKumkumCorners inset="3%" />

              <div className="relative z-10 flex h-[470px] flex-col items-center justify-center px-9 pb-[10%] pt-[19%] text-center text-[#5A0E17]">
                <div className="mb-1 h-11 w-11 overflow-hidden rounded-full border-2 border-[#B3162F] bg-[#3B0915] p-0.5 shadow-md ring-1 ring-[#D4AF5A]">
                  <img loading="lazy" decoding="async"
                    src="/images/royal-crest.webp"
                    alt="Ganesha Crest"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9B1124]">
                  శ్రీ రస్తు · {patrikaFamilyTe}
                </p>

                <div className="mt-1.5 w-full space-y-0.5 border-y border-[#9A7424]/40 py-1.5">
                  {isBrideFirst ? brideBlock(true) : groomBlock(true)}
                  <p className="font-serif text-xs font-bold italic text-[#9A7424]">&amp;</p>
                  {isBrideFirst ? groomBlock(true) : brideBlock(true)}
                </div>

                <p className="mt-1.5 font-serif text-[12.5px] font-bold text-[#4E0B14]">
                  {weekday}, {dayNum} {monthYear}
                </p>
                <p className="text-[10px] font-bold text-[#9B1124]">
                  {muhWindowText}
                </p>
                <p className="text-[10.5px] font-medium text-[#5A0E17]">
                  {t.rcp}: {recDate} · {recTime} {t.onw}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#6E0D1B]">
                  {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
                </p>
              </div>
            </motion.div>

            {/* Bottom Scroll Roller Handle & Tassel */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') triggerUnroll();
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
        </div>
      )}
    </section>
  );
}
