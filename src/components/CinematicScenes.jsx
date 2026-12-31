import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { AgarbattiSmoke } from './TraditionalEffects';
import { assetExists } from '../utils/assetExists';
import { PHONE } from '../utils/perf';

/**
 * Cinematic layer: realistic artwork, film look and scene sequences.
 * Every "generated" artwork slot renders only once its file exists in /public,
 * so new images can be dropped in later without touching code.
 */

const existsCache = new Map();

function probeImage(src) {
  if (!src) return Promise.resolve(false);
  const known = assetExists(src);
  if (known !== null) return Promise.resolve(known);
  if (existsCache.has(src)) return existsCache.get(src);
  const p = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0);
    img.onerror = () => resolve(false);
    img.src = src;
  });
  existsCache.set(src, p);
  return p;
}

export function useImageExists(src) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    probeImage(src).then((v) => alive && setOk(v));
    return () => {
      alive = false;
    };
  }, [src]);
  return ok;
}

/** First source that exists wins (generated art first, then real fallback). */
export function useFirstExisting(...srcs) {
  const [found, setFound] = useState('');
  const key = srcs.join('|');
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const s of srcs) {
        if (s && (await probeImage(s))) {
          if (alive) setFound(s);
          return;
        }
      }
      if (alive) setFound('');
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return found;
}

/** <img> that appears only when the file exists. */
export function OptionalArt({ src, alt = '', className = '', style, fadeIn = true }) {
  const ok = useImageExists(src);
  if (!ok) return null;
  return (
    <motion.img loading="lazy" decoding="async"
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : 'true'}
      initial={fadeIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      className={`pointer-events-none select-none ${className}`}
      style={style}
      draggable={false}
    />
  );
}

/* ---------------- Real brass Kuthuvilakku that lights up ---------------- */

