import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING_CONFIG } from './data/weddingConfig';
import { I18N, LANGS } from './data/translations';
import { applyThemeToDocument, pickNextWeddingTheme } from './data/themes';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useSoundEffects } from './hooks/useSoundEffects';
import ThreeLanternsCanvas from './components/ThreeLanternsCanvas';
import ParticleCanvas from './components/ParticleCanvas';
import FloatingControls from './components/FloatingControls';
import IntroGate from './components/IntroGate';
import HeroSection from './components/HeroSection';
import PatrikaSection from './components/PatrikaSection';
import PushpanjaliBar from './components/PushpanjaliBar';
import PushpanjaliOverlay from './components/PushpanjaliOverlay';
import SaveTheDateSection from './components/SaveTheDateSection';
import EventsSection from './components/EventsSection';
import EngagementVideoSection from './components/EngagementVideoSection';
import StorySection from './components/StorySection';
import ReceptionSection from './components/ReceptionSection';
import InviteCardGenerator from './components/InviteCardGenerator';
import VenueSection from './components/VenueSection';
import ClosingSection from './components/ClosingSection';
import { CinemaBackdrop, Cinematic3DFrame } from './components/Cinematic3DFrame';

const INITIAL_THEME = pickNextWeddingTheme();
applyThemeToDocument(INITIAL_THEME);

export default function App() {
  const [theme] = useState(INITIAL_THEME);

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
  const [pushpanjaliOpen, setPushpanjaliOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const { isPlaying, startMusic, toggleMusic, pauseMusic } = useAudioPlayer(
    WEDDING_CONFIG.song,
    WEDDING_CONFIG.musicVolume
  );
  const { playTempleBell, playSparkleChime, playPageFlip, playSoftTap } = useSoundEffects(
    isPlaying || showIntro
  );

  const guestName = useMemo(() => {
    const param = new URLSearchParams(window.location.search).get('to');
    return param ? param.trim().slice(0, 40) : '';
  }, []);

  const t = I18N[lang] || I18N.en;

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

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
    playTempleBell();
    startMusic();
    setUnveiled(true);
    setTimeout(() => {
      setShowIntro(false);
    }, 1850);
  }, [playTempleBell, startMusic]);

  const handleReplayIntro = useCallback(() => {
    playSoftTap();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setUnveiled(false);
    setShowIntro(true);
  }, [playSoftTap]);

  const handlePushpanjali = useCallback(
    (coords = {}) => {
      playSparkleChime();
      setBlessCount((c) => {
        const next = c + 1;
        try {
          localStorage.setItem('wed_bless_count', String(next));
        } catch {}
        return next;
      });
      setPushpanjaliOpen(true);
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: {
            shower: true,
            count: 68,
            x: coords.x,
            y: coords.y,
          },
        })
      );
    },
    [playSparkleChime]
  );

  return (
    <div className="min-h-[100dvh] w-full bg-theme-outer text-[#FBF7EE]">
      {/* Dedicated Mobile-Phone-Screen Stage */}
      <div className="royal-surface relative mx-auto min-h-[100dvh] w-full max-w-[440px] overflow-x-clip shadow-[0_0_95px_rgba(0,0,0,0.85)] md:border-x md:border-[#D4AF5A]/25">
        <CinemaBackdrop />
        {/* Subtle 3D WebGL Floating Temple Lanterns & Embers strictly behind main */}
        <ThreeLanternsCanvas />
        <ParticleCanvas />

        {showIntro && (
          <IntroGate guestName={guestName} t={t} onUnveil={handleUnveil} />
        )}

        <FloatingControls
          visible={!showIntro}
          isPlaying={isPlaying}
          onToggleMusic={() => {
            playSoftTap();
            toggleMusic();
          }}
          lang={lang}
          onChangeLang={(code) => {
            playSoftTap();
            setLang(code);
          }}
        />

        <main className="relative z-20 isolate">
          {/* First Screen: Couple Photo, Names & Marriage Countdown */}
          <HeroSection t={t} unveiled={unveiled} />

          {/* Second Screen (right below Hero): Traditional Telugu Lagna Patrika Flip-Book & Sacred Rituals */}
          <Cinematic3DFrame>
            <PatrikaSection
              t={t}
              onFlipSound={playPageFlip}
              onTapSound={playSoftTap}
            />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <PushpanjaliBar count={blessCount} onShower={handlePushpanjali} t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <SaveTheDateSection
              lang={lang}
              t={t}
              onToast={showToast}
              onRevealSound={playSparkleChime}
            />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <EventsSection lang={lang} t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <EngagementVideoSection t={t} onPlayVideo={pauseMusic} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <StorySection t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <ReceptionSection lang={lang} t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <InviteCardGenerator
              t={t}
              guestName={guestName}
              theme={theme}
              onToast={showToast}
              onSuccessSound={playSparkleChime}
            />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <VenueSection t={t} onToast={showToast} />
          </Cinematic3DFrame>

          <ClosingSection
            t={t}
            onToast={showToast}
            onReplayIntro={handleReplayIntro}
          />
        </main>

        <PushpanjaliOverlay
          open={pushpanjaliOpen}
          count={blessCount}
          onClose={() => setPushpanjaliOpen(false)}
          onShowerMore={handlePushpanjali}
          t={t}
        />

        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-8 left-1/2 z-[90] w-[90%] max-w-[380px] -translate-x-1/2 rounded-2xl border border-[#D4AF5A]/60 bg-theme-surface/95 px-4 py-2.5 text-center text-xs font-medium leading-snug text-[#F7E7B7] shadow-2xl backdrop-blur-md"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
