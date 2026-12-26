/**
 * Unique Hindu Traditional Architectural Ornaments & Section Frames.
 * Each scrolling section receives a distinct temple-inspired silhouette while
 * preserving crisp foreground contrast.
 */
import { KolamKnot } from './SouthIndianDecor';

export function GopuramCrown({ className = '' }) {
  return (
    <div className={`pointer-events-none flex justify-center ${className}`} aria-hidden="true">
      <svg viewBox="0 0 260 34" className="h-6 w-52 text-[#D4AF5A]">
        <defs>
          <linearGradient id="gc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9A7424" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#F7E7B7" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#9A7424" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path
          d="M10 30 H75 L92 18 H114 L130 5 L146 18 H168 L185 30 H250"
          fill="none"
          stroke="url(#gc)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="130" cy="4" r="2.2" fill="#FFF2C2" />
        <path d="M122 26 Q130 16 138 26 Z" fill="url(#gc)" opacity="0.7" />
      </svg>
    </div>
  );
}

export function TemplePillarCorners() {
  return (
    <div className="pointer-events-none absolute inset-2.5 z-10" aria-hidden="true">
      {/* Kanchipuram zari temple border running between the corner brackets */}
      <div className="zari-strip absolute left-7 right-7 top-0" />
      <div className="zari-strip zari-bottom absolute bottom-0 left-7 right-7" />
      {/* Top-left & Top-right traditional temple corner brackets */}
      <svg viewBox="0 0 36 36" className="absolute left-0 top-0 h-6 w-6 text-[#D4AF5A]/75">
        <path d="M2 26 V6 Q2 2 6 2 H26" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 18 V9 Q7 7 9 7 H18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <circle cx="7" cy="7" r="1.5" fill="#F7E7B7" />
      </svg>
      <svg viewBox="0 0 36 36" className="absolute right-0 top-0 h-6 w-6 -scale-x-100 text-[#D4AF5A]/75">
        <path d="M2 26 V6 Q2 2 6 2 H26" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 18 V9 Q7 7 9 7 H18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <circle cx="7" cy="7" r="1.5" fill="#F7E7B7" />
      </svg>
      <svg viewBox="0 0 36 36" className="absolute bottom-0 left-0 h-6 w-6 -scale-y-100 text-[#D4AF5A]/75">
        <path d="M2 26 V6 Q2 2 6 2 H26" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 18 V9 Q7 7 9 7 H18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <circle cx="7" cy="7" r="1.5" fill="#F7E7B7" />
      </svg>
      <svg viewBox="0 0 36 36" className="absolute bottom-0 right-0 h-6 w-6 rotate-180 text-[#D4AF5A]/75">
        <path d="M2 26 V6 Q2 2 6 2 H26" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 18 V9 Q7 7 9 7 H18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <circle cx="7" cy="7" r="1.5" fill="#F7E7B7" />
      </svg>
    </div>
  );
}

export function LotusGarlandDivider({ className = '' }) {
  // Muggulu (kolam) divider: rice-flour dots & sikku knot that draws itself on scroll
  return (
    <div className={`flex items-center justify-center gap-2.5 py-2 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 10" className="h-2.5 w-24">
        <line x1="0" y1="5" x2="84" y2="5" stroke="#D4AF5A" strokeWidth="0.8" opacity="0.4" />
        {[44, 58, 72, 86, 96].map((x, i) => (
          <circle key={x} cx={x} cy="5" r={1 + i * 0.25} fill={i === 4 ? '#D61F3A' : '#FFF8E7'} opacity={0.5 + i * 0.1} />
        ))}
      </svg>
      <KolamKnot className="h-10 w-10" />
      <svg viewBox="0 0 100 10" className="h-2.5 w-24 -scale-x-100">
        <line x1="0" y1="5" x2="84" y2="5" stroke="#D4AF5A" strokeWidth="0.8" opacity="0.4" />
        {[44, 58, 72, 86, 96].map((x, i) => (
          <circle key={x} cx={x} cy="5" r={1 + i * 0.25} fill={i === 4 ? '#D61F3A' : '#FFF8E7'} opacity={0.5 + i * 0.1} />
        ))}
      </svg>
    </div>
  );
}
