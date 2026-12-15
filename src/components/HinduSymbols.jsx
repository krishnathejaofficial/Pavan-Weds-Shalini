import { motion } from 'framer-motion';
import { WEDDING_CONFIG } from '../data/weddingConfig';

/* Crisp 24k Gold Gradient Defs for architectural geometry */
function GoldDefs({ id = 'hg' }) {
  return (
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF5CC" />
        <stop offset="45%" stopColor="#D4AF5A" />
        <stop offset="100%" stopColor="#9A7424" />
      </linearGradient>
    </defs>
  );
}

/* 3D Multi-Ring Rotating Sacred Mandala Aura (subtle golden geometry behind crest) */
export function SacredMandala3D({ size = 340, className = '' }) {
  const posClass = /\b(absolute|fixed|sticky|static)\b/.test(className) ? '' : 'relative';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${posClass} flex items-center justify-center ${className}`}
      style={{ width: size, height: size, perspective: '1000px' }}
    >
      <motion.svg
        viewBox="0 0 200 200"
        animate={{ rotateZ: 360, rotateX: [14, 24, 14] }}
        transition={{
          rotateZ: { duration: 54, repeat: Infinity, ease: 'linear' },
          rotateX: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute inset-0 h-full w-full opacity-35"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <GoldDefs id="m1" />
        <circle cx="100" cy="100" r="95" fill="none" stroke="url(#m1)" strokeWidth="0.6" strokeDasharray="2 5" />
        <circle cx="100" cy="100" r="84" fill="none" stroke="url(#m1)" strokeWidth="0.8" />
        {Array.from({ length: 16 }).map((_, i) => (
          <path
            key={i}
            d="M100 8 Q106 18 100 26 Q94 18 100 8 Z"
            fill="none"
            stroke="url(#m1)"
            strokeWidth="0.7"
            transform={`rotate(${i * 22.5} 100 100)`}
          />
        ))}
      </motion.svg>

      <motion.svg
        viewBox="0 0 200 200"
        animate={{ rotateZ: -360, rotateY: [-12, 12, -12] }}
        transition={{
          rotateZ: { duration: 38, repeat: Infinity, ease: 'linear' },
          rotateY: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute inset-6 h-[calc(100%-48px)] w-[calc(100%-48px)] opacity-45"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <GoldDefs id="m2" />
        <polygon points="100,18 171,141 29,141" fill="none" stroke="url(#m2)" strokeWidth="0.75" />
        <polygon points="100,182 171,59 29,59" fill="none" stroke="url(#m2)" strokeWidth="0.75" />
        <circle cx="100" cy="100" r="54" fill="none" stroke="url(#m2)" strokeWidth="0.7" />
      </motion.svg>
    </div>
  );
}

/* Photorealistic Glowing South Indian Brass Kuthuvilakku Oil Lamp */
export function DiyaLamp3D({ className = '', sizeClass = 'h-16 w-12 sm:h-20 sm:w-14' }) {
  return (
    <motion.div
      aria-hidden="true"
      animate={{ y: [0, -2, 0] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none relative inline-flex items-center justify-center ${sizeClass} ${className}`}
    >
      {/* Subtle warm flame glow */}
      <motion.div
        animate={{ opacity: [0.35, 0.7, 0.45], scale: [0.92, 1.08, 0.96] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1 h-7 w-7 rounded-full bg-[#FFCB57]/35 blur-md"
      />
      <img
        src={WEDDING_CONFIG.images.brassDiya}
        alt=""
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 78%)',
          maskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 78%)',
        }}
        className="h-full w-full object-contain mix-blend-lighten"
      />
    </motion.div>
  );
}

/* Photorealistic Hanging Jasmine, Marigold, Rose & Mango-Leaf Floral Toran */
export function TempleToranStrip() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 overflow-hidden sm:h-32 md:h-36"
    >
      <img
        src={WEDDING_CONFIG.images.floralGarland}
        alt=""
        style={{
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0) 94%)',
          maskImage:
            'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0) 94%)',
        }}
        className="h-full w-full object-cover object-top opacity-90 mix-blend-lighten"
      />
    </div>
  );
}

/* Photorealistic Rose & Jasmine Floral Cluster Accent */
export function RealFloralAccent({ className = '' }) {
  return (
    <img
      src={WEDDING_CONFIG.images.floralCorner}
      alt=""
      aria-hidden="true"
      style={{
        WebkitMaskImage:
          'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 74%)',
        maskImage:
          'radial-gradient(circle at center, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 74%)',
      }}
      className={`pointer-events-none select-none object-contain mix-blend-lighten ${className}`}
    />
  );
}
