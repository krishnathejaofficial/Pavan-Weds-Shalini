import { motion } from 'framer-motion';
import { Sparkles, Clock, MapPin } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { GoldDivider } from './RoyalOrnament';
import Tilt3DCard from './Tilt3DCard';

export default function ReceptionSection({ lang, t }) {
  const recDate = formatIST(WEDDING_CONFIG.reception, lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const recTime = `${formatTimeIST(WEDDING_CONFIG.reception, lang)} ${t.onw}`;

  return (
    <section id="reception" className="relative z-10 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24, rotateX: 6 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        style={{ perspective: '1100px' }}
      >
        <Tilt3DCard
          maxTilt={6}
          className="relative overflow-hidden rounded-[28px] border border-[#D4AF5A]/65 bg-theme-card shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          <img
            src={WEDDING_CONFIG.images.receptionPalace}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-theme-surface/88 via-theme-card/92 to-theme-outer/98" />

          {/* Inner Double Gold Border */}
          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#D4AF5A]/45" />
          <div className="pointer-events-none absolute inset-[18px] rounded-[16px] border border-[#D4AF5A]/20" />

          <div className="relative z-10 px-6 py-11 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-theme-surface/90 px-4 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#D4AF5A]">
              <Sparkles className="h-3 w-3" />
              {t.rcpBadge}
            </span>

            <h2 className="gold-foil mt-4 font-serif text-3xl font-semibold tracking-wide">
              {t.rcp}
            </h2>

            <GoldDivider className="my-4" />

            <p className="font-serif text-xl text-[#F7E7B7]">{recDate}</p>

            <div className="mt-3 flex flex-col items-center gap-1.5 text-xs text-[#FBF7EE]/90">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#D4AF5A]" />
                {recTime}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#D4AF5A]" />
                {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
              </span>
            </div>

            <p className="mx-auto mt-4 text-xs leading-relaxed text-[#EBD399]/85">{t.rcpl}</p>
          </div>
        </Tilt3DCard>
      </motion.div>
    </section>
  );
}
