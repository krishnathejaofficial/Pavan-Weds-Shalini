import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { PHONE } from '../utils/perf';

/**
 * Scroll-driven Cinema Backdrop:
 * Subtle depth-of-field temple parallax + gentle light sweep so the background
 * adds atmospheric motion without competing with foreground typography.
 */
export function CinemaBackdrop() {
  return PHONE ? <StillBackdrop /> : <MovingBackdrop />;
}

/** Phones: the same temple, mandala and glow layers, drawn once, so scrolling stays smooth. */
function StillBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-0 h-[100dvh] w-full max-w-[440px] -translate-x-1/2 overflow-hidden"
    >
      <img
        src={WEDDING_CONFIG.images.tirumalaTemple}
        alt=""
        decoding="async"
        className="absolute inset-0 h-[115%] w-full scale-[1.06] object-cover object-top opacity-[0.12] saturate-50"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-theme-outer/94 via-theme-deep/88 to-theme-outer/96" />
      <div className="absolute inset-x-0 bottom-[-130px] flex justify-center opacity-10">
        <img
          src={WEDDING_CONFIG.images.sacredMandala}
          alt=""
          decoding="async"
          style={{
            transform: 'perspective(900px) rotateX(64deg)',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 68%)',
            maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 68%)',
          }}
          className="h-[360px] w-[360px] rounded-full object-cover"
        />
      </div>
      <div className="absolute left-1/2 top-[30%] h-44 w-[110%] -translate-x-1/2 rounded-full bg-theme-glow/15 blur-3xl" />
    </div>
  );
}

function MovingBackdrop() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, restDelta: 0.001 });

  const templeScale = useTransform(smooth, [0, 0.5, 1], [1.03, 1.15, 1.07]);
  const templeY = useTransform(smooth, [0, 1], ['0%', '-10%']);
  const templeOpacity = useTransform(smooth, [0, 0.3, 0.7, 1], [0.1, 0.15, 0.12, 0.14]);
  const yantraRotate = useTransform(smooth, [0, 1], [0, 180]);
  const lightSweepY = useTransform(smooth, [0, 1], ['-15%', '80%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-0 h-[100dvh] w-full max-w-[440px] -translate-x-1/2 overflow-hidden"
      style={{ perspective: '1000px' }}
    >
      {/* Layer 1: Softly blurred, low-opacity Temple Dolly Zoom */}
      <motion.div
        style={{ scale: templeScale, y: templeY, opacity: templeOpacity }}
        className="absolute inset-0"
      >
        <img loading="lazy" decoding="async"
          src={WEDDING_CONFIG.images.tirumalaTemple}
          alt=""
          className="h-[115%] w-full object-cover object-top saturate-50 blur-[1.5px]"
        />
      </motion.div>

      {/* Layer 2: Deep Theme Scrim ensuring crisp foreground legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-theme-outer/94 via-theme-deep/88 to-theme-outer/96" />

      {/* Layer 3: Subtle 3D Tilted Sacred Mandala Floor */}
      <div
        className="absolute inset-x-0 bottom-[-130px] flex justify-center opacity-10"
        style={{ perspective: '900px' }}
      >
        <motion.div
          style={{
            rotateX: 64,
            rotateZ: yantraRotate,
            transformStyle: 'preserve-3d',
          }}
          className="h-[360px] w-[360px]"
        >
          <img loading="lazy" decoding="async"
            src={WEDDING_CONFIG.images.sacredMandala}
            alt=""
            style={{
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 68%)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 68%)',
            }}
            className="h-full w-full rounded-full object-cover mix-blend-lighten"
          />
        </motion.div>
      </div>

      {/* Layer 4: Subtle Ambient Theme Cinema Glow */}
      <motion.div
        style={{ top: lightSweepY }}
        className="absolute left-1/2 h-44 w-[110%] -translate-x-1/2 rounded-full bg-theme-glow/20 blur-3xl"
      />
    </div>
  );
}

/**
 * Wraps sections with scroll-linked 3D depth entry & exit (video reel motion).
 */
export function Cinematic3DFrame({ children, className = '' }) {
  return PHONE ? <RevealFrame className={className}>{children}</RevealFrame> : <ScrollFrame className={className}>{children}</ScrollFrame>;
}

/** Phones: each section rises in once as it comes into view (no work while scrolling after that). */
function RevealFrame({ children, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.4, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ScrollFrame({ children, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });

  const scale = useTransform(smooth, [0, 0.42, 0.58, 1], [0.94, 1, 1, 0.96]);
  const rotateX = useTransform(smooth, [0, 0.42, 0.58, 1], [8, 0, 0, -5]);
  const opacity = useTransform(smooth, [0, 0.18, 0.85, 1], [0.55, 1, 1, 0.72]);

  return (
    <div ref={ref} style={{ perspective: '1100px' }} className={className}>
      <motion.div
        style={{ scale, rotateX, opacity, transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
