import PUBLIC_IMAGES from 'virtual:public-images';

/**
 * Does this artwork file exist in /public? Files under /images are known at build time,
 * so no image is downloaded just to find out (that used to cost several MB on page load).
 */
export function assetExists(src) {
  if (!src) return false;
  const clean = src.split(/[?#]/)[0];
  if (clean.startsWith('/images/')) return PUBLIC_IMAGES.has(clean);
  return null; // unknown: caller may probe
}
