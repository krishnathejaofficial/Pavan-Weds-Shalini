import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';

/**
 * Interactive 24k Brushed Gold Foil Scratch-to-Reveal Card.
 * Guests drag finger/cursor to scratch off metallic gold foil and reveal the wedding date.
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
    const h = Math.max(240, Math.round(rect.height || 300));
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Rich 24k metallic brushed gold gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#B98626');
    grad.addColorStop(0.24, '#F6E19C');
    grad.addColorStop(0.46, '#D4AF5A');
    grad.addColorStop(0.7, '#FFF0B8');
    grad.addColorStop(1, '#9E6E1B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed gold metallic grain lines
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.16)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (y % 6 === 0 ? 1 : -1));
      ctx.stroke();
    }

    // Subtle embossed mandala circles on the foil
    ctx.strokeStyle = 'rgba(110, 74, 14, 0.28)';
    ctx.lineWidth = 1.2;
    [52, 76, 98].forEach((r) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Embossed double inner border
    ctx.strokeStyle = 'rgba(90, 58, 8, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Engraved prompt text on foil
    ctx.fillStyle = 'rgba(62, 37, 5, 0.85)';
    ctx.font = '600 13px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦  SCRATCH GOLD FOIL  ✦', w / 2, h / 2 - 6);
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(62, 37, 5, 0.72)';
    ctx.fillText(t.scratchHint || 'Rub gently to reveal auspicious date', w / 2, h / 2 + 16);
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
    // Sample every 16th pixel for fast 60fps responsiveness
    for (let i = 3; i < data.length; i += 64) {
      sampled += 1;
      if (data[i] < 40) cleared += 1;
    }
    if (sampled > 0 && cleared / sampled >= 0.42) {
      setRevealed(true);
      onRevealed?.();
    }
  }, [onRevealed, revealed]);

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
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 40;

    ctx.beginPath();
    if (lastPtRef.current) {
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    } else {
      ctx.moveTo(x - 0.1, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();

    lastPtRef.current = { x, y };
    strokeCountRef.current += 1;

    // Emit mini gold sparks while scratching
    if (strokeCountRef.current % 4 === 0) {
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: { x: clientX, y: clientY, count: 6 },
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
    <div className="mx-auto w-full max-w-[360px]">
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#D4AF5A]/80 bg-gradient-to-b from-[#0F244D] via-[#091834] to-[#061124] p-2 shadow-[0_24px_55px_rgba(0,0,0,0.65)]">
        <div className="relative h-[300px] overflow-hidden rounded-2xl border border-[#D4AF5A]/45 bg-[#07142B]">
          {/* Underlying Revealed Royal Sapphire & Gold Date Card */}
          <div className="flex h-full flex-col items-center justify-center px-5 text-center">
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

          {/* Interactive Metallic 24k Gold Foil Scratch Overlay */}
          <motion.canvas
            ref={canvasRef}
            animate={{ opacity: revealed ? 0 : 1 }}
            transition={{ duration: 0.55 }}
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-[#0B1C3D]/85 px-4 py-1.5 text-[11px] font-medium text-[#F7E7B7] transition hover:border-[#D4AF5A]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF5A]" />
            <span>{t.tapRevealDate}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={resetScratch}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/40 bg-[#0B1C3D]/85 px-4 py-1.5 text-[11px] font-medium text-[#EBD399] transition hover:border-[#D4AF5A]"
          >
            <RotateCcw className="h-3 w-3 text-[#D4AF5A]" />
            <span>{t.scratchAgain}</span>
          </button>
        )}
      </div>
    </div>
  );
}
