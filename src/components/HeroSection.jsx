import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Calendar } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { GoldDivider } from './RoyalOrnament';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroSection({ t, unveiled }) {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden px-4 pb-12 pt-20 sm:px-6 sm:pt-24"
    >
      {/* Atmospheric subtle backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={WEDDING_CONFIG.heroPhoto}
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-20 blur-md"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B0610]/95 via-[#2B0610]/82 to-[#2B0610]" />
      </div>

      {/* Responsive Mobile-First & Desktop-Split Editorial Container */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-7 md:grid-cols-12 md:gap-10">
        {/* Portrait Arch Frame (Top on Mobile, Right on Desktop) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={unveiled ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.0, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 mx-auto w-full max-w-[260px] sm:max-w-[300px] md:order-2 md:col-span-5 md:max-w-[360px]"
        >
          <div className="relative overflow-hidden rounded-t-full rounded-b-3xl border border-[#D4AF5A]/60 bg-[#1E040B] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-t-full rounded-b-2xl border border-[#D4AF5A]/30 md:aspect-[4/4.6]">
              <motion.img
                src={WEDDING_CONFIG.heroPhoto}
                alt="Pavan Krishna & Shalini"
                initial={{ scale: 1.12 }}
                animate={unveiled ? { scale: 1.02 } : {}}
                transition={{ duration: 7, ease: 'easeOut' }}
                className="h-full w-full object-cover object-[42%_28%]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B0610]/70 via-transparent to-transparent" />
              <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
                <span className="rounded-full border border-[#D4AF5A]/45 bg-[#2B0610]/75 px-3 py-1 font-serif text-xs tracking-[0.2em] text-[#F7E7B7] backdrop-blur-sm">
                  P &amp; S
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Typography & Family Blessings */}
        <div className="order-2 flex flex-col items-center text-center md:order-1 md:col-span-7 md:items-start md:text-left">
          <motion.div
            {...(unveiled ? fadeUp(0.1) : {})}
            className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#D4AF5A]/40 bg-[#3B0A17]/75 px-3.5 py-1.5 backdrop-blur-sm"
          >
            <img
              src={WEDDING_CONFIG.images.royalCrest}
              alt=""
              className="h-5 w-5 rounded-full border border-[#D4AF5A]/60 object-cover"
            />
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBD399]">
              {t.blessing}
            </span>
          </motion.div>

          <motion.p
            {...(unveiled ? fadeUp(0.22) : {})}
            className="text-xs uppercase tracking-[0.2em] text-[#EBD399]/85 sm:text-sm"
          >
            {t.together}
          </motion.p>

          {/* Groom */}
          <motion.div {...(unveiled ? fadeUp(0.34) : {})} className="mt-3 sm:mt-4">
            <h1 className="gold-foil font-serif text-[clamp(1.9rem,6.5vw,3.35rem)] font-semibold leading-[1.08] tracking-wide">
              {t.gname}
            </h1>
            <p className="mt-1.5 text-xs text-[#FBF5EC]/75 sm:text-sm">
              <span className="uppercase tracking-wider text-[#D4AF5A]/90">{t.son} </span>
              <span className="font-serif text-sm italic text-[#F7E7B7] sm:text-base">{t.gpar}</span>
            </p>
          </motion.div>

          {/* Ornamental & */}
          <motion.div
            {...(unveiled ? fadeUp(0.46) : {})}
            className="my-2.5 flex w-full max-w-[220px] items-center gap-3 md:my-3"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF5A]/60 md:hidden" />
            <span className="font-serif text-3xl italic text-[#D4AF5A] sm:text-4xl">&amp;</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF5A]/60" />
          </motion.div>

          {/* Bride */}
          <motion.div {...(unveiled ? fadeUp(0.56) : {})}>
            <h2 className="gold-foil font-serif text-[clamp(1.9rem,6.5vw,3.35rem)] font-semibold leading-[1.08] tracking-wide">
              {t.bname}
            </h2>
            <p className="mt-1.5 text-xs text-[#FBF5EC]/75 sm:text-sm">
              <span className="uppercase tracking-wider text-[#D4AF5A]/90">{t.dau} </span>
              <span className="font-serif text-sm italic text-[#F7E7B7] sm:text-base">{t.bpar}</span>
            </p>
          </motion.div>

          <GoldDivider className="my-4 md:hidden" />

          <motion.p
            {...(unveiled ? fadeUp(0.68) : {})}
            className="mt-1 max-w-lg text-xs leading-relaxed text-[#FBF5EC]/85 sm:mt-4 sm:text-sm"
          >
            {t.invite}
          </motion.p>

          {/* Quick Date & Venue Pill */}
          <motion.div
            {...(unveiled ? fadeUp(0.8) : {})}
            className="mt-5 flex flex-wrap items-center justify-center gap-2.5 md:justify-start"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-[#3B0A17]/80 px-3.5 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
              <Calendar className="h-3.5 w-3.5 text-[#D4AF5A]" />
              25 – 26 Feb 2027
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-[#3B0A17]/80 px-3.5 py-1.5 text-[11px] font-medium text-[#F7E7B7]">
              <MapPin className="h-3.5 w-3.5 text-[#D4AF5A]" />
              {WEDDING_CONFIG.venueName}, {WEDDING_CONFIG.venueCity}
            </span>
          </motion.div>
        </div>
      </div>

      {/* Scroll Down Prompt */}
      <motion.a
        href="#save-the-date"
        initial={{ opacity: 0 }}
        animate={unveiled ? { opacity: 1 } : {}}
        transition={{ delay: 1.05, duration: 0.7 }}
        className="relative z-10 mx-auto mt-8 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#D4AF5A]/85 transition hover:text-[#F7E7B7] md:mt-10"
      >
        <span>{t.scrollDown}</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </motion.a>
    </section>
  );
}