export function RealLamp({ lit = false, mirror = false, smoke = false, className = '' }) {
  const gen = WEDDING_CONFIG.images.generated;
  const real = WEDDING_CONFIG.images.real;
  const unlitSrc = useFirstExisting(gen.lampUnlit, real.lampUnlit);
  const litSrc = useFirstExisting(gen.lampLit, real.lampLit);
  if (!unlitSrc || !litSrc) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative aspect-[239/480] ${className}`}
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Warm light pooling on the floor */}
      <div
        className="absolute -bottom-[6%] left-1/2 h-[16%] w-[190%] -translate-x-1/2 rounded-[50%] blur-md transition-opacity duration-[1400ms]"
        style={{
          opacity: lit ? 0.85 : 0,
          background: 'radial-gradient(ellipse, rgba(255,170,70,0.45) 0%, rgba(255,140,40,0) 70%)',
        }}
      />
      <img loading="lazy" decoding="async"
        src={unlitSrc}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain transition-[filter] duration-[1400ms]"
        style={{
          filter: lit
            ? 'brightness(1.08) saturate(1.05) drop-shadow(0 6px 14px rgba(0,0,0,0.65))'
            : 'brightness(0.5) saturate(0.75) drop-shadow(0 6px 14px rgba(0,0,0,0.65))',
        }}
      />
      <img loading="lazy" decoding="async"
        src={litSrc}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500"
        style={{ opacity: lit ? 1 : 0 }}
      />
      {/* Flame halo */}
      <span
        className="lamp-halo absolute aspect-square w-[150%] rounded-full transition-opacity duration-700"
        style={{
          left: '23%',
          top: '23%',
          transform: 'translate(-50%, -50%)',
          opacity: lit ? 1 : 0,
          background:
            'radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,170,60,0.22) 28%, rgba(255,140,40,0) 62%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* Agarbatti smoke curling up beside the lamp */}
      {smoke && <AgarbattiSmoke className="bottom-[78%] left-[23%] -translate-x-1/2" />}
    </div>
  );
}

/* ---------------- Film look: grain + vignette ---------------- */

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function FilmLook() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 z-[30] h-[100dvh] w-full max-w-[440px] -translate-x-1/2"
        style={{
          background:
            'radial-gradient(ellipse 120% 85% at 50% 45%, transparent 55%, rgba(8,1,2,0.42) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 z-[86] h-[100dvh] w-full max-w-[440px] -translate-x-1/2 overflow-hidden opacity-[0.07]"
      >
        <div className="film-grain absolute -inset-[60px]" style={{ backgroundImage: GRAIN }} />
      </div>
    </>
  );
}

/* ---------------- Closing scene: temple shrine + end credits ---------------- */

// Phones: the shrine settles in once when it comes into view, instead of tracking every scroll frame
function useShrineMotion(ref) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 60, damping: 22 });
  const scale = useTransform(smooth, [0, 1], [1.12, 1]);
  const y = useTransform(smooth, [0, 1], ['6%', '0%']);
  return { style: { scale, y } };
}
const useShrineReveal = () => ({
  initial: { scale: 1.12, y: '6%' },
  whileInView: { scale: 1, y: '0%' },
  viewport: { once: true, margin: '0px 0px -15% 0px' },
  transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] },
});
const useShrine = PHONE ? useShrineReveal : useShrineMotion;

export function ClosingShrine({ children }) {
  const gen = WEDDING_CONFIG.images.generated;
  const ref = useRef(null);
  const shrineMotion = useShrine(ref);
  const kumbham = useFirstExisting(gen.purnaKumbham);

  return (
    <div ref={ref} className="relative">
      <div
        className="relative mx-auto w-full overflow-hidden"
        style={{
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 22%, #000 72%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 22%, #000 72%, transparent 100%)',
        }}
      >
        <motion.img loading="lazy" decoding="async"
          src={WEDDING_CONFIG.images.templeShrine}
          alt=""
          aria-hidden="true"
          {...shrineMotion}
          className="block aspect-[4/3] w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 60%, transparent 35%, rgb(var(--t-outer) / 0.55) 90%)' }}
        />
        {/* Sacred kalash enshrined inside the mandapam */}
        <div className="absolute inset-x-0 top-[50%] flex -translate-y-1/2 justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-[44%]"
          >
            {kumbham ? (
              <img loading="lazy" decoding="async" src={kumbham} alt="Purna Kumbham" className="w-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)]" />
            ) : (
              /* Kalash & lamps on velvet, feathered so it sits inside the shrine's own velvet */
              <img loading="lazy" decoding="async"
                src={WEDDING_CONFIG.images.kalashBlessings}
                alt="Mangala Kalash with Kuthuvilakku lamps"
                className="aspect-square w-full object-cover"
                style={{
                  WebkitMaskImage: 'radial-gradient(circle, #000 42%, transparent 68%)',
                  maskImage: 'radial-gradient(circle, #000 42%, transparent 68%)',
                }}
              />
            )}
          </motion.div>
        </div>
      </div>
      {children}
    </div>
  );
}

export function EndCredits({ lines }) {
  return (
    <div className="mx-auto mt-10 max-w-xs space-y-5 text-center">
      {lines.map((l, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.9, delay: 0.05 }}
        >
          <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#D4AF5A]/80">{l.label}</p>
          <p className="mt-1 font-serif text-[15px] tracking-wide text-[#F7E7B7]">{l.value}</p>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------- RSVP blessing scene (temple elephants) ---------------- */

export function RsvpBlessingScene() {
  const src = WEDDING_CONFIG.images.generated.templeElephants;
  const available = useImageExists(src);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!available) return undefined;
    let timer;
    const onRsvp = () => {
      setOpen(true);
      clearTimeout(timer);
      timer = setTimeout(() => setOpen(false), 6000);
    };
    window.addEventListener('wedding-rsvp-done', onRsvp);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wedding-rsvp-done', onRsvp);
    };
  }, [available]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          onClick={() => setOpen(false)}
          className="fixed left-1/2 top-0 z-[88] flex h-[100dvh] w-full max-w-[440px] -translate-x-1/2 items-center justify-center bg-black/85 px-6"
        >
          <motion.figure
            initial={{ scale: 0.96 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: 'linear' }}
            className="w-full overflow-hidden rounded-2xl border border-[#D4AF5A]/50 shadow-2xl"
          >
            <motion.img loading="lazy" decoding="async"
              src={src}
              alt="Decorated temple elephants welcoming you"
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 6, ease: 'easeOut' }}
              className="aspect-[4/5] w-full object-cover"
            />
            <figcaption className="bg-theme-deep/95 px-4 py-3 text-center">
              <p className="font-serif text-lg text-[#F7E7B7]">Your blessings have reached us</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.24em] text-[#D4AF5A]">Gaddam &amp; Bandaru families</p>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
