import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';

export default function GoldDateScratchReveal({ t, onRevealSound }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const lastCheckRef = useRef(0);
  const revealedRef = useRef(false);

  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);
  const [sparks, setSparks] = useState([]);

  const drawGoldFoil = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Multi-stop metallic brushed gold base
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#A5711D');
    grad.addColorStop(0.24, '#E7C875');
    grad.addColorStop(0.48, '#FFF2BF');
    grad.addColorStop(0.72, '#CFA03F');
    grad.addColorStop(1, '#986618');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine brushed diagonal foil texture
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.16)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.55, h);
      ctx.stroke();
    }

    // Subtle sacred mandala rings etched into foil
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(90, 14, 23, 0.14)';
    ctx.lineWidth = 1.2;
    [28, 46, 66].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Double engraved inner border
    ctx.strokeStyle = 'rgba(90, 14, 23, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Engraved Save-the-Date text
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5A0E17';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`✦  ${(t.std || 'SAVE THE DATE').toUpperCase()}  ✦`, cx, cy - 18);

    ctx.fillStyle = '#38050E';
    ctx.font = '700 19px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Scratch Gold Foil', cx, cy + 5);

    ctx.fillStyle = 'rgba(72, 10, 18, 0.85)';
    ctx.font = '500 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(t.scratchHint || 'Swipe finger across to reveal auspicious dates', cx, cy + 25);
  }, [t.scratchHint, t.std]);

  useEffect(() => {
    drawGoldFoil();
    const ro = new ResizeObserver(() => {
      if (!revealedRef.current) drawGoldFoil();
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [drawGoldFoil]);

  const completeReveal = useCallback(
    (clientX, clientY) => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      setRevealed(true);
      setPercent(100);
      try {
        navigator.vibrate?.(12);
      } catch {}
      onRevealSound?.();
      const rect = containerRef.current?.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: {
            shower: true,
            count: 52,
            x: clientX ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2),
            y: clientY ?? (rect ? rect.top + rect.height / 2 : window.innerHeight * 0.55),
          },
        })
      );
    },
    [onRevealSound]
  );

  const measureScratched = useCallback(
    (clientX, clientY) => {
      const now = performance.now();
      if (now - lastCheckRef.current < 110) return;
      lastCheckRef.current = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const { width, height } = canvas;
      if (!width || !height) return;

      const data = ctx.getImageData(0, 0, width, height).data;
      let cleared = 0;
      let sampled = 0;
      // Sample every 8th pixel on X & Y for instant zero-lag calculation
      const step = 8;
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          sampled += 1;
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha < 90) cleared += 1;
        }
      }
      const pct = Math.min(100, Math.round((cleared / Math.max(1, sampled)) * 100));
      setPercent(pct);
      if (pct >= 42) {
        completeReveal(clientX, clientY);
      }
    },
    [completeReveal]
  );

  const getLocalCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const scratchAt = (pt, clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const dpr = canvas.width / Math.max(1, canvas.clientWidth);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 34;

    ctx.beginPath();
    if (lastPtRef.current) {
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    } else {
      ctx.moveTo(pt.x - 0.1, pt.y);
    }
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    // Soft feathered outer erase ring for natural foil edges
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 44;
    ctx.stroke();
    ctx.restore();

    lastPtRef.current = pt;

    // Emit micro gold-dust spark at finger position
    if (Math.random() < 0.55) {
      const id = `${Date.now()}-${Math.random()}`;
      setSparks((prev) => [...prev.slice(-10), { id, x: pt.x, y: pt.y }]);
      setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 450);
    }

    measureScratched(clientX, clientY);
  };

  const handleReset = () => {
    revealedRef.current = false;
    setRevealed(false);
    setPercent(0);
    lastPtRef.current = null;
    drawGoldFoil();
  };

  return (
    <div className="w-full max-w-[340px]">
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border-2 border-[#D4AF5A]/85 bg-theme-card/95 p-3.5 shadow-[0_18px_46px_rgba(0,0,0,0.72)] ring-1 ring-inset ring-[#FFF3C4]/20"
      >
        {/* REVEALED DATE CONTENT LAYER (always underneath, visible live as you scratch) */}
        <div className="relative z-0">
          <div className="mb-2 flex items-center justify-between px-0.5">
            <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#D4AF5A]">
              <Calendar className="h-3 w-3" />
              <span>February 2027 · Shubha Dates</span>
            </span>
            {revealed && (
              <button
                type="button"
                onClick={handleReset}
                title={t.scratchAgain || 'Scratch again'}
                className="inline-flex items-center gap-1 rounded-full border border-[#D4AF5A]/35 px-2 py-0.5 text-[9px] text-[#EBD399] hover:border-[#D4AF5A] hover:text-[#FFF3C4]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-2 py-2 text-center">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                Thu · 25 Feb
              </p>
              <p className="mt-0.5 font-serif text-sm font-bold text-[#FFF3C4]">
                Reception · 6 PM
              </p>
            </div>
            <div className="rounded-xl border border-[#D4AF5A]/75 bg-gradient-to-b from-theme-elevated/90 to-theme-deep px-2 py-2 text-center">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
                Fri · 26 Feb
              </p>
              <p className="mt-0.5 font-serif text-sm font-bold text-[#FFF3C4]">
                Muhurtham · 3–4 AM
              </p>
            </div>
          </div>

          <div className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/30 bg-theme-deep/80 px-3 py-1 text-[10.5px] font-medium text-[#F7E7B7]">
            <MapPin className="h-3 w-3 text-[#D4AF5A]" />
            <span>
              {WEDDING_CONFIG.venueName} · {WEDDING_CONFIG.venueCity}
            </span>
          </div>
        </div>

        {/* SCRATCHABLE METALLIC GOLD FOIL CANVAS */}
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (revealed) return;
            isDrawingRef.current = true;
            lastPtRef.current = getLocalCoords(e);
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(lastPtRef.current, e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current || revealed) return;
            scratchAt(getLocalCoords(e), e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
            lastPtRef.current = null;
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            lastPtRef.current = null;
          }}
          className={`absolute inset-0 z-10 h-full w-full touch-none select-none cursor-crosshair transition-opacity duration-500 ${
            revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        />

        {/* Animated Foil Dust Sparks while Scratching */}
        {!revealed &&
          sparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ opacity: 1, scale: 0.9, x: s.x, y: s.y }}
              animate={{
                opacity: 0,
                scale: 0.2,
                x: s.x + (Math.random() - 0.5) * 26,
                y: s.y + 18,
              }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute left-0 top-0 z-20 h-2 w-2 rounded-full bg-[#FFF3C4] shadow-[0_0_8px_#FDE68A]"
            />
          ))}
      </div>

      {/* Subtle Progress + Accessibility Tap Option Below Foil */}
      {!revealed && (
        <div className="mt-1.5 flex items-center justify-between px-2 text-[10px] text-[#EBD399]/80">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-[#D4AF5A]" />
            <span>{percent > 0 ? `Scratched ${percent}%` : 'Scratch card above'}</span>
          </span>
          <button
            type="button"
            onClick={(e) => completeReveal(e.clientX, e.clientY)}
            className="underline decoration-[#D4AF5A]/60 underline-offset-2 hover:text-[#FFF3C4]"
          >
            {t.tapRevealDate || 'Or tap to reveal'}
          </button>
        </div>
      )}
    </div>
  );
}
