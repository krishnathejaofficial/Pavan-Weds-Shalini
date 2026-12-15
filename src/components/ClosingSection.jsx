import { motion } from 'framer-motion';
import { MessageCircle, RotateCcw, Share2 } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { GoldDivider } from './RoyalOrnament';

export default function ClosingSection({ t, onToast, onReplayIntro }) {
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
    <footer className="relative z-10 px-4 pb-20 pt-14 text-center sm:px-6 sm:pb-24 sm:pt-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-xl"
      >
        <div className="mx-auto mb-6 h-24 w-24 overflow-hidden rounded-full border-2 border-[#D4AF5A] shadow-[0_0_35px_rgba(212,175,90,0.3)]">
          <img
            src={WEDDING_CONFIG.images.royalCrest}
            alt="Royal Ganesha Crest"
            className="h-full w-full object-cover"
          />
        </div>

        <h2 className="gold-foil font-serif text-3xl italic font-medium leading-snug sm:text-4xl">
          {t.close}
        </h2>

        <GoldDivider className="my-5" />

        <p className="font-serif text-base tracking-wide text-[#EBD399] sm:text-lg">{t.love}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {WEDDING_CONFIG.whatsapp && (
            <a
              href={`https://wa.me/${WEDDING_CONFIG.whatsapp}?text=${encodeURIComponent(
                'Hello! I will attend Pavan Krishna & Shalini’s wedding.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-[#5E1325] via-[#7A1B32] to-[#5E1325] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.rsvp}</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-[#5E1325] via-[#7A1B32] to-[#5E1325] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
            <span>{t.share}</span>
          </button>

          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/45 bg-transparent px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#EBD399] transition hover:bg-[#D4AF5A]/15 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D4AF5A]" />
            <span>{t.replay}</span>
          </button>
        </div>

        <p className="mt-10 text-[10px] uppercase tracking-[0.26em] text-[#D4AF5A]/55">
          Pavan Krishna &amp; Shalini · 2027
        </p>
      </motion.div>
    </footer>
  );
}
