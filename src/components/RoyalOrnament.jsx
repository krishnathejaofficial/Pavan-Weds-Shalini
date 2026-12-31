import { useState } from 'react';
import { motion } from 'framer-motion';
import { WEDDING_CONFIG } from '../data/weddingConfig';

export function GoldDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-gradient-to-r from-transparent via-[#D4AF5A]/60 to-[#D4AF5A]" />
      {/* Fine engraved gold lotus bud */}
      <svg className="h-4 w-9" viewBox="0 0 36 16" aria-hidden="true">
        <defs>
          <linearGradient id="gd-lotus" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF1BF" />
            <stop offset="100%" stopColor="#B8892E" />
          </linearGradient>
        </defs>
        <path d="M18 1.5 C 20.6 4.6 20.6 9.6 18 13.5 C 15.4 9.6 15.4 4.6 18 1.5 Z" fill="url(#gd-lotus)" />
        <path d="M18 13.5 C 13.6 12.4 11.2 9 11.6 5.6 C 14.2 7.2 16.4 10 18 13.5 Z" fill="#D4AF5A" opacity="0.85" />
        <path d="M18 13.5 C 22.4 12.4 24.8 9 24.4 5.6 C 21.8 7.2 19.6 10 18 13.5 Z" fill="#D4AF5A" opacity="0.85" />
        <circle cx="6" cy="8.5" r="1.1" fill="#D4AF5A" opacity="0.7" />
        <circle cx="30" cy="8.5" r="1.1" fill="#D4AF5A" opacity="0.7" />
      </svg>
      <span className="h-px w-10 bg-gradient-to-l from-transparent via-[#D4AF5A]/60 to-[#D4AF5A]" />
    </div>
  );
}

export function SectionHeader({ eyebrow, title, subtitle }) {
  const [rings, setRings] = useState(0);
  const ring = () => {
    setRings((r) => r + 1);
    window.dispatchEvent(new Event('wedding-bell'));
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mb-7 max-w-sm text-center"
    >
      {/* Tap the heading to ring the temple bell */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${title}: ring the temple bell`}
        onClick={ring}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), ring())}
        className="relative cursor-pointer select-none focus:outline-none"
      >
        <div className="relative mx-auto mb-1 h-8 w-5">
          <motion.img loading="lazy" decoding="async"
            key={rings}
            src={WEDDING_CONFIG.images.generated.templeBell}
            alt=""
            aria-hidden="true"
            draggable={false}
            initial={false}
            animate={rings ? { rotate: [0, 24, -19, 14, -9, 5, -2, 0] } : undefined}
            transition={{ duration: 2.4, ease: 'easeOut' }}
            style={{ transformOrigin: '50% 0%' }}
            className={`h-full w-full object-contain drop-shadow-[0_3px_5px_rgba(0,0,0,0.55)] ${rings ? '' : 'bell-idle'}`}
          />
          {rings > 0 && (
            <motion.span
              key={`r${rings}`}
              aria-hidden="true"
              initial={{ opacity: 0.7, scale: 0.4 }}
              animate={{ opacity: 0, scale: 3.2 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="pointer-events-none absolute left-1/2 top-[70%] h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F7E7B7]/70"
            />
          )}
        </div>
        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#EBD399]">
            {eyebrow}
          </p>
        )}
        <h2 className="gold-foil font-serif text-3xl font-semibold tracking-wide">
          {title}
        </h2>
      </div>
      <GoldDivider className="my-3" />
      {subtitle && (
        <p className="mx-auto text-xs leading-relaxed text-[#FBF7EE]/90">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
