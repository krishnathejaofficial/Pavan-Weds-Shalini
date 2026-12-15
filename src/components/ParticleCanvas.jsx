import { useEffect, useRef } from 'react';

/**
 * 60fps Canvas Particle Engine:
 * Ambient shimmering gold stardust + triggered celebratory rose-petal & gold-foil bursts.
 */
export default function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle ambient floating gold dust motes
    const dustCount = width < 640 ? 22 : 38;
    const dust = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.3,
      alpha: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    let bursts = [];
    const colors = ['#F7E7B7', '#D4AF5A', '#E88DA1', '#C4385A', '#FFF6DC'];

    const spawnBurst = (detail = {}) => {
      const originX = detail.x ?? width * 0.5;
      const originY = detail.y ?? height * 0.45;
      const count = detail.count ?? 68;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 7.5;
        const isPetal = Math.random() < 0.48;
        bursts.push({
          x: originX + (Math.random() - 0.5) * 32,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.2,
          g: isPetal ? 0.08 : 0.14,
          size: isPetal ? 5 + Math.random() * 5 : 2.5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          color: colors[i % colors.length],
          isPetal,
          life: 1,
          decay: isPetal ? 0.0065 : 0.009,
          sway: Math.random() * Math.PI * 2,
        });
      }
    };

    const onBurst = (e) => spawnBurst(e.detail || {});
    window.addEventListener('wedding-burst', onBurst);

    let rafId = 0;
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!document.hidden) {
        // Draw gentle gold dust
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

        // Draw active bursts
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
            ctx.ellipse(0, 0, b.size, b.size * 0.58, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.7);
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
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
