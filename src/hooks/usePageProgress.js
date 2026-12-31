import { useEffect } from 'react';
import { useMotionValue } from 'framer-motion';

/**
 * Page reading progress (0 → 1) as a motion value, from one passive scroll listener.
 * Cheaper than framer's useScroll on phones: the page height is measured only on
 * resize / every few seconds, never inside a scroll frame.
 */
export function usePageProgress() {
  const progress = useMotionValue(0);
  useEffect(() => {
    let max = 1;
    let raf = 0;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const update = () => {
      raf = 0;
      progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    // Lazy images change the page height while loading: re-measure now and then, outside scroll frames
    const timer = setInterval(measure, 3000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [progress]);
  return progress;
}
