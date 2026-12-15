import { motion } from 'framer-motion';
import { Compass, Copy, ExternalLink, MapPin } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';

export default function VenueSection({ t, onToast }) {
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(WEDDING_CONFIG.address);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = WEDDING_CONFIG.address;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {}
      textarea.remove();
    }
    onToast(t.copied);
  };

  return (
    <section id="venue" className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader eyebrow={WEDDING_CONFIG.venueCity} title={t.loc} subtitle={t.locSub} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.75 }}
        className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#D4AF5A]/50 bg-gradient-to-b from-[#3B0A17]/90 to-[#22040C]/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-8"
      >
        {/* Architectural Venue Banner */}
        <a
          href={WEDDING_CONFIG.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.dir}
          className="group relative block h-52 overflow-hidden rounded-2xl border border-[#D4AF5A]/45 bg-[#1B0309] sm:h-60"
        >
          <img
            src={WEDDING_CONFIG.images.mandapPalace}
            alt={WEDDING_CONFIG.venueName}
            className="h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B0309] via-[#2B0610]/45 to-transparent" />

          {/* Animated Compass & Gold Pin Beacon */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF5A] bg-[#2B0610]/85 text-[#F7E7B7] shadow-xl">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#D4AF5A]/25" />
              <MapPin className="relative h-6 w-6 text-[#F7E7B7]" />
            </div>
            <p className="mt-3 font-serif text-2xl font-semibold text-[#F7E7B7] sm:text-3xl">
              {WEDDING_CONFIG.venueName}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#D4AF5A]">
              <Compass className="h-3.5 w-3.5" />
              <span>{t.dir}</span>
              <ExternalLink className="h-3 w-3" />
            </p>
          </div>
        </a>

        {/* Full Address */}
        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-[#FBF5EC]/85 sm:text-sm">
          {WEDDING_CONFIG.address}
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={WEDDING_CONFIG.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-[#5E1325] via-[#7A1B32] to-[#5E1325] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <MapPin className="h-4 w-4" />
            <span>{t.dir}</span>
          </a>

          <button
            type="button"
            onClick={copyAddress}
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/55 bg-transparent px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] transition hover:bg-[#D4AF5A]/15 active:scale-95"
          >
            <Copy className="h-4 w-4 text-[#D4AF5A]" />
            <span>{t.copy}</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
