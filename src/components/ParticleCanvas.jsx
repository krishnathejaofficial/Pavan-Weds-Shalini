import { useEffect, useRef } from 'react';

/**
 * 60fps Canvas Particle Engine:
 * Ambient gold stardust + Pushpanjali rose-petal & golden Akshata showers.
 */
export default function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let width = Math.min(window.innerWidth, 440);
    let height = window.innerHeight;
    const resize = () => {
      width = Math.min(window.innerWidth, 440);
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle ambient floating gold dust motes
    const dust = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.15 - Math.random() * 0.28,
      alpha: 0.2 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    let bursts = [];
    // Pushpanjali palette: golden Akshata, jasmine ivory, crimson & blush rose petals
    const colors = ['#F7E7B7', '#D4AF5A', '#FFD166', '#E63956', '#FFB3C1', '#FFF8E7'];

    const spawnBurst = (detail = {}) => {
      const count = detail.count ?? 70;
      const isShower = Boolean(detail.shower);
      const originX = detail.x ?? width * 0.5;
      const originY = detail.y ?? height * 0.45;

      for (let i = 0; i < count; i++) {
        const isPetal = Math.random() < 0.6;
        if (isShower) {
          bursts.push({
            x: Math.random() * width,
            y: -15 - Math.random() * 120,
            vx: (Math.random() - 0.5) * 2.2,
            vy: 1.6 + Math.random() * 3.4,
            g: 0.045,
            size: isPetal ? 5.5 + Math.random() * 5.5 : 2.5 + Math.random() * 3,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.12,
            color: colors[i % colors.length],
            isPetal,
            life: 1,
            decay: 0.0042,
            sway: Math.random() * Math.PI * 2,
          });
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 6.5;
          bursts.push({
            x: originX + (Math.random() - 0.5) * 24,
            y: originY + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.8,
            g: isPetal ? 0.075 : 0.12,
            size: isPetal ? 5 + Math.random() * 5 : 2.5 + Math.random() * 3.2,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.14,
            color: colors[i % colors.length],
            isPetal,
            life: 1,
            decay: isPetal ? 0.006 : 0.0085,
            sway: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    const onBurst = (e) => spawnBurst(e.detail || {});
    window.addEventListener('wedding-burst', onBurst);

    let rafId = 0;
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!document.hidden) {
        for (const p of dust) {
          p.x += p.vx + Math.sin((p.phase += 0.015)) * 0.12;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          const twinkle = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 2));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(247, 231, 183, ${twinkle.toFixed(3)})`;
          ctx.fill();
        }

        bursts = bursts.filter((b) => b.life > 0.02 && b.y < height + 40);
        for (const b of bursts) {
          b.vy += b.g;
          b.vx *= 0.985;
          b.x += b.vx + (b.isPetal ? Math.sin((b.sway += 0.08)) * 0.65 : 0);
          b.y += b.vy;
          b.rot += b.vRot;
          b.life -= b.decay;

          ctx.save();
          ctx.globalAlpha = Math.max(0, b.life);
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.fillStyle = b.color;
          if (b.isPetal) {
            ctx.beginPath();
            ctx.ellipse(0, 0, b.size, b.size * 0.56, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.72);
          }
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wedding-burst', onBurst);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-40 h-full w-full max-w-[440px] -translate-x-1/2"
    />
  );
}
