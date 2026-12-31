import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { assetExists } from '../utils/assetExists';

/**
 * Traditional line-pattern ornaments, drawn as SVG. Real-life versions of these
 * are themselves line art, so they stay authentic:
 *
 *  KolamRangoli/KolamKnot  white rice-flour muggulu that draws itself
 *  KalamkariBackdrop ..... faint Kalamkari line-art pattern
 *  TanjoreFrame .......... gem-studded Tanjore gold frame for artwork
 *  ArundhatiSky .......... night sky with Saptarishi & Vasishta–Arundhati
 *
 * Realistic artwork (lamps, garlands, parrots, temple scenes) lives in CinematicScenes.jsx.
 */

const useSvgId = () => useId().replace(/:/g, '');

/* ---------------- 3. Kolam / Muggulu ---------------- */

const KOLAM_STROKE = '#FFF8E7';

function KolamPath({ d, delay = 0, duration = 1.6, draw = true, inView = false, width = 1.3, color = KOLAM_STROKE }) {
  const shown = { pathLength: 1, opacity: 1 };
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={draw ? { pathLength: 0, opacity: 0 } : false}
      animate={draw && !inView ? shown : undefined}
      whileInView={draw && inView ? shown : undefined}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration, delay, ease: 'easeInOut' }}
    />
  );
}

const sikkuLoop = (r) =>
  `M0 0 C ${-r * 0.42} ${-r * 0.28}, ${-r * 0.36} ${-r * 0.86}, 0 ${-r * 0.86} C ${r * 0.36} ${-r * 0.86}, ${r * 0.42} ${-r * 0.28}, 0 0`;

/** Large lotus muggulu with sikku centre (used on the entrance floor). */
export function KolamRangoli({ className = '', draw = true, inView = false, style }) {
  const petal = 'M0 -40 C 18 -52, 14 -78, 0 -90 C -14 -78, -18 -52, 0 -40 Z';
  const smallPetal = 'M0 -42 C 8 -48, 8 -58, 0 -66 C -8 -58, -8 -48, 0 -42 Z';
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className={`pointer-events-none ${className}`} style={style}>
      <g style={{ filter: 'drop-shadow(0 0 2px rgba(255,248,231,0.55))' }}>
        <KolamPath d="M0 -95 A95 95 0 1 1 -0.1 -95" delay={0} duration={2.2} draw={draw} inView={inView} width={1} />
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={`p${i}`} transform={`rotate(${i * 45})`}>
            <KolamPath d={petal} delay={0.3 + i * 0.12} draw={draw} inView={inView} />
            <KolamPath d="M0 -48 L0 -80" delay={0.9 + i * 0.12} draw={draw} inView={inView} width={0.7} />
          </g>
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={`s${i}`} transform={`rotate(${i * 45 + 22.5})`}>
            <KolamPath d={smallPetal} delay={1.1 + i * 0.08} draw={draw} inView={inView} width={1.1} />
          </g>
        ))}
        <KolamPath d="M0 -36 A36 36 0 1 1 -0.1 -36" delay={1.5} draw={draw} inView={inView} />
        {Array.from({ length: 4 }).map((_, i) => (
          <g key={`k${i}`} transform={`rotate(${i * 90})`}>
            <KolamPath d={sikkuLoop(32)} delay={1.8 + i * 0.15} draw={draw} inView={inView} width={1.5} />
          </g>
        ))}
      </g>
      {/* Pulli (dots) and kumkum-turmeric accents */}
      <motion.g
        initial={draw ? { opacity: 0 } : false}
        animate={draw && !inView ? { opacity: 1 } : undefined}
        whileInView={draw && inView ? { opacity: 1 } : undefined}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ delay: 0.15, duration: 0.8 }}
      >
        {[
          [0, -16],
          [0, 16],
          [-16, 0],
          [16, 0],
          [0, 0],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={KOLAM_STROKE} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = ((i * 45 - 90) * Math.PI) / 180;
          const b = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
          return (
            <g key={i}>
              <circle cx={Math.cos(a) * 94} cy={Math.sin(a) * 94} r="3" fill="#D61F3A" />
              <circle cx={Math.cos(b) * 72} cy={Math.sin(b) * 72} r="2.2" fill="#F2B705" />
            </g>
          );
        })}
      </motion.g>
    </svg>
  );
}

