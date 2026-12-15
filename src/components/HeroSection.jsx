import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Calendar } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SacredMandala3D, TempleToranStrip } from './HinduSymbols';
import Tilt3DCard from './Tilt3DCard';

const pad = (n) => String(n).padStart(2, '0');

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(5px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
});

/**
 * First Screen right after opening the Golden Temple Doors:
 * Couple Photo in ornate Hindu arch + Couple Names + Days Countdown to Marriage.
 */
export default function HeroSection({ t, unveiled }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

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
      {/* Translucent scrim letting 3D WebGL lanterns & temple parallax glow softly */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-theme-outer/75 via-theme-deep/65 to-transparent" />

      {/* Hanging Jasmine, Marigold & Rose Toran */}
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
          className="relative mb-5 w-full max-w-[305px]"
        >
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <SacredMandala3D size={345} className="opacity-45" />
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

        {/* Couple Names Only (Clean, Royal & Uncluttered) */}
        <motion.div {...(unveiled ? fadeUp(0.28) : {})} className="w-full">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D4AF5A]">
            {t.heroEyebrow || 'Subha Vivaha Mahotsavam'}
          </p>
          <h1 className="gold-foil mt-1.5 font-serif text-[clamp(2rem,8vw,2.65rem)] font-semibold leading-tight tracking-wide">
            {t.gshort} <span className="italic font-normal">&amp;</span> {t.bshort}
          </h1>
        </motion.div>

        {/* Live Marriage Countdown right on First Screen */}
        <motion.div
          {...(unveiled ? fadeUp(0.42) : {})}
          className="mt-4 w-full max-w-[330px]"
        >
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
        </motion.div>

        {/* Date & Venue Pills */}
        <motion.div
          {...(unveiled ? fadeUp(0.55) : {})}
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-theme-card/90 px-3 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
            <Calendar className="h-3.5 w-3.5 text-[#D4AF5A]" />
            25 – 26 Feb 2027
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-theme-card/90 px-3 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF5A]" />
            {WEDDING_CONFIG.venueName}
          </span>
        </motion.div>

        {/* Scroll Prompt */}
        <motion.a
          href="#patrika"
          initial={{ opacity: 0 }}
          animate={unveiled ? { opacity: 1 } : {}}
          transition={{ delay: 0.78, duration: 0.6 }}
          className="mt-6 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#D4AF5A]/90"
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
