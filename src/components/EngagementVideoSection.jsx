import { useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Play } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';

export default function EngagementVideoSection({ t, onPlayVideo }) {
  const [playing, setPlaying] = useState(false);

  const handleStartVideo = () => {
    onPlayVideo?.();
    setPlaying(true);
  };

  return (
    <section id="engagement-film" className="relative z-10 px-4 py-12">
      <SectionHeader
        eyebrow={t.videoEyebrow}
        title={t.videoTitle}
        subtitle={t.videoSub}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
        className="overflow-hidden rounded-3xl border-2 border-[#D4AF5A]/65 bg-[#050E20] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#D4AF5A]/30 bg-[#040B1A]">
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
              {/* Slow Ken Burns cinema poster preview */}
              <motion.img
                src="/assets/photos/p4.jpg"
                alt="Pavan & Shalini Engagement Film"
                animate={{ scale: [1.02, 1.09, 1.02] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050E20]/90 via-[#07142B]/35 to-[#050E20]/30" />

              {/* Center Gold Play Button */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F7E7B7] bg-[#07142B]/80 text-[#F7E7B7] shadow-[0_0_35px_rgba(212,175,90,0.65)] backdrop-blur-md transition duration-300 group-hover:scale-110">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#D4AF5A]/30" />
                  <Play className="relative ml-1 h-7 w-7 fill-[#F7E7B7] text-[#F7E7B7]" />
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-[#07142B]/85 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F7E7B7] backdrop-blur-sm">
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
