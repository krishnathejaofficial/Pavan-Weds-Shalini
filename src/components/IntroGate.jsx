import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SacredMandala3D, TempleToranStrip } from './HinduSymbols';
import { KolamRangoli } from './SouthIndianDecor';
import { OptionalArt, RealLamp } from './CinematicScenes';

function GoldenDoorCarving({ side }) {
  const isLeft = side === 'left';
  return (
    <div
      className={`relative h-full w-full overflow-hidden border-[#D4AF5A]/80 bg-theme-deep ${
        isLeft
          ? 'border-r border-[#D4AF5A]/60 shadow-[inset_-14px_0_32px_rgba(0,0,0,0.7)]'
          : 'border-l border-[#D4AF5A]/60 shadow-[inset_14px_0_32px_rgba(0,0,0,0.7)]'
      }`}
    >
      <img
        src={WEDDING_CONFIG.images.templeDoors}
        alt=""
        className={`pointer-events-none absolute top-0 h-full w-[200%] max-w-none object-cover opacity-85 ${
          isLeft ? 'left-0' : '-left-full'
        }`}
      />
      <div className="absolute inset-0 bg-theme-outer/55 mix-blend-color" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(var(--t-outer)/0.78)_0%,rgb(var(--t-deep)/0.48)_55%,rgb(var(--t-outer)/0.72)_100%)]" />
      <div className="pointer-events-none absolute inset-0 border-y border-[#D4AF5A]/30" />
    </div>
  );
}

