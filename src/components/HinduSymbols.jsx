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
      {/* CSS animations (index.css) run on the graphics chip, not the phone's processor */}
      <div className="fx-tilt-x absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
      <svg
        viewBox="0 0 200 200"
        className="fx-spin-54 absolute inset-0 h-full w-full opacity-35"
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
      </svg>
      </div>

      <div className="fx-tilt-y absolute inset-6" style={{ transformStyle: 'preserve-3d' }}>
      <svg
        viewBox="0 0 200 200"
        className="fx-spin-38-rev absolute inset-0 h-full w-full opacity-45"
      >
        <GoldDefs id="m2" />
        <polygon points="100,18 171,141 29,141" fill="none" stroke="url(#m2)" strokeWidth="0.75" />
        <polygon points="100,182 171,59 29,59" fill="none" stroke="url(#m2)" strokeWidth="0.75" />
        <circle cx="100" cy="100" r="54" fill="none" stroke="url(#m2)" strokeWidth="0.7" />
      </svg>
      </div>
    </div>
  );
}

/* Photorealistic Glowing South Indian Brass Kuthuvilakku Oil Lamp */
export function DiyaLamp3D({ className = '', sizeClass = 'h-16 w-12 sm:h-20 sm:w-14' }) {
  return (
    <div
      aria-hidden="true"
      className={`fx-bob pointer-events-none relative inline-flex items-center justify-center ${sizeClass} ${className}`}
    >
      {/* Subtle warm flame glow */}
      <div className="fx-glow-pulse absolute top-1 h-7 w-7 rounded-full bg-[#FFCB57]/35 blur-md" />
      <img loading="lazy" decoding="async"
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
    </div>
  );
}

/* Photorealistic Hanging Jasmine, Marigold, Rose & Mango-Leaf Floral Toran */
export function TempleToranStrip() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden"
    >
      {/* Real jasmine, marigold & rose garland with brass bells (transparent cut-out) */}
      <img loading="lazy" decoding="async"
        src={WEDDING_CONFIG.images.floralGarland}
        alt=""
        draggable={false}
        className="garland-sway block w-[112%] max-w-none -translate-x-[6%] drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)]"
      />
    </div>
  );
}

/* Photorealistic Rose & Jasmine Floral Cluster Accent */
export function RealFloralAccent({ className = '' }) {
  return (
    <img loading="lazy" decoding="async"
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