/** Small sikku-kolam knot used as a section divider (draws when scrolled into view). */
export function KolamKnot({ className = '' }) {
  return (
    <motion.svg
      viewBox="-30 -30 60 60"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
    >
      <g style={{ filter: 'drop-shadow(0 0 1.5px rgba(255,248,231,0.5))' }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.path
            key={i}
            d={sikkuLoop(26)}
            transform={`rotate(${i * 90 + 45})`}
            fill="none"
            stroke={KOLAM_STROKE}
            strokeWidth="1.5"
            strokeLinecap="round"
            variants={{
              hidden: { pathLength: 0, opacity: 0 },
              shown: { pathLength: 1, opacity: 1, transition: { duration: 0.9, delay: i * 0.18 } },
            }}
          />
        ))}
      </g>
      {[
        [0, -11],
        [0, 11],
        [-11, 0],
        [11, 0],
        [0, 0],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" fill={KOLAM_STROKE} />
      ))}
      {[
        [-19, -19],
        [19, -19],
        [-19, 19],
        [19, 19],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#D61F3A" />
      ))}
    </motion.svg>
  );
}

/* ---------------- 8. Kalamkari backdrop ---------------- */

export function KalamkariBackdrop({ className = '', opacity = 0.15 }) {
  const id = useSvgId();
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={{
        opacity,
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
        maskImage: 'linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
      }}
    >
      <svg className="h-full w-full">
        <defs>
          <pattern id={`${id}k`} width="150" height="150" patternUnits="userSpaceOnUse">
            {/* Mango buta (paisley) */}
            <g fill="none" strokeLinecap="round">
              <path
                d="M70 18 C 98 18, 108 52, 86 72 C 70 86, 48 78, 48 60 C 48 44, 62 40, 70 48 C 76 54, 72 62, 65 60"
                stroke="#E2894B"
                strokeWidth="1.4"
              />
              <path
                d="M70 26 C 92 28, 98 54, 82 66 C 70 75, 56 70, 56 60"
                stroke="#F2C14E"
                strokeWidth="0.8"
                strokeDasharray="1 3"
              />
              <path d="M86 72 C 94 80, 104 82, 114 78" stroke="#E2894B" strokeWidth="1" />
              {/* Lotus */}
              <g transform="translate(26 118)" stroke="#F2C14E" strokeWidth="1">
                <path d="M0 0 C -4 -8, -2 -16, 0 -20 C 2 -16, 4 -8, 0 0 Z" />
                <path d="M0 0 C -8 -4, -14 -12, -14 -16 C -8 -14, -3 -8, 0 0 Z" />
                <path d="M0 0 C 8 -4, 14 -12, 14 -16 C 8 -14, 3 -8, 0 0 Z" />
                <path d="M-16 2 Q 0 8 16 2" />
              </g>
              {/* Vine curls */}
              <path d="M110 120 C 120 108, 136 112, 134 124 C 132 132, 122 130, 124 124" stroke="#9FB4FF" strokeWidth="1" />
              <path d="M8 40 C 16 30, 30 34, 28 44" stroke="#9FB4FF" strokeWidth="1" />
            </g>
            {[
              [120, 30],
              [130, 40],
              [40, 140],
              [90, 110],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#E2894B" />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}k)`} />
      </svg>
    </div>
  );
}

/* ---------------- 9. Tanjore gem-studded frame ---------------- */

/** Renders only when the artwork image exists, so it's safe to ship before the art is generated. */
export function TanjoreFrame({ src, alt = '', caption, className = '' }) {
  // Known from the build-time file list, so the art is not downloaded twice just to check
  const known = assetExists(src);
  const [probed, setOk] = useState(false);
  const ok = known === null ? probed : known;
  useEffect(() => {
    if (!src || known !== null) return undefined;
    let alive = true;
    const img = new Image();
    img.onload = () => alive && setOk(true);
    img.onerror = () => alive && setOk(false);
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src, known]);

  if (!src || !ok) return null;

  const gems = ['#B91C1C', '#15803D', '#B91C1C', '#15803D', '#B91C1C', '#15803D', '#B91C1C', '#15803D'];
  const gemPos = [
    'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2',
    'right-0 top-[18%] translate-x-1/2',
    'right-0 top-1/2 translate-x-1/2 -translate-y-1/2',
    'right-0 bottom-[12%] translate-x-1/2',
    'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2',
    'left-0 bottom-[12%] -translate-x-1/2',
    'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2',
    'left-0 top-[18%] -translate-x-1/2',
  ];

  return (
    <motion.figure
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8 }}
      className={`relative mx-auto w-full max-w-[300px] ${className}`}
    >
      <div className="relative rounded-t-[150px] rounded-b-2xl bg-gradient-to-br from-[#FFF1BF] via-[#C8962F] to-[#7A5418] p-[7px] shadow-[0_20px_50px_rgba(0,0,0,0.7)]">
        <div className="rounded-t-[143px] rounded-b-xl bg-gradient-to-br from-[#7A5418] via-[#F3D27A] to-[#7A5418] p-[3px]">
          <img loading="lazy" decoding="async" src={src} alt={alt} className="aspect-[4/5] w-full rounded-t-[140px] rounded-b-lg object-cover" />
        </div>
        {gems.map((c, i) => (
          <span
            key={i}
            className={`absolute h-3 w-3 rounded-full border border-[#FFF1BF] shadow-[0_0_6px_rgba(0,0,0,0.6)] ${gemPos[i]}`}
            style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${c} 45%, #000 120%)` }}
          />
        ))}
      </div>
      {caption && (
        <figcaption className="mt-3 text-center font-serif text-sm tracking-wide text-[#EBD399]">{caption}</figcaption>
      )}
    </motion.figure>
  );
}

