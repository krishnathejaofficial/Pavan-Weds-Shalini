import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Play, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import { GopuramCrown, TemplePillarCorners } from './TempleFrames';

const TRAILER_FRAMES = [
  { src: '/assets/photos/p4.webp', pos: '50% 35%' },
  { src: '/assets/photos/p1.webp', pos: '45% 32%' },
  { src: '/assets/photos/p5.webp', pos: '50% 25%' },
  { src: '/assets/photos/p6.webp', pos: '50% 30%' },
];

export default function EngagementVideoSection({ t, onPlayVideo }) {
  const [playing, setPlaying] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);

  // Continuous live looping trailer preview before user taps Play
  useEffect(() => {
    if (playing) return;
    const timer = setInterval(() => {
      setFrameIdx((i) => (i + 1) % TRAILER_FRAMES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [playing]);

  const handleStartVideo = () => {
    onPlayVideo?.();
    setPlaying(true);
  };

  return (
    <section id="engagement-film" className="relative z-10 px-4 py-12">
      <GopuramCrown className="mb-1" />
      <SectionHeader
        eyebrow={t.videoEyebrow}
        title={t.videoTitle}
        subtitle={t.videoSub}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
        className="relative rounded-3xl border border-[#D4AF5A]/65 bg-theme-card/95 p-3 shadow-[0_26px_65px_rgba(0,0,0,0.75)] ring-1 ring-inset ring-white/10"
      >
        <TemplePillarCorners />
        {/* Top Cinema Strip Header */}
        <div className="mb-2.5 flex items-center justify-between px-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#EBD399]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D4AF5A]" />
            <span>Pavan &amp; Shalini · Film</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#D4AF5A]">
            <Sparkles className="h-3 w-3" />
            <span>HD Highlights</span>
          </span>
        </div>

        {/* 16:9 Theater Frame */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#D4AF5A]/45 bg-theme-outer">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${WEDDING_CONFIG.youtubeVideoId}?autoplay=1&rel=0&modestbranding=1`}
              title="Pavan & Shalini Engagement Film"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={handleStartVideo}
              aria-label={t.videoPlay}
              className="group relative block h-full w-full text-left focus:outline-none"
            >
              {/* Live Crossfading Ken Burns Video Trailer Loop */}
              <AnimatePresence mode="sync">
                <motion.img loading="lazy" decoding="async"
                  key={TRAILER_FRAMES[frameIdx].src}
                  src={TRAILER_FRAMES[frameIdx].src}
                  alt="Pavan & Shalini Engagement Film"
                  style={{ objectPosition: TRAILER_FRAMES[frameIdx].pos }}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1.1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 1.0 },
                    scale: { duration: 4.0, ease: 'easeOut' },
                  }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>

              {/* Cinema Letterbox Bars + Warm Vignette */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-theme-outer to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-theme-outer to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-theme-outer/90 via-theme-outer/35 to-theme-outer/40" />

              {/* Animated Trailer Progress Indicator Bars */}
              <div className="absolute left-3 right-3 top-2.5 flex gap-1.5">
                {TRAILER_FRAMES.map((_, i) => (
                  <span
                    key={i}
                    className={`h-[2px] flex-1 rounded-full transition-colors duration-300 ${
                      i === frameIdx ? 'bg-[#F7E7B7]' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>

              {/* Center Play CTA */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F7E7B7] bg-theme-surface/90 text-[#F7E7B7] shadow-[0_0_40px_rgba(212,175,90,0.7)] backdrop-blur-md transition duration-300 group-hover:scale-110">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#D4AF5A]/35" />
                  <Play className="relative ml-1 h-7 w-7 fill-[#F7E7B7] text-[#F7E7B7]" />
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/60 bg-theme-outer/90 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F7E7B7] shadow-lg backdrop-blur-sm">
                  <Film className="h-3 w-3 text-[#D4AF5A]" />
                  {t.videoPlay}
                </span>
              </div>
            </button>
          )}
        </div>
      </motion.div>
    </section>
  );
}
