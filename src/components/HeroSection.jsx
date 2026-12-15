import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Calendar } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { GoldDivider } from './RoyalOrnament';
import { SacredMandala3D, TempleToranStrip } from './HinduSymbols';
import Tilt3DCard from './Tilt3DCard';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(5px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroSection({ t, unveiled }) {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 pb-10 pt-24 text-center"
    >
      {/* Subtle Atmospheric Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={WEDDING_CONFIG.heroPhoto}
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-15 blur-md"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061124]/85 via-[#07142B]/85 to-[#061124]" />
      </div>

      {/* Real Jasmine, Marigold & Rose Toran Garland at Top */}
      <TempleToranStrip />

      {/* Mobile-First Vertical Editorial Stack */}
      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Ganesha Crest Badge */}
        <motion.div
          {...(unveiled ? fadeUp(0.1) : {})}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/45 bg-[#0B1C3D]/90 px-3.5 py-1.5 shadow-lg backdrop-blur-sm"
        >
          <img
            src={WEDDING_CONFIG.images.royalCrest}
            alt=""
            className="h-5 w-5 rounded-full border border-[#D4AF5A]/70 object-cover"
          />
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBD399]">
            {t.blessing}
          </span>
        </motion.div>

        {/* 3D Portrait Arch Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93, rotateX: 8 }}
          animate={unveiled ? { opacity: 1, scale: 1, rotateX: 0 } : {}}
          transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-6 w-full max-w-[300px]"
        >
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <SacredMandala3D size={330} className="opacity-45" />
          </div>

          <Tilt3DCard maxTilt={7} className="rounded-t-[160px] rounded-b-3xl">
            <div className="relative overflow-hidden rounded-t-[160px] rounded-b-3xl border-2 border-[#D4AF5A]/75 bg-[#050E20] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
              <div className="relative aspect-[5/4] overflow-hidden rounded-t-[152px] rounded-b-2xl border border-[#D4AF5A]/35">
                <motion.img
                  src={WEDDING_CONFIG.heroPhoto}
                  alt="Pavan Krishna & Shalini"
                  initial={{ scale: 1.08 }}
                  animate={unveiled ? { scale: 1.0 } : {}}
                  transition={{ duration: 7, ease: 'easeOut' }}
                  className="h-full w-full object-cover object-[48%_22%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061124]/75 via-transparent to-transparent" />
                <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 flex justify-center px-2">
                  <span className="whitespace-nowrap rounded-full border border-[#D4AF5A]/55 bg-[#07142B]/85 px-3.5 py-1 font-serif text-xs tracking-[0.14em] text-[#F7E7B7] backdrop-blur-sm">
                    Pavan &amp; Shalini
                  </span>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* Family & Couple Typography */}
        <motion.p
          {...(unveiled ? fadeUp(0.24) : {})}
          className="text-[11px] uppercase tracking-[0.22em] text-[#EBD399]/85"
        >
          {t.together}
        </motion.p>

        <motion.div {...(unveiled ? fadeUp(0.35) : {})} className="mt-2.5">
          <h1 className="gold-foil font-serif text-[clamp(1.65rem,6.8vw,2.15rem)] font-semibold leading-tight tracking-wide">
            {t.gname}
          </h1>
          <p className="mt-1 text-xs text-[#FBF7EE]/75">
            <span className="uppercase tracking-wider text-[#D4AF5A]/90">{t.son} </span>
            <span className="font-serif text-sm italic text-[#F7E7B7]">{t.gpar}</span>
          </p>
        </motion.div>

        <motion.div
          {...(unveiled ? fadeUp(0.45) : {})}
          className="my-2 flex w-40 items-center justify-center gap-3"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF5A]/60" />
          <span className="font-serif text-2xl italic text-[#D4AF5A]">&amp;</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF5A]/60" />
        </motion.div>

        <motion.div {...(unveiled ? fadeUp(0.54) : {})}>
          <h2 className="gold-foil font-serif text-[clamp(1.65rem,6.8vw,2.15rem)] font-semibold leading-tight tracking-wide">
            {t.bname}
          </h2>
          <p className="mt-1 text-xs text-[#FBF7EE]/75">
            <span className="uppercase tracking-wider text-[#D4AF5A]/90">{t.dau} </span>
            <span className="font-serif text-sm italic text-[#F7E7B7]">{t.bpar}</span>
          </p>
        </motion.div>

        <GoldDivider className="my-3.5" />

        <motion.p
          {...(unveiled ? fadeUp(0.64) : {})}
          className="max-w-xs text-xs leading-relaxed text-[#FBF7EE]/85"
        >
          {t.invite}
        </motion.p>

        <motion.div
          {...(unveiled ? fadeUp(0.74) : {})}
          className="mt-4 flex flex-wrap items-center justify-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-[#0B1C3D]/90 px-3 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
            <Calendar className="h-3.5 w-3.5 text-[#D4AF5A]" />
            25 – 26 Feb 2027
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-[#0B1C3D]/90 px-3 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF5A]" />
            {WEDDING_CONFIG.venueName}
          </span>
        </motion.div>

        <motion.a
          href="#save-the-date"
          initial={{ opacity: 0 }}
          animate={unveiled ? { opacity: 1 } : {}}
          transition={{ delay: 0.95, duration: 0.6 }}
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
