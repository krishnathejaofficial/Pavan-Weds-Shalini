import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';

export default function StorySection({ t }) {
  const photos = WEDDING_CONFIG.photos;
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

  return (
    <section id="story" className="relative z-10 py-16 sm:py-24">
      <div className="px-4 sm:px-6">
        <SectionHeader eyebrow={t.gshort + ' & ' + t.bshort} title={t.story} subtitle={t.storySub} />
      </div>

      {/* Horizontal Snap Carousel (Mobile-First & Responsive Desktop) */}
      <div className="relative mx-auto max-w-6xl">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[10vw] pb-4 sm:gap-6 sm:px-10"
        >
          {photos.map((photo, idx) => (
            <motion.button
              key={photo.src}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              whileTap={{ scale: 0.98 }}
              className="group relative w-[78vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-3xl border border-[#D4AF5A]/50 bg-[#1A0309] text-left shadow-[0_20px_50px_rgba(0,0,0,0.55)] focus:outline-none sm:w-[300px] md:w-[320px]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt={t.cap[idx] || ''}
                  loading="lazy"
                  style={{ objectPosition: photo.pos }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A0309] via-[#1A0309]/15 to-transparent" />

                {/* Expand Badge */}
                <span className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#2B0610]/70 text-[#F7E7B7] backdrop-blur-md transition group-hover:bg-[#D4AF5A] group-hover:text-[#2B0610]">
                  <Expand className="h-4 w-4" />
                </span>

                {/* Caption */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#D4AF5A]">
                    {String(idx + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                  </p>
                  <p className="mt-1 font-serif text-lg italic leading-snug text-[#F7E7B7]">
                    {t.cap[idx] || ''}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Navigation Dots & Controls */}
        <div className="mt-4 flex items-center justify-center gap-4 px-4">
          <button
            type="button"
            onClick={() => scrollToIdx(Math.max(0, activeIdx - 1))}
            aria-label="Previous photo"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#D4AF5A]/45 bg-[#3B0A17]/80 text-[#F7E7B7] transition hover:border-[#D4AF5A] sm:flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {photos.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Photo ${idx + 1}`}
                onClick={() => scrollToIdx(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIdx ? 'w-6 bg-[#D4AF5A]' : 'w-2 bg-[#D4AF5A]/30 hover:bg-[#D4AF5A]/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToIdx(Math.min(photos.length - 1, activeIdx + 1))}
            aria-label="Next photo"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#D4AF5A]/45 bg-[#3B0A17]/80 text-[#F7E7B7] transition hover:border-[#D4AF5A] sm:flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] tracking-wide text-[#EBD399]/65">{t.tapZoom}</p>
      </div>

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
              className="absolute right-4 top-[max(16px,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#2B0610]/85 text-[#F7E7B7]"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[86dvh] w-full max-w-3xl flex-col items-center"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#D4AF5A]/50 bg-[#1A0309] shadow-2xl">
                <img
                  src={photos[lightboxIdx].src}
                  alt={t.cap[lightboxIdx] || ''}
                  className="max-h-[72dvh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-4 flex w-full items-center justify-between gap-3 px-2">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#2B0610] text-[#F7E7B7]"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="text-center">
                  <p className="font-serif text-lg italic text-[#F7E7B7]">
                    {t.cap[lightboxIdx] || ''}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF5A]">
                    {lightboxIdx + 1} / {photos.length}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#2B0610] text-[#F7E7B7]"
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
