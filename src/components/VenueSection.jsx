import { motion } from 'framer-motion';
import { Car, Compass, Copy, ExternalLink, MapPin, Plane, Train } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import Tilt3DCard from './Tilt3DCard';

const HUB_ICONS = { Plane, Train };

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
    <section id="venue" className="relative z-10 px-4 py-14">
      <SectionHeader eyebrow={WEDDING_CONFIG.venueCity} title={t.loc} subtitle={t.locSub} />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        style={{ perspective: '1100px' }}
      >
        <Tilt3DCard
          maxTilt={5}
          className="overflow-hidden rounded-3xl border border-[#D4AF5A]/60 bg-theme-card/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10 backdrop-blur-md"
        >
          {/* Architectural Venue Banner */}
          <a
            href={WEDDING_CONFIG.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.dir}
            className="group relative block h-48 overflow-hidden rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep"
          >
            <img
              src={WEDDING_CONFIG.images.mandapPalace}
              alt={WEDDING_CONFIG.venueName}
              className="h-full w-full object-cover opacity-50 transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-theme-deep via-theme-surface/55 to-transparent" />

            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF5A] bg-theme-surface/90 text-[#F7E7B7] shadow-xl">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#D4AF5A]/25" />
                <MapPin className="relative h-5 w-5 text-[#F7E7B7]" />
              </div>
              <p className="mt-2.5 font-serif text-2xl font-semibold text-[#F7E7B7]">
                {WEDDING_CONFIG.venueName}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#D4AF5A]">
                <Compass className="h-3.5 w-3.5" />
                <span>{t.dir}</span>
                <ExternalLink className="h-3 w-3" />
              </p>
            </div>
          </a>

          <p className="mt-5 text-center text-xs leading-relaxed text-[#FBF7EE]/85">
            {WEDDING_CONFIG.address}
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={WEDDING_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F7E7B7] shadow-lg"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{t.dir}</span>
            </a>

            <button
              type="button"
              onClick={copyAddress}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D4AF5A]/55 bg-transparent px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F7E7B7] transition hover:bg-[#D4AF5A]/15 active:scale-95"
            >
              <Copy className="h-3.5 w-3.5 text-[#D4AF5A]" />
              <span>{t.copy}</span>
            </button>
          </div>
        </Tilt3DCard>
      </motion.div>

      {/* Smart Travel & Stay Concierge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay: 0.1 }}
        className="mt-6 rounded-3xl border border-[#D4AF5A]/50 bg-theme-card/95 p-5 shadow-xl ring-1 ring-inset ring-white/10"
      >
        <div className="mb-4 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF5A]">
            {t.travelTitle}
          </p>
          <p className="mt-1 text-xs text-[#FBF7EE]/85">{t.travelSub}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {WEDDING_CONFIG.travelHubs.map((hub) => {
            const Icon = HUB_ICONS[hub.iconName] || Car;
            return (
              <div
                key={hub.id}
                className="rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/90 p-3"
              >
                <div className="flex items-center gap-1.5 text-[#D4AF5A]">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-[11px] font-semibold text-[#F7E7B7]">
                    {t.hubNames?.[hub.id]}
                  </span>
                </div>
                <p className="mt-1.5 font-serif text-sm font-semibold text-[#F7E7B7]">
                  {hub.dist} · {hub.time}
                </p>
                <p className="mt-0.5 text-[10px] text-[#EBD399]/80">{hub.route}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-start gap-2 rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/75 p-3 text-[11px] leading-relaxed text-[#EBD399]/90">
          <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF5A]" />
          <span>{t.parkingNote}</span>
        </div>
      </motion.div>
    </section>
  );
}
