import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WEDDING_CONFIG } from './data/weddingConfig';
import { I18N, LANGS } from './data/translations';
import { applyThemeArtwork, applyThemeToDocument, pickNextWeddingTheme } from './data/themes';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useSoundEffects } from './hooks/useSoundEffects';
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
import { CinemaBackdrop, Cinematic3DFrame } from './components/Cinematic3DFrame';
import { ArundhatiSky } from './components/SouthIndianDecor';
import { FilmLook, RsvpBlessingScene } from './components/CinematicScenes';
import { DiyaScrollRail, SumuhurthamMoment } from './components/TraditionalEffects';
import { fetchSheetState, sendBlessingToSheet } from './utils/sheetsBackend';
import { extrasConfigured, logInviteOpen } from './utils/extrasBackend';
import { inviteIdFor } from './utils/inviteId';
import { LANTERNS } from './utils/perf';

// Heavy, non-critical pieces are split into their own chunks:
// - Three.js lanterns (~500 KB) load right after the first paint
// - Admin Portal loads only when a family admin opens it
const ThreeLanternsCanvas = lazy(() => import('./components/ThreeLanternsCanvas'));
const AdminPortal = lazy(() => import('./components/AdminPortal'));
const GiftSection = lazy(() => import('./components/GiftSection'));

const INITIAL_THEME = pickNextWeddingTheme();
applyThemeToDocument(INITIAL_THEME);
applyThemeArtwork(INITIAL_THEME);

export default function App() {
  const [theme] = useState(INITIAL_THEME);
  const [adminOpen, setAdminOpen] = useState(() => {
    const p = new URLSearchParams(window.location.search).get('admin');
    return p === '1' || p === 'true';
  });

  // Once opened, keep the Admin Portal mounted so its unlocked state survives close/reopen
  const [adminLoaded, setAdminLoaded] = useState(adminOpen);
  useEffect(() => {
    if (adminOpen) setAdminLoaded(true);
  }, [adminOpen]);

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
  // The door screen and first section render first; the rest of the page is built a moment later,
  // while the guest is still on the door screen, so the invitation appears much sooner on phones.
  const [restMounted, setRestMounted] = useState(!showIntro);
  useEffect(() => {
    if (restMounted) return undefined;
    let idle = 0;
    const go = () => setRestMounted(true);
    // Wait until the door artwork has loaded, so the rest of the page doesn't compete with it on slow data
    const start = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 0);
    };
    if (window.__gateReady) start();
    else window.addEventListener('wedding-gate-ready', start, { once: true });
    const timer = setTimeout(start, 6000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wedding-gate-ready', start);
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, [restMounted]);
  // 3D lanterns (~500 KB + a WebGL loop) start a few seconds after the doors open, when the phone is idle.
  // Weak / data-saver phones skip them.
  const [lanternsOn, setLanternsOn] = useState(false);
  useEffect(() => {
    if (!LANTERNS || showIntro || lanternsOn) return undefined;
    let idle = 0;
    const timer = setTimeout(() => {
      const go = () => setLanternsOn(true);
      idle = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 0);
    }, 3500);
    return () => {
      clearTimeout(timer);
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, [showIntro, lanternsOn]);
  const [wishes, setWishes] = useState([]);
  const [loadingWishes, setLoadingWishes] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const { isPlaying, startMusic, toggleMusic, pauseMusic } = useAudioPlayer(
    WEDDING_CONFIG.song,
    WEDDING_CONFIG.musicVolume
  );
  const { playTempleBell, playSparkleChime, playPageFlip, playSoftTap } =
    useSoundEffects(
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

  // Opened-invitation tracking: one "open" per invite per device per day (Family Admin devices are skipped)
  const inviteId = useMemo(() => {
    if (!guestName) return '';
    const fromLink = new URLSearchParams(window.location.search).get('i');
    return (fromLink && /^[a-z0-9]{4,12}$/i.test(fromLink) ? fromLink : inviteIdFor(guestName, inviteSide)).toLowerCase();
  }, [guestName, inviteSide]);

  const trackInvite = useCallback(
    (stage) => {
      if (!inviteId || !extrasConfigured()) return;
      if (new URLSearchParams(window.location.search).get('admin')) return;
      const day = new Date().toISOString().slice(0, 10);
      const key = stage === 'unveil' ? `wed_unveil_${inviteId}` : `wed_open_${inviteId}_${day}`;
      try {
        if (localStorage.getItem('wed_admin_device') === '1' || localStorage.getItem(key)) return;
        localStorage.setItem(key, '1');
      } catch {}
      logInviteOpen({ id: inviteId, name: guestName, side: inviteSide, lang, stage }).catch(() => {});
    },
    [inviteId, guestName, inviteSide, lang]
  );

  useEffect(() => {
    trackInvite('open');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    trackInvite('unveil');
    playTempleBell();
    // Optional real nadaswaram / mangala vadyam recording (set openingSound in weddingConfig)
    if (WEDDING_CONFIG.openingSound) {
      try {
        const a = new Audio(WEDDING_CONFIG.openingSound);
        a.volume = 0.85;
        a.play().catch(() => {});
      } catch {}
    }
    startMusic();
    setUnveiled(true);
    // Lamp lighting (0.7s) + door swing + gate fade
    setTimeout(() => {
      setShowIntro(false);
    }, 2650);
  }, [playTempleBell, startMusic, trackInvite]);

  // Tapping a section heading rings the temple bell
  useEffect(() => {
    const ring = () => playTempleBell();
    window.addEventListener('wedding-bell', ring);
    return () => window.removeEventListener('wedding-bell', ring);
  }, [playTempleBell]);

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
            count: 30,
            grains: 'akshintalu',
            grainCount: 160,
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
        {(restMounted || !showIntro) && <CinemaBackdrop />}
        {/* Night sky of the 3 AM Muhurtham with Saptarishi & Vasishta–Arundhati */}
        <ArundhatiSky />
        {lanternsOn && (
          <Suspense fallback={null}>
            <ThreeLanternsCanvas />
          </Suspense>
        )}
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
          {(restMounted || !showIntro) && (
          <>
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
            <StorySection t={t} lang={lang} />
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

          {/* Chadivimpulu: Groom-side & Bride-side UPI gifts (shown once enabled in Family Admin) */}
          <Suspense fallback={null}>
            <GiftSection guestName={guestName} side={inviteSide} inviteId={inviteId} t={t} />
          </Suspense>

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
          </>
          )}
        </main>

        {adminLoaded && (
          <Suspense fallback={null}>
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
          </Suspense>
        )}

        {/* Diyas down the edge light up one by one as the guest scrolls */}
        <DiyaScrollRail visible={!showIntro} />

        {/* At the exact Muhurtham (26 Feb 2027, 3 AM IST): Jeelakarra-Bellam screen + Talambralu */}
        <SumuhurthamMoment enabled={!showIntro} onBell={playTempleBell} />

        {/* Cinematic RSVP thank-you with temple elephants (once that artwork exists) */}
        <RsvpBlessingScene />

        {/* Film look: soft vignette + fine grain over every scene */}
        <FilmLook />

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
