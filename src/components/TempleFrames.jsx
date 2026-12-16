/**
 * Unique Hindu Traditional Architectural Ornaments & Section Frames.
 * Each scrolling section receives a distinct temple-inspired silhouette while
 * preserving crisp foreground contrast.
 */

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
  return (
    <div className={`flex items-center justify-center py-2 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 280 28" className="h-6 w-60 text-[#D4AF5A]">
        <line x1="8" y1="14" x2="108" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        <line x1="172" y1="14" x2="272" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        {/* Central Sacred Lotus Motif */}
        <path d="M140 4 C143 10 143 16 140 20 C137 16 137 10 140 4 Z" fill="#F7E7B7" />
        <path d="M140 20 C133 17 129 12 131 7 C135 10 138 15 140 20 Z" fill="currentColor" opacity="0.8" />
        <path d="M140 20 C147 17 151 12 149 7 C145 10 142 15 140 20 Z" fill="currentColor" opacity="0.8" />
        <circle cx="120" cy="14" r="2" fill="currentColor" opacity="0.7" />
        <circle cx="160" cy="14" r="2" fill="currentColor" opacity="0.7" />
      </svg>
    </div>
  );
}
