import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { WEDDING_CONFIG } from '../data/weddingConfig';

/**
 * Scroll-driven 3D Cinema Backdrop:
 * Gives continuous video-like camera dolly, Tirumala temple twilight parallax,
 * and 3D tilted rotating sacred mandala floor as the user scrolls.
 */
export function CinemaBackdrop() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, restDelta: 0.001 });

  const templeScale = useTransform(smooth, [0, 0.5, 1], [1.02, 1.18, 1.08]);
  const templeY = useTransform(smooth, [0, 1], ['0%', '-12%']);
  const templeOpacity = useTransform(smooth, [0, 0.25, 0.7, 1], [0.22, 0.34, 0.28, 0.36]);
  const yantraRotate = useTransform(smooth, [0, 1], [0, 220]);
  const lightSweepY = useTransform(smooth, [0, 1], ['-20%', '85%']);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-0 h-[100dvh] w-full max-w-[440px] -translate-x-1/2 overflow-hidden"
      style={{ perspective: '1000px' }}
    >
      {/* Layer 1: Continuous Video-Style Dolly Zoom on Sacred Tirumala Temple */}
      <motion.div
        style={{ scale: templeScale, y: templeY, opacity: templeOpacity }}
        className="absolute inset-0"
      >
        <img
          src={WEDDING_CONFIG.images.tirumalaTemple}
          alt=""
          className="h-[115%] w-full object-cover object-top"
        />
      </motion.div>

      {/* Layer 2: Royal Sapphire Gradient Scrim for crystal readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#061124]/88 via-[#07142B]/80 to-[#050D1E]/92" />

      {/* Layer 3: True 3D Tilted Sacred Mandala Plane rotating smoothly with Scroll */}
      <div
        className="absolute inset-x-0 bottom-[-120px] flex justify-center opacity-25"
        style={{ perspective: '900px' }}
      >
        <motion.div
          style={{
            rotateX: 64,
            rotateZ: yantraRotate,
            transformStyle: 'preserve-3d',
          }}
          className="h-[380px] w-[380px]"
        >
          <img
            src={WEDDING_CONFIG.images.sacredMandala}
            alt=""
            style={{
              WebkitMaskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 70%)',
              maskImage:
                'radial-gradient(circle, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 70%)',
            }}
            className="h-full w-full rounded-full object-cover mix-blend-lighten"
          />
        </motion.div>
      </div>

      {/* Layer 4: Subtle Golden Cinema Light Leak gliding down as user scrolls */}
      <motion.div
        style={{ top: lightSweepY }}
        className="absolute left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-full bg-[#D4AF5A]/10 blur-3xl"
      />
    </div>
  );
}

/**
 * Wraps sections with scroll-linked 3D depth entry & exit (video reel motion).
 */
export function Cinematic3DFrame({ children, className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });

  const scale = useTransform(smooth, [0, 0.45, 0.55, 1], [0.92, 1, 1, 0.94]);
  const rotateX = useTransform(smooth, [0, 0.45, 0.55, 1], [10, 0, 0, -7]);
  const opacity = useTransform(smooth, [0, 0.2, 0.85, 1], [0.45, 1, 1, 0.65]);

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