export default function IntroGate({ guestName, side = 'both', t, onUnveil }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(false);
  const [lit, setLit] = useState(false);

  const sideTitleTe =
    side === 'bride'
      ? t.sealTitleBrideTe || 'బండారు వారి పెళ్ళి పిలుపు'
      : side === 'groom'
        ? t.sealTitleGroomTe || 'గద్దం వారి పెళ్ళి పిలుపు'
        : t.sealTitleTe || 'గద్దం & బండారు వారి పెళ్ళి పిలుపు';

  const sideTitleSub =
    side === 'bride'
      ? t.sealTitleBrideSub || 'Bandaru Family Wedding Invitation'
      : side === 'groom'
        ? t.sealTitleGroomSub || 'Gaddam Family Wedding Invitation'
        : t.sealTitleSub || 'Gaddam & Bandaru Wedding Invitation';

  useEffect(() => {
    let mounted = true;
    // Only what this door screen shows. Everything else loads later, as the guest scrolls to it,
    // so phones on mobile data can open the invitation in a couple of seconds.
    const assetUrls = [
      WEDDING_CONFIG.images.real.lampLit,
      WEDDING_CONFIG.images.real.lampUnlit,
      WEDDING_CONFIG.images.royalCrest,
      WEDDING_CONFIG.images.templeDoors,
      WEDDING_CONFIG.images.sacredMandala,
    ];
    const uniqueUrls = [...new Set(assetUrls)];
    let loaded = 0;
    const total = uniqueUrls.length + 1;

    const bump = () => {
      if (!mounted) return;
      loaded += 1;
      setProgress(Math.min(100, Math.round((loaded / total) * 100)));
    };

    const imagePromises = uniqueUrls.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            bump();
            resolve();
          };
          img.onerror = () => {
            bump();
            resolve();
          };
          img.src = src;
        })
    );

    const fontPromise = (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
    const timeout = new Promise((resolve) => setTimeout(resolve, 3500));

    Promise.race([Promise.all([...imagePromises, fontPromise]), timeout]).then(() => {
      if (!mounted) return;
      setProgress(100);
      // Warm up the couple photo that appears right after the doors open
      try {
        new Image().src = WEDDING_CONFIG.heroPhoto;
      } catch {}
      setTimeout(() => {
        if (mounted) setReady(true);
        // The door artwork is in: the rest of the page may now load behind the doors
        window.__gateReady = true;
        window.dispatchEvent(new Event('wedding-gate-ready'));
      }, 250);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleOpen = () => {
    if (!ready || opening || lit) return;
    // 1) Light the kuthuvilakku lamps  2) bell (+ optional real recording) + music start in this tap
    // 3) the temple doors swing open a moment later (App waits for the full sequence)
    setLit(true);
    onUnveil();
    setTimeout(() => {
      setOpening(true);
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: {
            x: Math.min(window.innerWidth, 440) * 0.5,
            y: window.innerHeight * 0.5,
            count: 85,
          },
        })
      );
    }, 700);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="intro-gate"
        data-intro-gate=""
        initial={{ opacity: 1 }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.9, delay: opening ? 1.05 : 0, ease: 'easeInOut' }}
        className={`fixed left-1/2 top-0 z-50 flex h-[100dvh] w-full max-w-[440px] -translate-x-1/2 items-center justify-center overflow-hidden bg-theme-deep ${
          opening ? 'pointer-events-none' : ''
        }`}
        style={{ perspective: '1400px' }}
      >
        {/* Slow camera push-in towards the carved temple doors */}
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: 1.07 }}
          transition={{ duration: 18, ease: 'linear' }}
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
        {/* Twin 3D Carved Temple Doors */}
        <motion.div
          animate={opening ? { rotateY: -112, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.65, 0, 0.25, 1] }}
          style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
          className="absolute inset-y-0 left-0 w-1/2"
        >
          <GoldenDoorCarving side="left" />
        </motion.div>

        <motion.div
          animate={opening ? { rotateY: 112, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.65, 0, 0.25, 1] }}
          style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
          className="absolute inset-y-0 right-0 w-1/2"
        >
          <GoldenDoorCarving side="right" />
        </motion.div>
        </motion.div>

        {/* Lamp-light leaking through the seam between the doors */}
        <motion.div
          aria-hidden="true"
          animate={opening ? { opacity: 0, scaleX: 8 } : { opacity: [0.55, 0.85, 0.6] }}
          transition={opening ? { duration: 0.9 } : { duration: 3.2, repeat: Infinity, repeatType: 'mirror' }}
          className="pointer-events-none absolute inset-y-0 left-1/2 z-[4] w-[3px] -translate-x-1/2"
          style={{
            background:
              'linear-gradient(180deg, transparent 4%, rgba(255,196,110,0.9) 30%, rgba(255,226,160,1) 52%, rgba(255,190,100,0.85) 75%, transparent 97%)',
            boxShadow: '0 0 18px 6px rgba(255,170,70,0.35), 0 0 60px 18px rgba(255,150,50,0.18)',
          }}
        />

        {/* Real jasmine-marigold garland with brass bells (+ mango-leaf thoranam once generated) */}
        <TempleToranStrip />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[12]">
          <OptionalArt src={WEDDING_CONFIG.images.generated.thoranam} className="block w-full drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)]" />
        </div>

        {/* Muggulu (kolam) drawn on the threshold in front of the doors */}
        <motion.div
          animate={opening ? { opacity: 0 } : { opacity: 0.9 }}
          transition={{ duration: 0.8 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex h-[24%] items-end justify-center overflow-hidden"
          style={{ perspective: '520px' }}
        >
          <div className="w-[96%] shrink-0" style={{ transform: 'rotateX(60deg) translateY(34%)', transformOrigin: '50% 100%' }}>
            <KolamRangoli className="h-auto w-full" />
          </div>
        </motion.div>

        {/* Plantain trees at the mandapam entrance (appear once banana-tree art is generated) */}
        {['left', 'right'].map((pos) => (
          <motion.div
            key={pos}
            animate={opening ? { x: pos === 'left' ? -90 : 90, opacity: 0 } : { x: 0, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.25, 1] }}
            className={`pointer-events-none absolute bottom-[1%] z-[6] h-[44%] ${pos === 'left' ? '-left-[17%]' : '-right-[17%] -scale-x-100'}`}
          >
            <OptionalArt src={WEDDING_CONFIG.images.generated.bananaTree} className="h-full w-auto max-w-none" />
          </motion.div>
        ))}

        {/* Twin real brass Kuthuvilakku lamps: dim in the dark temple, lit by the guest's tap */}
        {['left', 'right'].map((pos) => (
          <motion.div
            key={`lamp-${pos}`}
            animate={opening ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: opening ? 0.55 : 0 }}
            className={`pointer-events-none absolute bottom-[2.5%] z-[8] h-[clamp(108px,17dvh,168px)] ${pos === 'left' ? 'left-[10%]' : 'right-[10%]'}`}
          >
            <RealLamp lit={lit} smoke mirror={pos === 'right'} className="h-full" />
          </motion.div>
        ))}

        {/* Warm golden light beam bursting between doors as they part */}
        <motion.div
          initial={{ opacity: 0.25, scale: 0.7 }}
          animate={opening ? { opacity: 1, scale: 2.3 } : { opacity: 0.3, scale: 1 }}
          transition={{ duration: 1.15 }}
          style={{
            background:
              'radial-gradient(circle, rgba(247,231,183,0.48) 0%, rgba(212,175,90,0.16) 46%, transparent 74%)',
          }}
          className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl"
        />

        {/* Center Ganesha Seal */}
        <motion.div
          animate={opening ? { scale: 1.15, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex w-full flex-col items-center px-5 pt-14 text-center"
        >
          <div className="mb-3 space-y-0.5">
            <p className="gold-foil font-serif text-xl font-semibold tracking-wide sm:text-2xl">
              {sideTitleTe}
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBD399]/90">
              {sideTitleSub}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            disabled={!ready}
            aria-label={t.tap}
            className="group relative mx-auto flex h-52 w-52 shrink-0 items-center justify-center rounded-full focus:outline-none"
            style={{ perspective: '1000px' }}
          >
            {/* Rotating Royal Sapphire Gold Mandala Aura */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <motion.img
                src={WEDDING_CONFIG.images.sacredMandala}
                alt=""
                animate={{ rotateZ: 360 }}
                transition={{ duration: 52, repeat: Infinity, ease: 'linear' }}
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 71%)',
                  maskImage:
                    'radial-gradient(circle, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 71%)',
                }}
                className="h-64 w-64 max-w-none rounded-full object-cover opacity-80 mix-blend-lighten"
              />
            </div>

            <SacredMandala3D size={236} className="absolute" />

            {!ready && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="rgba(212,175,90,0.18)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  stroke="#F7E7B7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={295.3}
                  strokeDashoffset={295.3 * (1 - progress / 100)}
                  className="transition-all duration-200"
                />
              </svg>
            )}

            {/* Royal Blue & Gold Ganesha Medallion */}
            <motion.div
              whileHover={{ scale: 1.05, rotateY: 8 }}
              whileTap={{ scale: 0.94 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative z-10 aspect-square h-36 w-36 shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF5A] shadow-[0_0_45px_rgba(212,175,90,0.45)]"
            >
              <img
                src={WEDDING_CONFIG.images.royalCrest}
                alt="Royal Ganesha Crest"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[#F7E7B7]/45" />
            </motion.div>
          </button>

          <div className="mt-4">
            <p className="gold-foil font-serif text-3xl font-semibold tracking-wider">
              {side === 'bride' ? (
                <>
                  Shalini <span className="italic font-normal">&amp;</span> Pavan
                </>
              ) : (
                <>
                  Pavan <span className="italic font-normal">&amp;</span> Shalini
                </>
              )}
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#EBD399]/80">
              26 · 02 · 2027
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 backdrop-blur-md ${
              guestName
                ? 'rounded-2xl border-2 border-[#D4AF5A]/85 bg-theme-surface/95 px-6 py-2.5 shadow-[0_0_28px_rgba(212,175,90,0.32)] ring-1 ring-inset ring-[#FFF3C4]/25'
                : 'rounded-full border border-[#D4AF5A]/50 bg-theme-surface/90 px-5 py-1.5'
            }`}
          >
            {guestName ? (
              <>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#D4AF5A]">
                  {t.for}
                </p>
                <p className="gold-foil mt-0.5 font-serif text-xl font-bold tracking-wide sm:text-2xl">
                  {guestName}
                </p>
              </>
            ) : (
              <p className="font-serif text-sm italic tracking-wide text-[#F7E7B7]">
                {t.universalInvite}
              </p>
            )}
          </motion.div>

          <div className="mt-5 min-h-[44px]">
            {!ready ? (
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs tracking-wide text-[#FBF7EE]/75">{t.loading}</p>
                <span className="font-serif text-sm font-semibold text-[#D4AF5A]">{progress}%</span>
              </div>
            ) : (
              <motion.button
                type="button"
                onClick={handleOpen}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.96 }}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F7E7B7] shadow-[0_8px_28px_rgba(0,0,0,0.6)]"
              >
                <Flame className="h-3.5 w-3.5 text-[#FFCB57]" />
                <span>{t.lightDeepam || t.tap}</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
