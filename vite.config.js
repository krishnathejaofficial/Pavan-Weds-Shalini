import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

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
  plugins: [react(), siteUrlPlugin()],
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