/* ---------------- 13. Arundhati night sky ---------------- */

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ArundhatiSky() {
  const id = useSvgId();
  const stars = useMemo(() => {
    const rnd = mulberry32(2027);
    return Array.from({ length: 70 }).map((_, i) => ({
      x: rnd() * 440,
      y: rnd() * 900,
      r: 0.35 + rnd() * 0.9,
      o: 0.25 + rnd() * 0.5,
      tw: i % 4 === 0,
      d: rnd() * 6,
    }));
  }, []);

  // Saptarishi Mandalam (Big Dipper); Mizar = Vasishta, Alcor = Arundhati
  const rishis = [
    [384, 196],
    [390, 228],
    [354, 238],
    [349, 206],
    [316, 200],
    [286, 204],
    [259, 222],
  ];
  const vasishta = rishis[5];
  const arundhati = [vasishta[0] + 4, vasishta[1] - 6];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-0 h-[100dvh] w-full max-w-[440px] -translate-x-1/2 overflow-hidden"
    >
      <svg viewBox="0 0 440 900" preserveAspectRatio="xMidYMin slice" className="h-full w-full">
        <defs>
          <radialGradient id={`${id}h`}>
            <stop offset="0%" stopColor="#FFF3C4" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
        </defs>
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#FFF8E1"
            opacity={s.o}
            className={s.tw ? 'star-twinkle' : undefined}
            style={s.tw ? { animationDelay: `${-s.d}s` } : undefined}
          />
        ))}
        <polyline
          points={[0, 1, 2, 3, 0].map((k) => rishis[k].join(',')).join(' ')}
          fill="none"
          stroke="#D4AF5A"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        />
        <polyline
          points={[3, 4, 5, 6].map((k) => rishis[k].join(',')).join(' ')}
          fill="none"
          stroke="#D4AF5A"
          strokeOpacity="0.16"
          strokeWidth="0.6"
        />
        {rishis.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 5 ? 1.6 : 1.25} fill="#FFF8E1" opacity="0.8" />
        ))}
        <circle cx={vasishta[0] + 2} cy={vasishta[1] - 3} r="11" fill={`url(#${id}h)`} className="star-twinkle" />
        <circle cx={arundhati[0]} cy={arundhati[1]} r="0.9" fill="#FFF3C4" />
      </svg>
    </div>
  );
}

