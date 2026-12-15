import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flower2 } from 'lucide-react';
import { WEDDING_CONFIG } from './data/weddingConfig';
import { I18N, LANGS } from './data/translations';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import ParticleCanvas from './components/ParticleCanvas';
import FloatingControls from './components/FloatingControls';
import IntroGate from './components/IntroGate';
import HeroSection from './components/HeroSection';
import PushpanjaliBar from './components/PushpanjaliBar';
import SaveTheDateSection from './components/SaveTheDateSection';
import EventsSection from './components/EventsSection';
import PatrikaSection from './components/PatrikaSection';
import StorySection from './components/StorySection';
import ReceptionSection from './components/ReceptionSection';
import VenueSection from './components/VenueSection';
import ClosingSection from './components/ClosingSection';

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('wl');
      if (saved && I18N[saved]) return saved;
    } catch {}
    return 'en';
  });

  const [blessCount, setBlessCount] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('wed_bless_count'));
      if (Number.isFinite(saved) && saved >= 108) return saved;
    } catch {}
    return 108;
  });

  const [showIntro, setShowIntro] = useState(true);
  const [unveiled, setUnveiled] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const { isPlaying, startMusic, toggleMusic } = useAudioPlayer(
    WEDDING_CONFIG.song,
    WEDDING_CONFIG.musicVolume
  );

  const guestName = useMemo(() => {
    const param = new URLSearchParams(window.location.search).get('to');
    return param ? param.trim().slice(0, 40) : '';
  }, []);

  const t = I18N[lang] || I18N.en;

  useEffect(() => {
    document.documentElement.lang = LANGS[lang]?.htmlLang || 'en';
    try {
      localStorage.setItem('wl', lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    document.body.style.overflow = showIntro ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showIntro]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2500);
  }, []);

  const handleUnveil = useCallback(() => {
    startMusic();
    setUnveiled(true);
    setTimeout(() => {
      setShowIntro(false);
    }, 1850);
  }, [startMusic]);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setUnveiled(false);
    setShowIntro(true);
  }, []);

  const handlePushpanjali = useCallback(
    (coords = {}) => {
      setBlessCount((c) => {
        const next = c + 1;
        try {
          localStorage.setItem('wed_bless_count', String(next));
        } catch {}
        return next;
      });
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: {
            shower: true,
            count: 90,
            x: coords.x,
            y: coords.y,
          },
        })
      );
      showToast(t.blessToast);
    },
    [showToast, t.blessToast]
  );

  return (
    <div className="min-h-[100dvh] w-full bg-[#040B1A] text-[#FBF7EE]">
      {/* Dedicated Mobile-Phone-Screen Stage (max-w-[440px] centered on desktop) */}
      <div className="sapphire-surface relative mx-auto min-h-[100dvh] w-full max-w-[440px] overflow-x-clip shadow-[0_0_95px_rgba(0,0,0,0.85)] md:border-x md:border-[#D4AF5A]/25">
        <ParticleCanvas />

        {showIntro && (
          <IntroGate guestName={guestName} t={t} onUnveil={handleUnveil} />
        )}

        <FloatingControls
          visible={!showIntro}
          isPlaying={isPlaying}
          onToggleMusic={toggleMusic}
          lang={lang}
          onChangeLang={setLang}
          t={t}
        />

        <main>
          <HeroSection t={t} unveiled={unveiled} />
          <PushpanjaliBar count={blessCount} onShower={handlePushpanjali} t={t} />
          <SaveTheDateSection lang={lang} t={t} onToast={showToast} />
          <EventsSection lang={lang} t={t} />
          <PatrikaSection t={t} />
          <StorySection t={t} />
          <ReceptionSection lang={lang} t={t} />
          <VenueSection t={t} onToast={showToast} />
          <ClosingSection
            t={t}
            onToast={showToast}
            onReplayIntro={handleReplayIntro}
          />
        </main>

        {/* Floating Quick Pushpanjali Button (bottom-right inside Mobile Stage) */}
        {!showIntro && (
          <div className="pointer-events-none fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-40 flex w-full max-w-[440px] -translate-x-1/2 justify-end px-4">
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => handlePushpanjali()}
              aria-label={t.blessShort}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A] bg-[#07142B]/90 px-3.5 py-2 text-[11px] font-medium text-[#F7E7B7] shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-md transition hover:bg-[#0F244D]"
            >
              <Flower2 className="h-3.5 w-3.5 text-[#D4AF5A]" />
              <span>{t.blessShort}</span>
            </motion.button>
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-16 left-1/2 z-[90] w-[90%] max-w-[380px] -translate-x-1/2 rounded-2xl border border-[#D4AF5A]/60 bg-[#07142B]/95 px-4 py-2.5 text-center text-xs font-medium leading-snug text-[#F7E7B7] shadow-2xl backdrop-blur-md"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
