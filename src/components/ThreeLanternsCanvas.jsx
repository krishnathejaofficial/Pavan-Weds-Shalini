import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PHONE } from '../utils/perf';

/**
 * 3D WebGL Floating Golden Temple Lanterns & Sacred Agni Embers (Three.js).
 * Kept intentionally subtle, soft, and positioned behind all foreground cards.
 */
export default function ThreeLanternsCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const width = Math.min(window.innerWidth, 440);
    const height = window.innerHeight;
    // Soft glowing shapes look the same at 1x, and phones draw 2-4x fewer pixels
    renderer.setPixelRatio(PHONE ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.z = 12;

    const makeGlowTex = (inner, mid, outer) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      rg.addColorStop(0, inner);
      rg.addColorStop(0.38, mid);
      rg.addColorStop(1, outer);
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    };

    const emberTex = makeGlowTex('rgba(255,244,194,0.85)', 'rgba(255,176,59,0.35)', 'rgba(255,120,0,0)');
    const lanternGlowTex = makeGlowTex('rgba(255,246,204,0.65)', 'rgba(235,178,72,0.22)', 'rgba(212,140,30,0)');

    // 1. Just 4 delicate distant 3D Temple Lanterns drifting along the side margins
    const lanternGroup = new THREE.Group();
    const lanternGeo = new THREE.CylinderGeometry(0.16, 0.11, 0.28, 8, 1, false);
    const lanternMat = new THREE.MeshBasicMaterial({
      color: 0xffd275,
      transparent: true,
      opacity: 0.42,
    });
    const rimGeo = new THREE.TorusGeometry(0.12, 0.014, 6, 12);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xf7e7b7, transparent: true, opacity: 0.5 });

    const sideAnchors = [-3.6, 3.6, -2.9, 3.1];
    const lanterns = sideAnchors.map((baseX, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(lanternGeo, lanternMat);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.14;

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: lanternGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      );
      halo.scale.set(1.05, 1.05, 1);

      g.add(body, rim, halo);
      g.position.set(baseX, -6 + i * 4.2, -3 - (i % 2) * 2.5);
      g.scale.setScalar(0.55 + (i % 2) * 0.18);
      lanternGroup.add(g);

      return {
        mesh: g,
        baseX,
        speed: 0.006 + (i % 3) * 0.0025,
        swayFreq: 0.45 + i * 0.12,
        phase: i * 1.7,
      };
    });
    scene.add(lanternGroup);

    // 2. Subtle 28 Sacred Agni Embers
    const emberCount = 28;
    const positions = new Float32Array(emberCount * 3);
    const speeds = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = -1 - Math.random() * 6;
      speeds[i] = 0.009 + Math.random() * 0.015;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const emberMat = new THREE.PointsMaterial({
      size: 0.22,
      map: emberTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    const onResize = () => {
      const w = Math.min(window.innerWidth, 440);
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // Still scene (reduce motion) has no loop, so redraw after a resize
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let clock = 0;
    let frame = 0;
    // Guests with "Reduce motion" enabled get a still, softly-lit scene (no loop, saves battery)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const animate = () => {
      if (reduceMotion) {
        renderer.render(scene, camera);
        return;
      }
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      // Phones: 30 fps is plenty for slow drifting lanterns and halves the work
      if (PHONE && frame++ % 2) return;
      clock += PHONE ? 0.032 : 0.016;

      const scrollNorm = (window.scrollY || 0) * 0.0007;
      camera.position.y = -Math.sin(scrollNorm) * 0.6;
      camera.rotation.x = Math.sin(clock * 0.2) * 0.015;

      const step = PHONE ? 2 : 1;
      for (const l of lanterns) {
        l.mesh.position.y += l.speed * step;
        l.mesh.position.x = l.baseX + Math.sin(clock * l.swayFreq + l.phase) * 0.28;
        l.mesh.rotation.y += 0.006 * step;
        if (l.mesh.position.y > 9) {
          l.mesh.position.y = -9;
        }
      }

      const posAttr = emberGeo.getAttribute('position');
      for (let i = 0; i < emberCount; i++) {
        let y = posAttr.getY(i) + speeds[i] * step;
        let x = posAttr.getX(i) + Math.sin(clock + i) * 0.003;
        if (y > 8.5) {
          y = -8.5;
          x = (Math.random() - 0.5) * 10;
        }
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lanternGeo.dispose();
      lanternMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      emberTex.dispose();
      lanternGlowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-0 z-[1] h-[100dvh] w-full max-w-[440px] -translate-x-1/2 opacity-50"
    />
  );
}
