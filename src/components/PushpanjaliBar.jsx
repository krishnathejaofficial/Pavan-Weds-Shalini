import { motion } from 'framer-motion';
import { Flower2, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';

export default function PushpanjaliBar({ count, onShower, t }) {
  return (
    <section className="relative z-10 px-4 py-4">
      <LotusGarlandDivider className="mb-2" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65 }}
        className="relative overflow-hidden rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10"
      >
        <TemplePillarCorners />
        <img loading="lazy" decoding="async"
          src={WEDDING_CONFIG.images.sacredMandala}
          alt=""
          className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full object-cover opacity-10 mix-blend-lighten"
        />
        <div className="relative z-10 mb-2 flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#D4AF5A]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{count} {t.blessCountLabel}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onShower({
              x: rect.left + rect.width / 2,
              y: rect.top,
            });
          }}
          className="btn-shimmer mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
        >
          <Flower2 className="h-4 w-4 text-[#F7E7B7]" />
          <span>{t.blessBtn}</span>
        </button>
      </motion.div>
    </section>
  );
}
