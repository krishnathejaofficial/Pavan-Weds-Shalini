/**
 * How much animation this device can comfortably run.
 *
 *  PHONE : touch-screen device. Scroll effects become one-time reveals and
 *          constant background motion is calmer, so scrolling stays smooth.
 *  LITE  : weak or battery-saving device (≤4 GB RAM, ≤4 cores, Data Saver, Reduce Motion).
 *          Also drops the 3D lanterns, film grain, gold dust and glass blur.
 *
 * Test any mode with ?fx=full, ?fx=phone or ?fx=lite in the link.
 */
const nav = typeof navigator !== 'undefined' ? navigator : {};
const mq = (q) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q).matches : false);

const forced = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('fx') : null;

const reduceMotion = mq('(prefers-reduced-motion: reduce)');
const coarse = mq('(pointer: coarse)') || (nav.maxTouchPoints || 0) > 1;
const memory = nav.deviceMemory || 8;
const cores = nav.hardwareConcurrency || 8;
const saveData = Boolean(nav.connection && nav.connection.saveData);
const slowNet = Boolean(nav.connection && /(^|-)2g$/.test(nav.connection.effectiveType || ''));

const autoLite = reduceMotion || saveData || slowNet || (coarse && (memory <= 4 || cores <= 4));

export const LITE = forced ? forced === 'lite' : autoLite;
export const PHONE = forced ? forced !== 'full' : coarse || autoLite;

// The 3D lanterns (WebGL) run on computers and strong phones (8 GB RAM) only
export const LANTERNS = forced ? forced === 'full' : !autoLite && (!coarse || memory >= 8);

if (typeof document !== 'undefined') {
  document.documentElement.classList.toggle('fx-phone', PHONE);
  document.documentElement.classList.toggle('fx-lite', LITE);
}
