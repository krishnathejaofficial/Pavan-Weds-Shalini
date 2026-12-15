import { useCallback, useRef } from 'react';

/**
 * Haptic-Style Micro-Interactions & Synthesized Temple Sound Effects.
 * Uses pure Web Audio API harmonic synthesis (zero external file latency)
 * and gentle navigator.vibrate haptics on supported mobile devices.
 */
export function useSoundEffects(soundEnabled = true) {
  const ctxRef = useRef(null);

  const getCtx = useCallback(() => {
    if (!soundEnabled) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctxRef.current) ctxRef.current = new AC();
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, [soundEnabled]);

  const haptic = useCallback((pattern = 12) => {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {}
  }, []);

  // Resonant South Indian brass temple bell (in-harmonic bronze partials)
  const playTempleBell = useCallback(() => {
    haptic([15, 30, 15]);
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const partials = [
      { freq: 440, gain: 0.12, dur: 2.2 },
      { freq: 880, gain: 0.08, dur: 1.8 },
      { freq: 1188, gain: 0.05, dur: 1.4 },
      { freq: 1620, gain: 0.03, dur: 1.0 },
    ];
    partials.forEach(({ freq, gain, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }, [getCtx, haptic]);

  // Ascending golden sparkle arpeggio for Pushpanjali & Gold Scratch reveal
  const playSparkleChime = useCallback(() => {
    haptic(18);
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + idx * 0.075;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }, [getCtx, haptic]);

  // Soft silk-paper rustle for Patrika flip & scroll unroll
  const playPageFlip = useCallback(() => {
    haptic(10);
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.2, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }, [getCtx, haptic]);

  const playSoftTap = useCallback(() => {
    haptic(8);
  }, [haptic]);

  return { playTempleBell, playSparkleChime, playPageFlip, playSoftTap };
}
