import { motion } from 'framer-motion';
import { Lock, MessageCircle, RotateCcw, Share2 } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { GoldDivider } from './RoyalOrnament';
import { ClosingShrine, EndCredits } from './CinematicScenes';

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

  const couple = side === 'bride' ? 'Shalini & Pavan Krishna' : 'Pavan Krishna & Shalini';
  const families = side === 'bride' ? 'Bandaru & Gaddam Families' : 'Gaddam & Bandaru Families';

  return (
    <footer className="relative isolate z-10 overflow-hidden text-center">
      {/* Final scene: the kalash enshrined in a carved temple mandapam with brass bells & lit diyas */}
      <ClosingShrine>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9 }}
          className="relative mt-2 px-4"
        >
          <h2 className="gold-foil font-serif text-3xl font-medium italic leading-snug">{t.close}</h2>

          <GoldDivider className="my-4" />

          <p className="font-serif text-base tracking-wide text-[#EBD399]">
            {side === 'bride' ? t.loveBride || t.love : t.love}
          </p>

          {/* End credits on a soft velvet panel so they read cleanly over the backdrop */}
          <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-[#D4AF5A]/30 bg-theme-card/75 px-6 pb-10 pt-0 shadow-[0_18px_45px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-white/5 backdrop-blur-sm">
          <EndCredits
            lines={[
              { label: 'With the blessings of', value: families },
              { label: 'Grand Reception', value: 'Thursday · 25 February 2027 · 6 PM' },
              { label: 'Subha Muhurtham', value: 'Friday · 26 February 2027 · 3 AM' },
              { label: 'Venue', value: `${WEDDING_CONFIG.venueName} · ${WEDDING_CONFIG.venueCity}` },
            ]}
          />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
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

          <p className="mt-10 font-serif text-sm italic tracking-wide text-[#D4AF5A]/70">{couple} · 2027</p>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/25 bg-theme-card/60 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#EBD399]/70 transition hover:border-[#D4AF5A] hover:text-[#FFF3C4]"
          >
            <Lock className="h-3 w-3 text-[#D4AF5A]" />
            <span>Family Admin</span>
          </button>

        </motion.div>
      </ClosingShrine>

      {/* Finale: gold gopuram skyline & lit diyas, its own band so it never sits behind text */}
      <img
        src={WEDDING_CONFIG.images.closingVelvet}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none -mt-4 block aspect-[900/457] w-full object-cover"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 38%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 38%)',
        }}
      />
    </footer>
  );
}
