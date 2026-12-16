import { motion } from 'framer-motion';
import { Calendar, Clock, Flame, Flower2, MapPin, Music2, Sparkles, Sun } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { formatIST, formatTimeIST } from '../utils/dateFormat';
import { SectionHeader } from './RoyalOrnament';
import Tilt3DCard from './Tilt3DCard';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';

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
    <section id="festivities" className="relative z-10 px-4 py-14">
      <LotusGarlandDivider className="mb-1" />
      <SectionHeader eyebrow="25 – 26 Feb 2027" title={t.fest} subtitle={t.festSub} />

      <div className="space-y-5">
        {activeEvents.map((ev, idx) => {
          const Icon = ICONS[ev.iconName] || Sparkles;
          const dateLabel = formatIST(ev.date, lang, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          });
          const timeLabel =
            ev.id === 'ph'
              ? t.muhWindow || '3:00 AM – 4:00 AM (Pushkara Kalam)'
              : formatTimeIST(ev.date, lang);

          return (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, y: 24, rotateX: 6 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: idx * 0.1 }}
              style={{ perspective: '1000px' }}
            >
              <Tilt3DCard
                maxTilt={6}
                className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl border border-[#D4AF5A]/55 bg-theme-deep shadow-[0_22px_55px_rgba(0,0,0,0.65)]"
              >
                <img
                  src={ev.image}
                  alt={t[`e_${ev.id}`]}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-theme-outer/35 via-theme-deep/75 to-theme-outer/98" />
                <TemplePillarCorners />

                {/* Clean Top Icon Badge */}
                <div className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF5A]/65 bg-theme-surface/90 text-[#F7E7B7] shadow-lg backdrop-blur-md">
                  <Icon className="h-4 w-4" />
                </div>

                {/* Card Body */}
                <div className="relative z-10 p-6">
                  <div className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#D4AF5A]">
                    <span className="h-px w-6 bg-[#D4AF5A]/60" />
                    <span>{ev.id === 'ph' ? 'Shubh Muhurtham' : 'Shubh Utsav'}</span>
                  </div>

                  <h3 className="gold-foil font-serif text-3xl font-semibold tracking-wide">
                    {t[`e_${ev.id}`]}
                  </h3>

                  <div className="mt-3.5 space-y-2 border-t border-[#D4AF5A]/35 pt-3.5 text-xs text-[#FBF7EE]">
                    <p className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-[#F5DFA0]" />
                      <span className="font-medium">{dateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#F5DFA0]" />
                      <span>{timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#F5DFA0]" />
                      <span className="text-[#FFF2C2]">{ev.place}</span>
                    </p>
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
