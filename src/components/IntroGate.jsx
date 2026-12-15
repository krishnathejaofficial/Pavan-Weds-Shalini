import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';

export default function IntroGate({ guestName, t, onUnveil }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let mounted = true;
    const assetUrls = [
      WEDDING_CONFIG.images.royalCrest,
      WEDDING_CONFIG.images.stationeryBg,
      WEDDING_CONFIG.images.mandapPalace,
      WEDDING_CONFIG.images.receptionPalace,
      WEDDING_CONFIG.heroPhoto,
      ...WEDDING_CONFIG.photos.map((p) => p.src),
    ];
    const uniqueUrls = [...new Set(assetUrls)];
    let loaded = 0;
    const total = uniqueUrls.length + 1;

    const bump = () => {
      if (!mounted) return;
      loaded += 1;
      setProgress(Math.min(100, Math.round((loaded / total) * 100)));
    };

    const imagePromises = uniqueUrls.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            bump();
            resolve();
          };
          img.onerror = () => {
            bump();
            resolve();
          };
          img.src = src;
        })
    );

    const fontPromise = (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
    const timeout = new Promise((resolve) => setTimeout(resolve, 6500));

    Promise.race([Promise.all([...imagePromises, fontPromise]), timeout]).then(() => {
      if (!mounted) return;
      setProgress(100);
      setTimeout(() => {
        if (mounted) setReady(true);
      }, 250);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleOpen = () => {
    if (!ready || opening) return;
    setOpening(true);
    window.dispatchEvent(
      new CustomEvent('wedding-burst', {
        detail: {
          x: window.innerWidth * 0.5,
          y: window.innerHeight * 0.5,
          count: 85,
        },
      })
    );
    onUnveil();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="intro-gate"
        initial={{ opacity: 1 }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.9, delay: opening ? 0.95 : 0, ease: 'easeInOut' }}
        className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#1D030A] ${
          opening ? 'pointer-events-none' : ''
        }`}
        style={{ perspective: '1600px' }}
      >
        {/* Twin Royal Velvet Doors */}
        <motion.div
          animate={opening ? { rotateY: -108, opacity: 0.35 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.25, ease: [0.65, 0, 0.25, 1] }}
          style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
          className="velvet-surface absolute inset-y-0 left-0 w-1/2 border-r border-[#D4AF5A]/50 shadow-[inset_-18px_0_45px_rgba(0,0,0,0.65)]"
        >
          <div className="m-3 h-[calc(100%-24px)] rounded-l-xl border border-[#D4AF5A]/30 sm:m-5 sm:h-[calc(100%-40px)]" />
        </motion.div>

        <motion.div
          animate={opening ? { rotateY: 108, opacity: 0.35 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.25, ease: [0.65, 0, 0.25, 1] }}
          style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          className="velvet-surface absolute inset-y-0 right-0 w-1/2 border-l border-[#D4AF5A]/50 shadow-[inset_18px_0_45px_rgba(0,0,0,0.65)]"
        >
          <div className="m-3 h-[calc(100%-24px)] rounded-r-xl border border-[#D4AF5A]/30 sm:m-5 sm:h-[calc(100%-40px)]" />
        </motion.div>

        {/* Warm golden core bloom behind doors when opening */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={opening ? { opacity: 1, scale: 2.1 } : { opacity: 0.35, scale: 1 }}
          transition={{ duration: 1.1 }}
          style={{
            background:
              'radial-gradient(circle, rgba(247,231,183,0.42) 0%, rgba(212,175,90,0.14) 48%, transparent 74%)',
          }}
          className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        />

        {/* Center Medallion & Loader / Seal */}
        <motion.div
          animate={opening ? { scale: 1.16, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.65 }}
          className="relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center"
        >
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[#D4AF5A]/90">
            {t.blessing}
          </p>

          {/* Interactive Royal Crest Seal */}
          <button
            type="button"
            onClick={handleOpen}
            disabled={!ready}
            aria-label={t.tap}
            className="group relative flex h-52 w-52 items-center justify-center rounded-full focus:outline-none sm:h-60 sm:w-60"
          >
            {/* Outer rotating filigree halo */}
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-dashed border-[#D4AF5A]/45"
            />
            <span className="absolute inset-2 rounded-full border border-[#D4AF5A]/35 transition duration-500 group-hover:scale-105 group-hover:border-[#F7E7B7]/70" />

            {/* Circular Progress Arc while loading */}
            {!ready && (
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="rgba(212,175,90,0.16)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="#F7E7B7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={295.3}
                  strokeDashoffset={295.3 * (1 - progress / 100)}
                  className="transition-all duration-200"
                />
              </svg>
            )}

            {/* Ganesha Medallion Artwork */}
            <div className="relative h-40 w-40 overflow-hidden rounded-full border-2 border-[#D4AF5A] shadow-[0_0_45px_rgba(212,175,90,0.38)] transition duration-500 group-hover:scale-[1.03] group-active:scale-95 sm:h-48 sm:w-48">
              <img
                src={WEDDING_CONFIG.images.royalCrest}
                alt="Royal Ganesha Crest"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[#F7E7B7]/40" />
            </div>
          </button>

          {/* Monogram */}
          <div className="mt-5">
            <p className="gold-foil font-serif text-3xl font-semibold tracking-[0.14em] sm:text-4xl">
              P <span className="italic font-normal">&amp;</span> S
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#EBD399]/75">
              26 · 02 · 2027
            </p>
          </div>

          {/* Personalized Guest Ribbon */}
          {guestName && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-full border border-[#D4AF5A]/45 bg-[#3B0A17]/80 px-5 py-2 backdrop-blur-md"
            >
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF5A]">{t.for}</p>
              <p className="font-serif text-lg italic text-[#F7E7B7]">{guestName}</p>
            </motion.div>
          )}

          {/* Loader Status or Tap CTA */}
          <div className="mt-6 min-h-[44px]">
            {!ready ? (
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs tracking-wide text-[#FBF5EC]/75">{t.loading}</p>
                <span className="font-serif text-sm font-semibold text-[#D4AF5A]">{progress}%</span>
              </div>
            ) : (
              <motion.button
                type="button"
                onClick={handleOpen}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.96 }}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-[#5E1325] via-[#7A1B32] to-[#5E1325] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F7E7B7] shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F7E7B7]" />
                <span>{t.tap}</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
