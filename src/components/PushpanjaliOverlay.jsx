import { AnimatePresence, motion } from 'framer-motion';
import { Flower2, Sparkles, X } from 'lucide-react';
import { GoldDivider } from './RoyalOrnament';

/**
 * Celebratory Pushpanjali Spotlight:
 * Opens automatically when a guest taps "Pushpanjali · Shower Blessings",
 * displaying Pavan & Shalini's portrait beneath the real flower shower.
 */
export default function PushpanjaliOverlay({ open, count, onClose, onShowerMore, t }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-theme-outer/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 190, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] overflow-hidden rounded-3xl border-2 border-[#D4AF5A]/80 bg-gradient-to-b from-theme-elevated via-theme-card to-theme-deep p-5 text-center shadow-[0_28px_70px_rgba(0,0,0,0.85)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface/90 text-[#F7E7B7] transition hover:border-[#D4AF5A]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF5A]">
              {t.blessModalEyebrow || 'Shubh Ashirvadam'}
            </p>

            <h3 className="gold-foil mt-1 font-serif text-2xl font-semibold">
              Pavan &amp; Shalini
            </h3>

            {/* Couple Photo framed inside 24k Gold Temple Arch */}
            <div className="mx-auto mt-3 overflow-hidden rounded-t-[140px] rounded-b-2xl border-2 border-[#D4AF5A]/75 bg-theme-deep p-1 shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden rounded-t-[132px] rounded-b-xl">
                <motion.img
                  src="/assets/photos/p4.jpg"
                  alt="Pavan & Shalini"
                  animate={{ scale: [1.0, 1.06, 1.0] }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full object-cover object-[50%_25%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-theme-deep/70 via-transparent to-transparent" />
              </div>
            </div>

            <GoldDivider className="my-3.5" />

            <p className="text-xs leading-relaxed text-[#FBF7EE]/90">
              {t.blessToast}
            </p>

            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF5A]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{count} {t.blessCountLabel}</span>
            </p>

            <button
              type="button"
              onClick={onShowerMore}
              className="btn-shimmer mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <Flower2 className="h-4 w-4" />
              <span>{t.blessMoreBtn || 'Shower More Flowers'}</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
