import { useCallback, useEffect, useRef, useState } from 'react';

export function useAudioPlayer(songUrl, targetVolume = 0.55) {
  const audioRef = useRef(null);
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const pauseTimerRef = useRef(null);
  const playingRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    // Stream the song when it starts playing (the tap that opens the doors) instead of
    // downloading the whole file (~4 MB) during page load, which made phones slow to open.
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    audio.src = songUrl;
    audioRef.current = audio;

    let active = true;
    // Once the page has settled, fetch just the first part so playback starts instantly
    const warm = setTimeout(() => {
      if (active && !playingRef.current && !navigator.connection?.saveData) audio.preload = 'metadata';
    }, 2500);

    const onVisibility = () => {
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = playingRef.current;
        if (playingRef.current) audio.pause();
      } else if (wasPlayingBeforeHideRef.current) {
        if (ctxRef.current) ctxRef.current.resume().catch(() => {});
        audio.play().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      clearTimeout(warm);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(fadeTimerRef.current);
      clearTimeout(pauseTimerRef.current);
      audio.pause();
    };
  }, [songUrl]);

  const fadeTo = useCallback((toVol, durationSec) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (gainRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      gainRef.current.gain.cancelScheduledValues(now);
      gainRef.current.gain.setValueAtTime(gainRef.current.gain.value, now);
      gainRef.current.gain.linearRampToValueAtTime(toVol, now + durationSec);
      return;
    }
    clearInterval(fadeTimerRef.current);
    const startVol = audio.volume;
    const t0 = performance.now();
    fadeTimerRef.current = setInterval(() => {
      const progress = Math.min(1, (performance.now() - t0) / (durationSec * 1000));
      try {
        audio.volume = Math.max(0, Math.min(1, startVol + (toVol - startVol) * progress));
      } catch {}
      if (progress >= 1) clearInterval(fadeTimerRef.current);
    }, 50);
  }, []);

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !ctxRef.current) {
        const ctx = new AC();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(gain);
        gain.connect(ctx.destination);
        ctxRef.current = ctx;
        gainRef.current = gain;
      }
      if (ctxRef.current) ctxRef.current.resume().catch(() => {});
    } catch {
      ctxRef.current = null;
      gainRef.current = null;
    }

    if (!gainRef.current) {
      try {
        audio.volume = 0;
      } catch {}
    }

    const playPromise = audio.play();
    Promise.resolve(playPromise)
      .then(() => {
        playingRef.current = true;
        setIsPlaying(true);
        fadeTo(targetVolume, 3.2);
      })
      .catch(() => {
        playingRef.current = false;
        setIsPlaying(false);
        const retry = () => startMusic();
        window.addEventListener('touchend', retry, { once: true });
        window.addEventListener('click', retry, { once: true });
      });
  }, [fadeTo, targetVolume]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearTimeout(pauseTimerRef.current);
    if (playingRef.current) {
      playingRef.current = false;
      setIsPlaying(false);
      fadeTo(0, 0.7);
      pauseTimerRef.current = setTimeout(() => audio.pause(), 750);
    } else {
      if (ctxRef.current) ctxRef.current.resume().catch(() => {});
      audio.play().catch(() => {});
      playingRef.current = true;
      setIsPlaying(true);
      fadeTo(targetVolume, 1.4);
    }
  }, [fadeTo, targetVolume]);

  const pauseMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !playingRef.current) return;
    clearTimeout(pauseTimerRef.current);
    playingRef.current = false;
    setIsPlaying(false);
    fadeTo(0, 0.5);
    pauseTimerRef.current = setTimeout(() => audio.pause(), 550);
  }, [fadeTo]);

  return { isPlaying, startMusic, toggleMusic, pauseMusic };
}
