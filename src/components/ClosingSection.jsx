import { motion } from 'framer-motion';
import { Lock, MessageCircle, RotateCcw, Share2 } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { GoldDivider } from './RoyalOrnament';
import { SacredMandala3D } from './HinduSymbols';

export default function ClosingSection({ t, side = 'both', onToast, onReplayIntro, onOpenAdmin }) {
  const handleShare = async () => {
    const url = window.location.href.split('?')[0];
    const data = {
      title: 'Pavan Krishna & Shalini — Wedding Invitation',
      text: 'You are warmly invited to the wedding of Pavan Krishna & Shalini.',
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {}
    onToast(t.shared);
  };

  return (
    <footer className="relative z-10 overflow-hidden px-4 pb-24 pt-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75 }}
      >
        {/* Clean Sacred Mangala Kalash + 3D Rotating Mandala Halo */}
        <div className="relative mx-auto mb-7 flex h-36 w-36 items-center justify-center">
          <SacredMandala3D size={200} className="absolute opacity-55" />
          <motion.div
            whileHover={{ scale: 1.05, rotateY: 8 }}
            className="relative z-10 h-28 w-28 overflow-hidden rounded-full border-2 border-[#D4AF5A] shadow-[0_0_40px_rgba(212,175,90,0.4)]"
          >
            <img
              src={WEDDING_CONFIG.images.kalashBlessings}
              alt="Sacred Mangala Kalash & Deepam"
              className="h-full w-full object-cover"
            />
          </motion.div>
        </div>

        <h2 className="gold-foil font-serif text-3xl italic font-medium leading-snug">
          {t.close}
        </h2>

        <GoldDivider className="my-4" />

        <p className="font-serif text-base tracking-wide text-[#EBD399]">
          {side === 'bride' ? t.loveBride || t.love : t.love}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {WEDDING_CONFIG.whatsapp && (
            <a
              href={`https://wa.me/${WEDDING_CONFIG.whatsapp}?text=${encodeURIComponent(
                'Hello! I will attend Pavan Krishna & Shalini’s wedding.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.rsvp}</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
            <span>{t.share}</span>
          </button>

          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/45 bg-transparent px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#EBD399] transition hover:bg-[#D4AF5A]/15 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D4AF5A]" />
            <span>{t.replay}</span>
          </button>
        </div>

        <p className="mt-8 text-[10px] uppercase tracking-[0.26em] text-[#D4AF5A]/55">
          {side === 'bride' ? 'Shalini & Pavan Krishna' : 'Pavan Krishna & Shalini'} · 2027
        </p>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/30 bg-theme-card/70 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#EBD399]/75 transition hover:border-[#D4AF5A] hover:text-[#FFF3C4]"
        >
          <Lock className="h-3 w-3 text-[#D4AF5A]" />
          <span>Family Admin</span>
        </button>
      </motion.div>
    </footer>
  );
}
