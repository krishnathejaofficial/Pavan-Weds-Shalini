import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Globe, Volume2, VolumeX, Check } from 'lucide-react';
import { LANGS } from '../data/translations';

export default function FloatingControls({
  visible,
  isPlaying,
  onToggleMusic,
  lang,
  onChangeLang,
  t,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  if (!visible) return null;

  return (
    <>
      {/* Top Gold Reading Progress Bar constrained to Mobile Frame */}
      <div className="pointer-events-none fixed left-1/2 top-0 z-50 w-full max-w-[440px] -translate-x-1/2">
        <motion.div
          style={{ scaleX }}
          className="h-[2.5px] origin-left bg-gradient-to-r from-[#9A7424] via-[#F7E7B7] to-[#D4AF5A]"
        />
      </div>

      {/* Safe-area responsive top bar inside Mobile Frame */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="pointer-events-none fixed left-1/2 top-0 z-50 flex w-full max-w-[440px] -translate-x-1/2 items-center justify-between px-3.5 pt-[max(12px,env(safe-area-inset-top))]"
      >
        {/* Music Pill */}
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isPlaying ? t.musicOn : t.musicOff}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#D4AF5A]/50 bg-[#07142B]/85 px-3 py-1.5 text-xs font-medium text-[#F7E7B7] shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-[#D4AF5A] active:scale-95"
        >
          {isPlaying ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#D4AF5A]" />
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                {[0, 0.2, 0.4, 0.15].map((delay, idx) => (
                  <motion.span
                    key={idx}
                    className="w-[2px] rounded-full bg-[#F7E7B7]"
                    animate={{ height: ['35%', '100%', '45%'] }}
                    transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse', delay }}
                  />
                ))}
              </span>
              <span className="text-[11px] tracking-wide">{t.musicOn}</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-[#D4AF5A]/75" />
              <span className="text-[11px] tracking-wide text-[#FBF7EE]/75">{t.musicOff}</span>
            </>
          )}
        </button>

        {/* Language Selector */}
        <div ref={menuRef} className="pointer-events-auto relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((o) => !o);
            }}
            aria-label="Select Language"
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-[#07142B]/85 px-3 py-1.5 text-xs font-medium text-[#F7E7B7] shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-[#D4AF5A] active:scale-95"
          >
            <Globe className="h-3.5 w-3.5 text-[#D4AF5A]" />
            <span>{LANGS[lang]?.short || 'EN'}</span>
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.ul
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 mt-2 w-36 overflow-hidden rounded-2xl border border-[#D4AF5A]/50 bg-[#07142B]/95 p-1.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
              >
                {Object.entries(LANGS).map(([code, meta]) => {
                  const active = code === lang;
                  return (
                    <li key={code}>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeLang(code);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          active
                            ? 'bg-[#D4AF5A]/20 font-semibold text-[#F7E7B7]'
                            : 'text-[#FBF7EE]/85 hover:bg-white/5 hover:text-[#FBF7EE]'
                        }`}
                      >
                        <span>{meta.label}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#D4AF5A]" />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
    </>
  );
}
