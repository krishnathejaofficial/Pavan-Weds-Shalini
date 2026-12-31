import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Globe, Volume2, VolumeX, Check } from 'lucide-react';
import { LANGS } from '../data/translations';
import { PHONE } from '../utils/perf';
import { usePageProgress } from '../hooks/usePageProgress';

// Phones use the lighter progress tracker (no layout reads while scrolling)
const useProgressBar = PHONE
  ? usePageProgress
  : () => {
      const { scrollYProgress } = useScroll();
      return useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });
    };

export default function FloatingControls({
  visible,
  isPlaying,
  onToggleMusic,
  lang,
  onChangeLang,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const scaleX = useProgressBar();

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
      {/* Top Gold Reading Progress Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="mx-auto w-full max-w-[440px]">
          <motion.div
            style={{ scaleX }}
            className="h-[2.5px] origin-left bg-gradient-to-r from-[#9A7424] via-[#F7E7B7] to-[#D4AF5A]"
          />
        </div>
      </div>

      {/* Top-Edge Aligned Speaker Icon (left) & Language Switcher (right) */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50"
      >
        <div className="mx-auto flex w-full max-w-[440px] items-center justify-between px-3 pt-[max(10px,env(safe-area-inset-top))]">
          {/* Minimal Speaker Icon Only at Top-Left Edge */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isPlaying ? 'Mute music' : 'Play music'}
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF5A]/55 bg-theme-surface/90 text-[#F7E7B7] shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-[#D4AF5A] active:scale-90"
          >
            {isPlaying ? (
              <Volume2 className="h-4 w-4 text-[#F7E7B7]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#D4AF5A]/75" />
            )}
          </button>

          {/* Language Switcher at Top-Right Edge */}
          <div ref={menuRef} className="pointer-events-auto relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((o) => !o);
              }}
              aria-label="Select Language"
              className="flex h-9 items-center gap-1.5 rounded-full border border-[#D4AF5A]/55 bg-theme-surface/90 px-3 text-xs font-medium text-[#F7E7B7] shadow-lg shadow-black/50 backdrop-blur-md transition hover:border-[#D4AF5A] active:scale-95"
            >
              <Globe className="h-3.5 w-3.5 text-[#D4AF5A]" />
              <span>{LANGS[lang]?.short || 'EN'}</span>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.ul
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-36 overflow-hidden rounded-2xl border border-[#D4AF5A]/55 bg-theme-surface/95 p-1.5 shadow-2xl shadow-black/75 backdrop-blur-xl"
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
        </div>
      </motion.header>
    </>
  );
}
