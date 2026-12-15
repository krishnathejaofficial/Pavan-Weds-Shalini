import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING_CONFIG } from './data/weddingConfig';
import { I18N, LANGS } from './data/translations';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import ParticleCanvas from './components/ParticleCanvas';
import FloatingControls from './components/FloatingControls';
import IntroGate from './components/IntroGate';
import HeroSection from './components/HeroSection';
import SaveTheDateSection from './components/SaveTheDateSection';
import EventsSection from './components/EventsSection';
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
    toastTimer.current = setTimeout(() => setToastMsg(''), 2400);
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

  return (
    <div className="velvet-surface relative min-h-[100dvh] w-full overflow-x-clip text-[#FBF5EC]">
      {/* Ambient Gold Stardust + Celebratory Petals Canvas */}
      <ParticleCanvas />

      {/* Royal Velvet Gate Intro */}
      {showIntro && (
        <IntroGate guestName={guestName} t={t} onUnveil={handleUnveil} />
      )}

      {/* Top Audio & Language Controls */}
      <FloatingControls
        visible={!showIntro}
        isPlaying={isPlaying}
        onToggleMusic={toggleMusic}
        lang={lang}
        onChangeLang={setLang}
        t={t}
      />

      {/* Main Wedding Invitation Journey */}
      <main>
        <HeroSection t={t} unveiled={unveiled} />
        <SaveTheDateSection lang={lang} t={t} onToast={showToast} />
        <EventsSection lang={lang} t={t} />
        <StorySection t={t} />
        <ReceptionSection lang={lang} t={t} />
        <VenueSection t={t} onToast={showToast} />
        <ClosingSection
          t={t}
          onToast={showToast}
          onReplayIntro={handleReplayIntro}
        />
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-[#D4AF5A]/60 bg-[#25050E]/95 px-5 py-2.5 text-xs font-medium tracking-wide text-[#F7E7B7] shadow-2xl backdrop-blur-md"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
