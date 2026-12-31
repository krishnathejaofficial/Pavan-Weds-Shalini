import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * List of artwork files that exist in /public/images, made at build time.
 * Optional artwork checks this list instead of downloading each image just to see if it exists.
 */
function publicImagesPlugin() {
  const id = 'virtual:public-images';
  const walk = (dir, base) =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir, { withFileTypes: true })
          .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), `${base}/${e.name}`) : [`${base}/${e.name}`]))
      : [];
  return {
    name: 'public-images',
    resolveId: (src) => (src === id ? '\0' + id : null),
    load(src) {
      if (src !== '\0' + id) return null;
      const files = walk(path.resolve(__dirname, 'public/images'), '/images');
      return `export default new Set(${JSON.stringify(files)});`;
    },
  };
}

/**
 * WhatsApp / Facebook link previews need ABSOLUTE URLs for og:image.
 * The site URL is resolved at build time from (first match wins):
 *   1. SITE_URL env var            e.g. SITE_URL=https://pavan-weds-shalini.vercel.app
 *   2. Vercel production domain    (VERCEL_PROJECT_PRODUCTION_URL, set automatically on Vercel)
 *   3. Vercel deployment URL       (VERCEL_URL)
 * Falls back to relative paths for local dev.
 */
function resolveSiteUrl() {
  const raw =
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    '';
  if (!raw) return '';
  const withProto = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  return withProto.replace(/\/+$/, '');
}

function siteUrlPlugin() {
  const siteUrl = resolveSiteUrl();
  return {
    name: 'inject-site-url',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', siteUrl);
    },
  };
}

export default defineConfig({
  plugins: [react(), siteUrlPlugin(), publicImagesPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
