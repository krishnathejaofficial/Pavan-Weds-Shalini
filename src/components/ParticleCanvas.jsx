import { useEffect, useRef } from 'react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { LITE, PHONE } from '../utils/perf';

/**
 * 60fps Canvas Particle Engine:
 * Ambient gold stardust + real photorealistic crimson rose, blush rose,
 * jasmine & marigold flower blossoms tumbling in 3D during Pushpanjali showers.
 */
export default function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, PHONE ? 1.25 : 1.75);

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

    // Preload real photorealistic flower sprites
    // Flower sprites load once the door artwork is in (they are only needed after the doors open)
    const loadedSprites = [];
    let spritesRequested = false;
    const loadSprites = () => {
      if (spritesRequested) return;
      spritesRequested = true;
      (WEDDING_CONFIG.images.flowerSprites || []).forEach((src) => {
        const img = new Image();
        img.onload = () => loadedSprites.push(img);
        img.src = src;
      });
    };
    if (window.__gateReady || !document.querySelector('[data-intro-gate]')) setTimeout(loadSprites, 0);
    window.addEventListener('wedding-gate-ready', loadSprites, { once: true });
    const spriteTimer = setTimeout(loadSprites, 6000);

    // Weak phones: no ambient dust, the canvas sleeps until a flower shower is triggered
    const dust = Array.from({ length: LITE ? 0 : PHONE ? 14 : 22 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.7,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.15 - Math.random() * 0.26,
      alpha: 0.2 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
    }));

    let bursts = [];
    const goldColors = ['#F7E7B7', '#D4AF5A', '#FFE499', '#FFF6DC'];

    // Akshintalu (turmeric rice + kumkum) and Talambralu (pearls + rice) grains
    const AKSHINTALU = ['#F2C230', '#E8B21C', '#F6D04D', '#D99A0E'];
    const spawnGrains = (detail) => {
      const kind = detail.grains;
      const n = detail.grainCount ?? detail.count ?? 150;
      for (let i = 0; i < n; i++) {
        const base = {
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.08 + Math.random() * 0.1,
          life: 1,
          sway: Math.random() * Math.PI * 2,
          swayAmp: 0.3,
          vmax: 3.6 + Math.random() * 1.6,
        };
        if (kind === 'talambralu') {
          // Poured from two cupped hands near the top, arcing towards each other
          const fromLeft = i % 2 === 0;
          const pearl = i % 3 === 0;
          bursts.push({
            ...base,
            grain: pearl ? 'pearl' : 'rice',
            x: width * (fromLeft ? 0.3 : 0.7) + (Math.random() - 0.5) * 26,
            y: -8 - Math.random() * 30 - (i / n) * 320,
            vx: (fromLeft ? 1 : -1) * (0.35 + Math.random() * 1.3),
            vy: 1 + Math.random() * 1.4,
            g: 0.05,
            size: pearl ? 2.3 + Math.random() * 1.3 : 3 + Math.random() * 1.3,
            color: pearl ? '#FFF8EC' : Math.random() < 0.55 ? '#F3D46B' : '#FFF1CF',
            decay: 0.003,
          });
        } else {
          bursts.push({
            ...base,
            grain: 'rice',
            x: Math.random() * width,
            y: -8 - Math.random() * 280,
            vx: (Math.random() - 0.5) * 1.2,
            vy: 1.3 + Math.random() * 2,
            g: 0.045,
            size: 3 + Math.random() * 1.5,
            color: Math.random() < 0.18 ? '#B3122A' : AKSHINTALU[i % AKSHINTALU.length],
            decay: 0.0032,
          });
        }
      }
    };

    const spawnBurst = (detail = {}) => {
      if (detail.grains) {
        spawnGrains(detail);
        if (!detail.shower) return;
      }
      const count = detail.count ?? 60;
      const isShower = Boolean(detail.shower);
      const originX = detail.x ?? width * 0.5;
      const originY = detail.y ?? height * 0.45;

      for (let i = 0; i < count; i++) {
        const useFlower = loadedSprites.length > 0 && (isShower ? i % 5 !== 0 : Math.random() < 0.45);
        const sprite = useFlower ? loadedSprites[i % loadedSprites.length] : null;

        if (isShower) {
          bursts.push({
            x: Math.random() * width,
            y: -25 - Math.random() * 220,
            vx: (Math.random() - 0.5) * 1.6,
            vy: 1.8 + Math.random() * 2.8,
            g: 0.032,
            size: sprite ? 22 + Math.random() * 16 : 2.5 + Math.random() * 2.5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.07,
            tilt: Math.random() * Math.PI * 2,
            vTilt: 0.04 + Math.random() * 0.05,
            sprite,
            color: goldColors[i % goldColors.length],
            life: 1,
            decay: 0.0028,
            sway: Math.random() * Math.PI * 2,
          });
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.6 + Math.random() * 5.2;
          bursts.push({
            x: originX + (Math.random() - 0.5) * 20,
            y: originY + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.2,
            g: sprite ? 0.06 : 0.1,
            size: sprite ? 18 + Math.random() * 12 : 2 + Math.random() * 2.5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.1,
            tilt: Math.random() * Math.PI * 2,
            vTilt: 0.06,
            sprite,
            color: goldColors[i % goldColors.length],
            life: 1,
            decay: 0.0075,
            sway: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    let wake = () => {};
    const onBurst = (e) => {
      loadSprites();
      spawnBurst(e.detail || {});
      wake();
    };
    window.addEventListener('wedding-burst', onBurst);

    // "Reduce motion": gold dust stays still; guest-triggered flower showers still play
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let tick = 0;
    const render = () => {
      rafId = 0;
      // Phones: when only the slow gold dust is moving, 30 fps is enough
      if (PHONE && !bursts.length && tick++ % 2) {
        rafId = requestAnimationFrame(render);
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!document.hidden) {
        for (const p of dust) {
          if (!reduceMotion) {
            p.x += p.vx + Math.sin((p.phase += 0.015)) * 0.12;
            p.y += p.vy;
          }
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

        bursts = bursts.filter((b) => b.life > 0.02 && b.y < height + 50);
        for (const b of bursts) {
          b.vy += b.g;
          if (b.vmax) b.vy = Math.min(b.vy, b.vmax);
          b.vx *= 0.988;
          b.x += b.vx + Math.sin((b.sway += 0.06)) * (b.swayAmp ?? 0.7);
          b.y += b.vy;
          b.rot += b.vRot;
          b.tilt += b.vTilt;
          b.life -= b.decay;

          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, b.life * 1.15));
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          if (b.grain === 'rice') {
            const turn = 0.45 + 0.55 * Math.abs(Math.cos(b.tilt));
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, b.size, b.size * 0.42 * turn + 0.3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.32)';
            ctx.beginPath();
            ctx.ellipse(-b.size * 0.25, -b.size * 0.08, b.size * 0.42, b.size * 0.1, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (b.grain === 'pearl') {
            const gr = ctx.createRadialGradient(-b.size * 0.35, -b.size * 0.35, 0.2, 0, 0, b.size);
            gr.addColorStop(0, '#FFFFFF');
            gr.addColorStop(0.6, '#F4ECDD');
            gr.addColorStop(1, '#C9BCA4');
            ctx.fillStyle = gr;
            ctx.beginPath();
            ctx.arc(0, 0, b.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (b.sprite) {
            // 3D tumble effect while falling
            const tumble = 0.55 + 0.45 * Math.abs(Math.cos(b.tilt));
            ctx.scale(1, tumble);
            ctx.drawImage(b.sprite, -b.size / 2, -b.size / 2, b.size, b.size);
          } else {
            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(0, 0, b.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      // Nothing left to draw: stop the loop (a new shower starts it again)
      if (!dust.length && !bursts.length) return;
      rafId = requestAnimationFrame(render);
    };
    wake = () => {
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wedding-burst', onBurst);
      window.removeEventListener('wedding-gate-ready', loadSprites);
      clearTimeout(spriteTimer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-[75] h-full w-full max-w-[440px] -translate-x-1/2"
    />
  );
}
