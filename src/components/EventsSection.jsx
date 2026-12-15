import { motion } from 'framer-motion';
import { Calendar, Clock, Flame, Flower2, MapPin, Music2, Sparkles, Sun } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { SectionHeader } from './RoyalOrnament';

const ICONS = {
  Sun,
  Flower2,
  Music2,
  Sparkles,
  Flame,
};

export default function EventsSection({ lang, t }) {
  const activeEvents = WEDDING_CONFIG.events.filter((e) => e.on);

  return (
    <section id="festivities" className="relative z-10 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader eyebrow="25 – 26 Feb 2027" title={t.fest} subtitle={t.festSub} />

      <div
        className={`mx-auto grid w-full max-w-5xl gap-6 ${
          activeEvents.length === 1
            ? 'max-w-md grid-cols-1'
            : activeEvents.length === 2
              ? 'max-w-4xl grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {activeEvents.map((ev, idx) => {
          const Icon = ICONS[ev.iconName] || Sparkles;
          const dateLabel = formatIST(ev.date, lang, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          });
          const timeLabel = formatTimeIST(ev.date, lang);

          return (
            <motion.article
              key={ev.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: idx * 0.12 }}
              className="group relative flex min-h-[430px] flex-col justify-end overflow-hidden rounded-3xl border border-[#D4AF5A]/50 bg-[#1E040B] shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:min-h-[480px]"
            >
              {/* Photorealistic Palace / Mandap Scene */}
              <img
                src={ev.image}
                alt={t[`e_${ev.id}`]}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              {/* Editorial Gradient Scrim */}
              <div
                className={`absolute inset-0 bg-gradient-to-b ${ev.accent}`}
              />
              <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#D4AF5A]/30" />

              {/* Top Icon Badge */}
              <div className="absolute left-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF5A]/60 bg-[#2B0610]/75 text-[#F7E7B7] shadow-lg backdrop-blur-md">
                <Icon className="h-5 w-5" />
              </div>

              {/* Card Body */}
              <div className="relative z-10 p-6 sm:p-7">
                <h3 className="gold-foil font-serif text-3xl font-semibold tracking-wide sm:text-4xl">
                  {t[`e_${ev.id}`]}
                </h3>

                <div className="mt-4 space-y-2 text-xs text-[#FBF5EC]/90 sm:text-sm">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                    <span className="font-medium">{dateLabel}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                    <span>{timeLabel}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                    <span className="text-[#EBD399]/90">{ev.place}</span>
                  </p>
                </div>

                {/* Attire Swatch Pill */}
                <div className="mt-5 flex items-center gap-3 border-t border-[#D4AF5A]/30 pt-4">
                  <span
                    className="h-6 w-6 shrink-0 rounded-full border-2 border-[#F7E7B7] shadow"
                    style={{ backgroundColor: ev.swatch }}
                  />
                  <div className="text-xs leading-snug">
                    <span className="font-semibold uppercase tracking-wider text-[#D4AF5A]">
                      {t.dress}:{' '}
                    </span>
                    <span className="text-[#FBF5EC]/85">{t[`d_${ev.id}`]}</span>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
