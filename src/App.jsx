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
import EventsSection from './components/EventsSection';
import CelestialWeatherSection from './components/CelestialWeatherSection';
import EngagementVideoSection from './components/EngagementVideoSection';
import StorySection from './components/StorySection';
import VenueSection from './components/VenueSection';
import GuestbookRsvpSection from './components/GuestbookRsvpSection';
import InviteCardGenerator from './components/InviteCardGenerator';
import ClosingSection from './components/ClosingSection';
import AdminPortal from './components/AdminPortal';
import { CinemaBackdrop, Cinematic3DFrame } from './components/Cinematic3DFrame';
import { fetchSheetState, sendBlessingToSheet } from './utils/sheetsBackend';

const INITIAL_THEME = pickNextWeddingTheme();
applyThemeToDocument(INITIAL_THEME);

export default function App() {
  const [theme] = useState(INITIAL_THEME);
  const [adminOpen, setAdminOpen] = useState(() => {
    const p = new URLSearchParams(window.location.search).get('admin');
    return p === '1' || p === 'true';
  });

  const [lang, setLang] = useState(() => {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang && I18N[urlLang]) return urlLang;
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

  const [showIntro, setShowIntro] = useState(() => {
    const p = new URLSearchParams(window.location.search).get('admin');
    return !(p === '1' || p === 'true');
  });
  const [unveiled, setUnveiled] = useState(() => {
    const p = new URLSearchParams(window.location.search).get('admin');
    return p === '1' || p === 'true';
  });
  const [pushpanjaliOpen, setPushpanjaliOpen] = useState(false);
  const [wishes, setWishes] = useState([]);
  const [loadingWishes, setLoadingWishes] = useState(false);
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

  const inviteSide = useMemo(() => {
    const s = new URLSearchParams(window.location.search).get('side');
    return s === 'bride' || s === 'groom' ? s : 'both';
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

  const syncSheetData = useCallback(async (signal) => {
    setLoadingWishes(true);
    try {
      const data = await fetchSheetState(signal);
      if (signal?.aborted || !data?.ok) return;
      if (Number.isFinite(Number(data.blessCount))) {
        const serverCount = Math.max(108, Number(data.blessCount));
        setBlessCount(serverCount);
        try {
          localStorage.setItem('wed_bless_count', String(serverCount));
        } catch {}
      }
      if (Array.isArray(data.wishes)) {
        setWishes(data.wishes);
      }
    } catch {
      // Offline/fallback gracefully keeps local state
    } finally {
      if (!signal?.aborted) setLoadingWishes(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    syncSheetData(controller.signal);
    return () => controller.abort();
  }, [syncSheetData]);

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

      // Persist blessing count globally to Google Sheets backend
      sendBlessingToSheet()
        .then((res) => {
          if (res?.ok && Number.isFinite(Number(res.blessCount))) {
            setBlessCount((curr) => {
              const next = Math.max(curr, Number(res.blessCount));
              try {
                localStorage.setItem('wed_bless_count', String(next));
              } catch {}
              return next;
            });
          }
        })
        .catch(() => {});
    },
    [playSparkleChime]
  );

  return (
    <div className="min-h-[100dvh] w-full bg-theme-outer text-[#FBF7EE]">
      {/* Dedicated Mobile-Phone-Screen Stage */}
      <div className="royal-surface relative mx-auto min-h-[100dvh] w-full max-w-[440px] overflow-x-clip shadow-[0_0_95px_rgba(0,0,0,0.85)] md:border-x md:border-[#D4AF5A]/25">
        <CinemaBackdrop />
        <ThreeLanternsCanvas />
        <ParticleCanvas />

        {showIntro && (
          <IntroGate
            guestName={guestName}
            side={inviteSide}
            t={t}
            onUnveil={handleUnveil}
          />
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
          {/* First Screen: Couple Photo, Names, Countdown/Live Mode & Calendar */}
          <HeroSection
            t={t}
            side={inviteSide}
            unveiled={unveiled}
            onToast={showToast}
            onActionSound={playSoftTap}
            onRevealSound={playSparkleChime}
          />

          {/* Second Screen: Decorated Telugu Lagna Patrika & Royal Scroll */}
          <Cinematic3DFrame>
            <PatrikaSection
              lang={lang}
              side={inviteSide}
              t={t}
              onFlipSound={playPageFlip}
              onRevealSound={playSparkleChime}
              onTapSound={playSoftTap}
            />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <PushpanjaliBar count={blessCount} onShower={handlePushpanjali} t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <EventsSection lang={lang} t={t} onTapSound={playSoftTap} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <CelestialWeatherSection t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <EngagementVideoSection t={t} onPlayVideo={pauseMusic} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <StorySection t={t} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <VenueSection t={t} onToast={showToast} />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <GuestbookRsvpSection
              guestName={guestName}
              wishes={wishes}
              loadingWishes={loadingWishes}
              onRefreshWishes={() => {
                playSoftTap();
                syncSheetData();
              }}
              onWishAdded={(wish) => setWishes((prev) => [wish, ...prev])}
              onToast={showToast}
              onSuccessSound={playSparkleChime}
              onTapSound={playSoftTap}
            />
          </Cinematic3DFrame>

          <Cinematic3DFrame>
            <InviteCardGenerator
              t={t}
              guestName={guestName}
              side={inviteSide}
              theme={theme}
              onToast={showToast}
              onSuccessSound={playSparkleChime}
            />
          </Cinematic3DFrame>

          <ClosingSection
            t={t}
            side={inviteSide}
            onToast={showToast}
            onReplayIntro={handleReplayIntro}
            onOpenAdmin={() => {
              playSoftTap();
              setAdminOpen(true);
            }}
          />
        </main>

        <AdminPortal
          open={adminOpen}
          wishes={wishes}
          onDeleteWishLocal={(idx) =>
            setWishes((prev) => prev.filter((_, i) => i !== idx))
          }
          onRefreshWishes={() => {
            playSoftTap();
            syncSheetData();
          }}
          onToast={showToast}
          onClose={() => setAdminOpen(false)}
        />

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
