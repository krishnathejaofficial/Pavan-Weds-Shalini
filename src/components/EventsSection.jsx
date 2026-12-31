import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  Clock,
  Flame,
  Flower2,
  MapPin,
  Music2,
  Navigation,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { SectionHeader } from './RoyalOrnament';
import Tilt3DCard from './Tilt3DCard';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';
import { KalamkariBackdrop } from './SouthIndianDecor';
import { OptionalArt } from './CinematicScenes';
import { PeacockCorners, burstTalambralu } from './TraditionalEffects';

let talambraluPoured = false;

const ICONS = {
  Sun,
  Flower2,
  Music2,
  Sparkles,
  Flame,
};

const RECEPTION_TIMELINE = [
  { time: '6:00 PM', label: 'Swagatam & Nadaswaram', icon: Music2 },
  { time: '7:00 PM', label: 'Stage Welcome & Blessings', icon: Sparkles },
  { time: '7:45 PM+', label: 'Royal Festive Dinner', icon: Utensils },
];

export default function EventsSection({ lang, t, onTapSound }) {
  const activeEvents = WEDDING_CONFIG.events.filter((e) => e.on);
  const [ritualsOpen, setRitualsOpen] = useState(false);

  return (
    <section id="festivities" className="relative isolate z-10 px-4 py-14">
      <KalamkariBackdrop />
      {/* Pellipeeta: the decorated wedding mandapam where the Muhurtham takes place */}
      <div
        className="relative -mx-4 -mt-14 mb-2 overflow-hidden"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)',
        }}
      >
        <motion.div
          initial={{ scale: 1.1 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 3.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <OptionalArt src={WEDDING_CONFIG.images.generated.pellipeeta} className="block aspect-[900/1077] w-full object-cover" />
        </motion.div>
      </div>
      <LotusGarlandDivider className="mb-1" />
      <SectionHeader eyebrow="25 – 26 Feb 2027" title={t.fest} subtitle={t.festSub} />

      <div className="space-y-7">
        {activeEvents.map((ev, idx) => {
          const Icon = ICONS[ev.iconName] || Sparkles;
          const isMuhurtham = ev.id === 'ph';
          const isReception = ev.id === 'rc';

          const dateLabel = formatIST(ev.date, lang, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
          const timeLabel = isMuhurtham
            ? t.muhWindow || '3:00 AM – 4:00 AM (Pushkara Kalam)'
            : `${formatTimeIST(ev.date, lang)} ${t.onw || 'onwards'}`;

          return (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, y: 24, rotateX: 6 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: idx * 0.1 }}
              style={{ perspective: '1100px' }}
              onViewportEnter={() => {
                // Talambralu: pearls & turmeric rice pour down as the Muhurtham card arrives
                if (isMuhurtham && !talambraluPoured) {
                  talambraluPoured = true;
                  setTimeout(() => burstTalambralu(), 450);
                }
              }}
            >
              <Tilt3DCard
                maxTilt={4}
                className="relative overflow-hidden rounded-3xl border border-[#D4AF5A]/65 bg-theme-card/95 p-4 shadow-[0_26px_65px_rgba(0,0,0,0.72)] ring-1 ring-inset ring-white/10 backdrop-blur-md"
              >
                <TemplePillarCorners />
                <PeacockCorners className="w-[21%]" />

                {/* Sculpted Hindu Temple-Arch Scenic Window */}
                <div className="relative overflow-hidden rounded-t-[130px] rounded-b-2xl border-2 border-[#D4AF5A]/75 bg-theme-deep p-1 shadow-inner">
                  <div className="relative h-52 overflow-hidden rounded-t-[124px] rounded-b-xl border border-[#D4AF5A]/35">
                    <img loading="lazy" decoding="async"
                      src={ev.image}
                      alt={t[`e_${ev.id}`]}
                      className="h-full w-full object-cover object-center transition duration-700 hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-theme-outer/85 via-transparent to-theme-outer/30" />

                    {/* Day Tag */}
                    <span className="absolute left-3.5 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/75 bg-theme-surface/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFF3C4] shadow-md backdrop-blur-sm">
                      <Calendar className="h-3 w-3 text-[#D4AF5A]" />
                      <span>{isMuhurtham ? 'Day 2 · Dawn' : 'Day 1 · Evening'}</span>
                    </span>

                    {/* Sacred Motif Crest Badge */}
                    <div className="absolute right-3.5 bottom-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF5A] bg-theme-surface/95 text-[#FFF3C4] shadow-xl">
                      <Icon className="h-4 w-4 text-[#D4AF5A]" />
                    </div>
                  </div>
                </div>

                {/* Rich Ceremony Card Body */}
                <div className="relative z-10 px-1.5 pt-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D4AF5A]">
                    <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#D4AF5A]/70" />
                    <span>{isMuhurtham ? 'Pushkara Kalam Muhurtham' : t.rcpBadge || 'Evening Soirée'}</span>
                    <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#D4AF5A]/70" />
                  </div>

                  <h3 className="gold-foil mt-1 font-serif text-3xl font-semibold tracking-wide">
                    {t[`e_${ev.id}`]}
                  </h3>

                  {/* Structured Date, Time & Venue Pills */}
                  <div className="mt-3.5 space-y-2 rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/85 p-3 text-left text-xs text-[#FBF7EE]">
                    <p className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                      <span className="font-semibold text-[#FFF3C4]">{dateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                      <span className="font-medium text-[#F7E7B7]">{timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#D4AF5A]" />
                      <span className="text-[#EBD399]">{ev.place}</span>
                    </p>
                  </div>

                  {/* Reception Evening Flow OR Muhurtham Vedic Rituals */}
                  {isReception && (
                    <div className="mt-3.5 space-y-2.5">
                      <p className="font-serif text-[13.5px] italic leading-relaxed text-[#EBD399]/90">
                        {t.rcpl}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        {RECEPTION_TIMELINE.map((slot) => {
                          const SlotIcon = slot.icon;
                          return (
                            <div
                              key={slot.time}
                              className="rounded-xl border border-[#D4AF5A]/25 bg-theme-deep/75 px-1.5 py-2"
                            >
                              <SlotIcon className="mx-auto h-3.5 w-3.5 text-[#D4AF5A]" />
                              <p className="mt-1 text-[9.5px] font-bold text-[#FFF3C4]">{slot.time}</p>
                              <p className="mt-0.5 text-[9px] leading-tight text-[#EBD399]/80">
                                {slot.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {isMuhurtham && (
                    <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                      {[
                        {
                          src: WEDDING_CONFIG.images.generated.jeelakarraBellam,
                          title: 'Jeelakarra-Bellam',
                          sub: '3:00 AM · Sumuhurtham',
                          round: true,
                        },
                        {
                          src: WEDDING_CONFIG.images.generated.mangalasutram,
                          title: 'Mangalya Dharana',
                          sub: 'Sacred Mangalasutram',
                        },
                      ].map((f) => (
                        <figure
                          key={f.title}
                          className="rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/80 p-2.5"
                        >
                          <div className="mx-auto aspect-square w-[86%]">
                            <img
                              src={f.src}
                              alt={f.title}
                              loading="lazy"
                              className={`h-full w-full ${
                                f.round
                                  ? 'rounded-full object-cover shadow-[0_0_22px_rgba(255,180,80,0.3)]'
                                  : 'object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]'
                              }`}
                            />
                          </div>
                          <figcaption className="mt-2">
                            <p className="font-serif text-[13px] font-semibold text-[#FFF3C4]">{f.title}</p>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#D4AF5A]">{f.sub}</p>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {isMuhurtham && (
                    <div className="mt-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {['Jeelakarra Bellam', 'Mangalya Dharana', 'Talambralu', 'Saptapadi'].map(
                          (rit) => (
                            <span
                              key={rit}
                              className="rounded-full border border-[#D4AF5A]/35 bg-theme-deep/80 px-2.5 py-1 text-[9.5px] font-medium text-[#FFF3C4]"
                            >
                              ✦ {rit}
                            </span>
                          )
                        )}
                      </div>

                      {Array.isArray(t.rituals) && t.rituals.length > 0 && (
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setRitualsOpen((v) => !v);
                              onTapSound?.();
                            }}
                            className="inline-flex w-full items-center justify-between rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3.5 py-2.5 text-[11px] font-semibold text-[#FFF3C4] transition hover:border-[#D4AF5A]"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Flame className="h-3.5 w-3.5 text-[#D4AF5A]" />
                              <span>Sacred Vedic Rituals Guide ({t.rituals.length})</span>
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 text-[#D4AF5A] transition-transform duration-300 ${
                                ritualsOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {ritualsOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.35 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-2 space-y-2 text-left">
                                  {t.rituals.map((rit, rIdx) => (
                                    <div
                                      key={rit.title}
                                      className="rounded-xl border border-[#D4AF5A]/25 bg-theme-deep/85 p-2.5"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-serif text-sm font-bold text-[#FFF3C4]">
                                          {rIdx + 1}. {rit.title}
                                        </span>
                                        <span className="shrink-0 rounded-full border border-[#D4AF5A]/35 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#D4AF5A]">
                                          {rit.time}
                                        </span>
                                      </div>
                                      <p className="mt-1 text-[10.5px] leading-relaxed text-[#EBD399]/85">
                                        {rit.desc}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Card Actions */}
                  <div className="mt-4 flex items-center gap-2 border-t border-[#D4AF5A]/25 pt-3">
                    <a
                      href="#venue"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-theme-deep/85 py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FFF3C4] transition hover:border-[#D4AF5A]"
                    >
                      <Navigation className="h-3.5 w-3.5 text-[#D4AF5A]" />
                      <span>{t.dir || 'Directions'}</span>
                    </a>
                    <a
                      href="#rsvp-wishes"
                      className="btn-shimmer inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated py-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FFF3C4] shadow transition hover:brightness-110"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Bless / RSVP</span>
                    </a>
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
