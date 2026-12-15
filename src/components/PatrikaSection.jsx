import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronDown, ListOrdered, RotateCw } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import { RitualIllustration } from './RitualIllustrations';

export default function PatrikaSection({ t, onFlipSound, onTapSound }) {
  const [mode, setMode] = useState('patrika'); // 'patrika' (flip-book) | 'rituals' (illustrated timeline)
  const [flipped, setFlipped] = useState(false);
  const [openIndex, setOpenIndex] = useState(2);
  const rituals = t.rituals || [];

  const toggleFlip = () => {
    setFlipped((f) => !f);
    onFlipSound?.();
  };

  return (
    <section id="patrika" className="relative z-10 px-4 py-14">
      <SectionHeader
        eyebrow={t.patrikaEyebrow}
        title={t.patrikaTitle}
        subtitle={t.patrikaSub}
      />

      {/* Mode Switcher: Lagna Patrika Flip-Book vs Sacred Rituals */}
      <div className="mx-auto mb-5 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/50 bg-theme-surface/95 p-1 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setMode('patrika');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
            mode === 'patrika'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>{t.patrikaTabBook || 'Lagna Patrika'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('rituals');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
            mode === 'rituals'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <ListOrdered className="h-3.5 w-3.5" />
          <span>{t.patrikaTabRituals || 'Sacred Rituals'}</span>
        </button>
      </div>

      {mode === 'patrika' ? (
        /* Traditional Telugu Lagna Patrika 3D Flip-Book */
        <div className="mx-auto max-w-[360px]" style={{ perspective: '1400px' }}>
          <motion.div
            onClick={toggleFlip}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.85, ease: [0.64, 0.04, 0.35, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-[430px] w-full cursor-pointer"
          >
            {/* FRONT PAGE: Traditional Pasupu-Kumkuma Telugu Cover */}
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 overflow-hidden rounded-3xl border-[3px] border-[#C82333] bg-gradient-to-b from-[#FCE181] via-[#F7CE5B] to-[#E6B33D] p-3 text-[#5A0E17] shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
            >
              {/* Traditional Vermilion & Gold Inner Border */}
              <div className="flex h-full flex-col items-center justify-between rounded-2xl border-2 border-[#B3162F]/80 bg-[radial-gradient(circle_at_center,rgba(255,250,224,0.6),transparent_72%)] px-5 py-6 text-center">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B1124]">
                    శ్రీ రస్తు · శుభమస్తు · అవిఘ్నమస్తు
                  </p>
                  <p className="font-serif text-xs font-bold uppercase tracking-[0.22em] text-[#6E0D1B]">
                    Subha Lagna Patrika
                  </p>
                </div>

                <div className="relative flex flex-col items-center">
                  <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-[#B3162F] bg-[#2B0610] p-0.5 shadow-lg">
                    <img
                      src={WEDDING_CONFIG.images.royalCrest}
                      alt="Sri Ganesha"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                  <p className="mt-3 font-serif text-2xl font-bold text-[#6E0D1B]">
                    శుభ వివాహ ఆహ్వాన పత్రిక
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold italic text-[#8A1426]">
                    {t.gshort} &amp; {t.bshort}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#5A0E17]">
                    26 February 2027 · 5:00 AM IST
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B3162F]/55 bg-[#B3162F] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFF3C4] shadow">
                    <RotateCw className="h-3 w-3" />
                    <span>{t.patrikaFlipOpen || 'Tap to Open Patrika'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* BACK PAGE: Formal Inner Lagna Patrika Sheet */}
            <div
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              className="absolute inset-0 overflow-hidden rounded-3xl border-[3px] border-[#C82333] bg-gradient-to-b from-[#FFF6D6] via-[#FBEBA8] to-[#F3D778] p-3 text-[#4E0B14] shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
            >
              <div className="flex h-full flex-col items-center justify-between rounded-2xl border-2 border-[#B3162F]/75 px-4 py-5 text-center">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[#9B1124]">
                    శ్రీ గణేశాయ నమః
                  </p>
                  <p className="mt-1 text-[11px] font-semibold leading-snug text-[#5A0E17]">
                    {t.together}
                  </p>
                </div>

                <div className="w-full space-y-2 border-y border-[#B3162F]/35 py-3">
                  <div>
                    <p className="font-serif text-lg font-bold text-[#6E0D1B]">{t.gname}</p>
                    <p className="text-[11px] text-[#5A0E17]">
                      {t.son} <span className="font-semibold italic">{t.gpar}</span>
                    </p>
                  </div>

                  <p className="font-serif text-base font-bold italic text-[#B3162F]">&amp;</p>

                  <div>
                    <p className="font-serif text-lg font-bold text-[#6E0D1B]">{t.bname}</p>
                    <p className="text-[11px] text-[#5A0E17]">
                      {t.dau} <span className="font-semibold italic">{t.bpar}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9B1124]">
                    Sumuhurtham
                  </p>
                  <p className="font-serif text-base font-bold text-[#4E0B14]">
                    Friday, 26 Feb 2027 · 5:00 AM
                  </p>
                  <p className="text-[11px] font-medium text-[#5A0E17]">
                    Reception: Thu 25 Feb · 6:00 PM onwards
                  </p>
                  <p className="text-[11px] font-semibold text-[#6E0D1B]">
                    {WEDDING_CONFIG.venueName}, {WEDDING_CONFIG.venueCity}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B3162F]/50 bg-[#FFF8E1] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A1426]">
                  <RotateCw className="h-3 w-3" />
                  <span>{t.patrikaFlipClose || 'Flip Cover'}</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Sacred Rituals Timeline with Custom 24k Gold Mini Illustrations */
        <div className="relative rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-5 shadow-[0_22px_55px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10">
          <div className="relative space-y-3 pl-6">
            <span
              aria-hidden="true"
              className="absolute bottom-3 left-[7px] top-3 w-px bg-gradient-to-b from-[#D4AF5A]/20 via-[#D4AF5A]/70 to-[#D4AF5A]/20"
            />

            {rituals.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-6 top-4 h-3.5 w-3.5 rounded-full border-2 transition ${
                      isOpen
                        ? 'border-[#F7E7B7] bg-[#D4AF5A] shadow-[0_0_10px_rgba(212,175,90,0.8)]'
                        : 'border-[#D4AF5A]/70 bg-theme-surface'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setOpenIndex(isOpen ? -1 : idx);
                      onTapSound?.();
                    }}
                    className={`w-full rounded-2xl border px-3.5 py-3 text-left transition ${
                      isOpen
                        ? 'border-[#D4AF5A]/75 bg-theme-elevated/90 shadow-md'
                        : 'border-[#D4AF5A]/25 bg-theme-surface/75 hover:border-[#D4AF5A]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <RitualIllustration index={idx} />
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
                            {item.time}
                          </p>
                          <h3 className="mt-0.5 font-serif text-base font-semibold text-[#F7E7B7]">
                            {item.title}
                          </h3>
                        </div>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#D4AF5A] transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>

                    {isOpen && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-2 border-t border-[#D4AF5A]/20 pt-2 text-xs leading-relaxed text-[#FBF7EE]/90"
                      >
                        {item.desc}
                      </motion.p>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
