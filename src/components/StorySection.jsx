import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, Shuffle, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';
import { KalamkariBackdrop } from './SouthIndianDecor';
import { Saptapadi } from './TraditionalEffects';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function StorySection({ t, lang }) {
  const [photos, setPhotos] = useState(() => shuffleArray(WEDDING_CONFIG.photos));
  const scrollRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const children = [...el.children];
    if (!children.length) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const d = Math.abs(center - childCenter);
      if (d < minDist) {
        minDist = d;
        closest = idx;
      }
    });
    setActiveIdx(closest);
  };

  const scrollToIdx = (idx) => {
    const el = scrollRef.current;
    if (!el || !el.children[idx]) return;
    const child = el.children[idx];
    el.scrollTo({
      left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  const handleShuffle = () => {
    setPhotos((prev) => shuffleArray(prev));
    setActiveIdx(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  return (
    <section id="story" className="relative isolate z-10 py-14">
      <KalamkariBackdrop />
      <div className="px-4">
        <LotusGarlandDivider className="mb-1" />
        <SectionHeader
          eyebrow={`${t.gshort} & ${t.bshort}`}
          title={t.story}
          subtitle={t.storySub}
        />
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-10 pb-4"
        >
          {photos.map((photo, idx) => (
            <motion.button
              key={photo.src}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              whileTap={{ scale: 0.98 }}
              className="group relative w-[275px] shrink-0 snap-center overflow-hidden rounded-3xl border border-[#D4AF5A]/50 bg-theme-deep text-left shadow-[0_18px_45px_rgba(0,0,0,0.6)] focus:outline-none"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <TemplePillarCorners />
                <img
                  src={photo.src}
                  alt={t.cap[photo.captionIdx ?? idx] || ''}
                  loading="lazy"
                  style={{ objectPosition: photo.pos }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-theme-deep via-theme-deep/15 to-transparent" />

                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface/85 text-[#F7E7B7] backdrop-blur-md">
                  <Expand className="h-3.5 w-3.5" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#D4AF5A]">
                    {String(idx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </p>
                  <p className="mt-1 font-serif text-base italic leading-snug text-[#F7E7B7]">
                    {t.cap[photo.captionIdx ?? idx] || ''}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Navigation Dots + Shuffle Button */}
        <div className="mt-3 flex items-center justify-center gap-3 px-4">
          <div className="flex items-center gap-2">
            {photos.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Photo ${idx + 1}`}
                onClick={() => scrollToIdx(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIdx ? 'w-6 bg-[#D4AF5A]' : 'w-2 bg-[#D4AF5A]/30'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle photos"
            className="inline-flex items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-surface/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EBD399] transition hover:border-[#D4AF5A] active:scale-95"
          >
            <Shuffle className="h-3 w-3 text-[#D4AF5A]" />
            <span>{t.shuffleBtn || 'Shuffle'}</span>
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] tracking-wide text-[#EBD399]/65">{t.tapZoom}</p>
      </div>

      {/* Saptapadi: seven kumkum footprints with the seven vows */}
      <Saptapadi lang={lang} />

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4 backdrop-blur-lg"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close"
              className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface/90 text-[#F7E7B7]"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[86dvh] w-full max-w-md flex-col items-center"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#D4AF5A]/50 bg-theme-deep shadow-2xl">
                <img loading="lazy" decoding="async"
                  src={photos[lightboxIdx].src}
                  alt={t.cap[photos[lightboxIdx].captionIdx ?? lightboxIdx] || ''}
                  className="max-h-[70dvh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-4 flex w-full items-center justify-between gap-3 px-2">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface text-[#F7E7B7]"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="text-center">
                  <p className="font-serif text-base italic text-[#F7E7B7]">
                    {t.cap[photos[lightboxIdx].captionIdx ?? lightboxIdx] || ''}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF5A]">
                    {lightboxIdx + 1} / {photos.length}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-theme-surface text-[#F7E7B7]"
                  aria-label="Next"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
