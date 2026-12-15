import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';

/**
 * Ornate Royal Temple-Arch 24k Gold Foil Scratch Card.
 * Uses feathered radial erasing + quadratic smoothing + golden shimmer motes.
 */
export default function GoldScratchCard({ weekday, dayNum, monthYear, timeStr, t, onRevealed }) {
  const canvasRef = useRef(null);
  const scratchingRef = useRef(false);
  const lastPtRef = useRef(null);
  const strokeCountRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width || 320));
    const h = Math.max(300, Math.round(rect.height || 340));
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Deep luxury 24k brushed champagne-gold foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#A8781F');
    grad.addColorStop(0.22, '#F4DB8D');
    grad.addColorStop(0.45, '#CFA349');
    grad.addColorStop(0.68, '#FFF2C2');
    grad.addColorStop(0.88, '#C89738');
    grad.addColorStop(1, '#8D6115');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine silk-brushed gold sheen lines
    ctx.strokeStyle = 'rgba(255, 251, 229, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }

    // Concentric embossed Sri Chakra / Lotus rings in center
    const cx = w / 2;
    const cy = h * 0.54;
    ctx.strokeStyle = 'rgba(92, 58, 8, 0.25)';
    ctx.lineWidth = 1.2;
    [46, 68, 92, 114].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle engraved Lotus petals around outer ring
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6;
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * 80, cy + Math.sin(ang) * 80);
      ctx.rotate(ang + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(92, 58, 8, 0.22)';
      ctx.stroke();
      ctx.restore();
    }

    // Engraved prompt typography
    ctx.fillStyle = 'rgba(54, 32, 4, 0.88)';
    ctx.font = '600 14px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦  SCRATCH GOLD SEAL  ✦', cx, cy - 6);
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(54, 32, 4, 0.72)';
    ctx.fillText(t.scratchHint || 'Rub gently to reveal auspicious date', cx, cy + 16);
  }, [t.scratchHint]);

  useEffect(() => {
    setRevealed(false);
    strokeCountRef.current = 0;
    paintGoldFoil();
  }, [paintGoldFoil]);

  const checkProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 64) {
      sampled += 1;
      if (data[i] < 50) cleared += 1;
    }
    if (sampled > 0 && cleared / sampled >= 0.36) {
      setRevealed(true);
      onRevealed?.();
    }
  }, [onRevealed, revealed]);

  const eraseSoftCircle = (ctx, x, y, radius) => {
    const rg = ctx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
    rg.addColorStop(0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.68, 'rgba(0,0,0,0.85)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dpr = canvas.width / rect.width;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';

    const prev = lastPtRef.current;
    if (prev) {
      const dx = x - prev.x;
      const dy = y - prev.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 6));
      for (let s = 1; s <= steps; s++) {
        eraseSoftCircle(ctx, prev.x + (dx * s) / steps, prev.y + (dy * s) / steps, 26);
      }
    } else {
      eraseSoftCircle(ctx, x, y, 26);
    }
    ctx.restore();

    lastPtRef.current = { x, y };
    strokeCountRef.current += 1;

    // Gentle fine gold shimmer motes (every 7 moves, tiny warm sparks)
    if (strokeCountRef.current % 7 === 0) {
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: { x: clientX, y: clientY, count: 4 },
        })
      );
    }
    if (strokeCountRef.current % 10 === 0) {
      checkProgress();
    }
  };

  const resetScratch = () => {
    setRevealed(false);
    strokeCountRef.current = 0;
    lastPtRef.current = null;
    paintGoldFoil();
  };

  return (
    <div className="mx-auto w-full max-w-[330px]">
      {/* Ornate Temple-Arch Gold Framed Scratch Plaque */}
      <div className="relative overflow-hidden rounded-t-[170px] rounded-b-[28px] border-2 border-[#D4AF5A]/85 bg-gradient-to-b from-theme-elevated via-theme-card to-theme-deep p-2 shadow-[0_26px_60px_rgba(0,0,0,0.7)]">
        <div className="relative h-[340px] overflow-hidden rounded-t-[160px] rounded-b-[20px] border border-[#D4AF5A]/50 bg-theme-surface">
          {/* Underlying Revealed Royal Date Card */}
          <div className="flex h-full flex-col items-center justify-center px-5 pt-6 text-center">
            <img
              src={WEDDING_CONFIG.images.royalCrest}
              alt="Royal Ganesha Crest"
              className="mb-2 h-14 w-14 rounded-full border border-[#D4AF5A] object-cover shadow-lg"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#D4AF5A]">
              శుభ ముహూర్తం
            </p>
            <p className="mt-1 font-serif text-lg text-[#EBD399]">{weekday}</p>
            <p className="gold-foil font-serif text-7xl font-bold leading-none">{dayNum}</p>
            <p className="mt-1 font-serif text-base uppercase tracking-[0.18em] text-[#F7E7B7]">
              {monthYear}
            </p>
            <div className="my-2.5 h-px w-20 bg-gradient-to-r from-transparent via-[#D4AF5A]/60 to-transparent" />
            <p className="text-xs font-medium text-[#FBF7EE]/90">
              {t.muh} <span className="font-semibold text-[#F7E7B7]">{timeStr}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#EBD399]/80">
              {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
            </p>
          </div>

          {/* Interactive Brushed 24k Gold Foil Canvas */}
          <motion.canvas
            ref={canvasRef}
            animate={{ opacity: revealed ? 0 : 1, scale: revealed ? 1.03 : 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            onPointerDown={(e) => {
              if (revealed) return;
              scratchingRef.current = true;
              lastPtRef.current = null;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!scratchingRef.current || revealed) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              scratchingRef.current = false;
              lastPtRef.current = null;
              checkProgress();
            }}
            onPointerCancel={() => {
              scratchingRef.current = false;
              lastPtRef.current = null;
            }}
            className={`absolute inset-0 h-full w-full touch-none select-none ${
              revealed ? 'pointer-events-none' : 'cursor-crosshair'
            }`}
          />

          {/* Subtle Animated Metallic Shimmer Sweep while unrevealed */}
          {!revealed && (
            <div
              aria-hidden="true"
              className="btn-shimmer pointer-events-none absolute inset-0 opacity-45"
            />
          )}
        </div>
      </div>

      {/* Quick Reveal / Reset Controls */}
      <div className="mt-3 flex items-center justify-center gap-3">
        {!revealed ? (
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              onRevealed?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-theme-card/90 px-4 py-1.5 text-[11px] font-medium text-[#F7E7B7] transition hover:border-[#D4AF5A]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF5A]" />
            <span>{t.tapRevealDate}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={resetScratch}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/40 bg-theme-card/90 px-4 py-1.5 text-[11px] font-medium text-[#EBD399] transition hover:border-[#D4AF5A]"
          >
            <RotateCcw className="h-3 w-3 text-[#D4AF5A]" />
            <span>{t.scratchAgain}</span>
          </button>
        )}
      </div>
    </div>
  );
}
