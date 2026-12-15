import { motion } from 'framer-motion';
import { Flower2, Sparkles } from 'lucide-react';

export default function PushpanjaliBar({ count, onShower, t }) {
  return (
    <section className="relative z-10 px-4 py-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65 }}
        className="rounded-3xl border border-[#D4AF5A]/45 bg-gradient-to-br from-[#0F244D]/90 via-[#0A1A38]/95 to-[#061124] p-5 text-center shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
      >
        <div className="mb-2 flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#D4AF5A]">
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
          className="btn-shimmer mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-[#0F244D] via-[#1B3D7A] to-[#0F244D] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
        >
          <Flower2 className="h-4 w-4 text-[#F7E7B7]" />
          <span>{t.blessBtn}</span>
        </button>
      </motion.div>
    </section>
  );
}
