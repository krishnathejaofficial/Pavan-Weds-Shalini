/**
 * Bespoke 24k Gold-Foil Mini Illustrations for each of the 6 Telugu Wedding Rituals
 * in Subha Lagna Patrika.
 */
function GoldGrad({ id }) {
  return (
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF5CC" />
        <stop offset="48%" stopColor="#D4AF5A" />
        <stop offset="100%" stopColor="#9A7424" />
      </linearGradient>
    </defs>
  );
}

export function RitualIllustration({ index }) {
  switch (index) {
    // 0: Snathakam & Kashi Yatra — Traditional Umbrella & Hand-Fan
    case 0:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r0" />
          <path d="M7 19 Q20 6 33 19 Z" fill="url(#r0)" opacity="0.88" />
          <path d="M7 19 Q13.5 16 20 19 Q26.5 16 33 19" fill="none" stroke="#FFF5CC" strokeWidth="1.2" />
          <path d="M20 9 V32 Q20 35 23 35" fill="none" stroke="url(#r0)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="7.5" r="1.6" fill="#FFF5CC" />
        </svg>
      );

    // 1: Gauri Puja & Vara Puja — Mangala Kalash & Lotus
    case 1:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r1" />
          <path d="M12 14 Q20 8 28 14" fill="none" stroke="#8FD175" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="12" r="4" fill="#C98A4B" stroke="#FFF2C2" strokeWidth="0.9" />
          <path d="M14 17 H26 L24 20 H16 Z" fill="url(#r1)" />
          <path d="M16 20 C10 23 10 33 20 34 C30 33 30 23 24 20 Z" fill="url(#r1)" />
          <circle cx="20" cy="12" r="1.2" fill="#E63956" />
        </svg>
      );

    // 2: Jeelakarra Bellam — Betel Leaf & Sacred Cumin-Jaggery Cup
    case 2:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r2" />
          <path d="M20 7 C29 12 31 24 20 33 C9 24 11 12 20 7 Z" fill="url(#r2)" opacity="0.85" />
          <path d="M20 9 V33" stroke="#7B5613" strokeWidth="1" />
          <circle cx="20" cy="21" r="4.5" fill="#FFF2C2" />
          <circle cx="20" cy="21" r="2.2" fill="#9A7424" />
        </svg>
      );

    // 3: Mangalya Dharana — Sacred Gold Mangalsutra (Pustelu / Twin Discs)
    case 3:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r3" />
          <path d="M8 10 Q20 26 32 10" fill="none" stroke="url(#r3)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16.5" cy="24" r="4.5" fill="url(#r3)" stroke="#FFF5CC" strokeWidth="0.9" />
          <circle cx="23.5" cy="24" r="4.5" fill="url(#r3)" stroke="#FFF5CC" strokeWidth="0.9" />
          <circle cx="20" cy="18.5" r="2" fill="#E63956" />
        </svg>
      );

    // 4: Talambralu & Saptapadi — Sacred Homa Agni Kundam
    case 4:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r4" />
          <path d="M20 7 C25 14 25 20 20 23 C15 20 15 14 20 7 Z" fill="#FFB703" />
          <path d="M20 12 C22.5 16 22.5 20 20 22 C17.5 20 17.5 16 20 12 Z" fill="#FFF3B0" />
          <path d="M10 24 H30 L27 33 H13 Z" fill="url(#r4)" />
          <line x1="12" y1="28.5" x2="28" y2="28.5" stroke="#7B5613" strokeWidth="1" />
        </svg>
      );

    // 5: Arundhati Darshanam — Twin Sacred Stars & Crescent
    default:
      return (
        <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0">
          <GoldGrad id="r5" />
          <path d="M15 11 L16.7 15.3 L21 17 L16.7 18.7 L15 23 L13.3 18.7 L9 17 L13.3 15.3 Z" fill="url(#r5)" />
          <path d="M26 16 L27.2 19 L30.2 20.2 L27.2 21.4 L26 24.4 L24.8 21.4 L21.8 20.2 L24.8 19 Z" fill="#FFF5CC" />
          <path d="M10 30 Q20 25 30 30" fill="none" stroke="url(#r5)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}
