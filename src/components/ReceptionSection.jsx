import { motion } from 'framer-motion';
import { Sparkles, Clock, MapPin } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { GoldDivider } from './RoyalOrnament';

export default function ReceptionSection({ lang, t }) {
  const recDate = formatIST(WEDDING_CONFIG.reception, lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const recTime = `${formatTimeIST(WEDDING_CONFIG.reception, lang)} ${t.onw}`;

  return (
    <section id="reception" className="relative z-10 px-4 py-14 sm:px-6 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-[#D4AF5A]/60 bg-[#23040C] shadow-[0_28px_70px_rgba(0,0,0,0.65)]"
      >
        {/* Palace Chandelier Background */}
        <img
          src={WEDDING_CONFIG.images.receptionPalace}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B0610]/70 via-[#3B0A17]/80 to-[#20030B]/95" />

        {/* Inner Double Gold Border */}
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#D4AF5A]/45 sm:inset-4" />
        <div className="pointer-events-none absolute inset-[18px] rounded-[16px] border border-[#D4AF5A]/20 sm:inset-[22px]" />

        <div className="relative z-10 px-6 py-12 text-center sm:px-12 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-[#2B0610]/80 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[#D4AF5A]">
            <Sparkles className="h-3 w-3" />
            {t.rcpBadge}
          </span>

          <h2 className="gold-foil mt-4 font-serif text-3xl font-semibold tracking-wide sm:text-5xl">
            {t.rcp}
          </h2>

          <GoldDivider className="my-5" />

          <p className="font-serif text-xl text-[#F7E7B7] sm:text-2xl">{recDate}</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#FBF5EC]/90 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#D4AF5A]" />
              {recTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#D4AF5A]" />
              {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
            </span>
          </div>

          <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-[#EBD399]/85 sm:text-sm">
            {t.rcpl}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
