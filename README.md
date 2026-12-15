# Pavan Krishna & Shalini — Royal Wedding Invitation (React + Vite)

Luxury, mobile-first React.js wedding invitation built with **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Lucide Icons**, and a custom **60fps Canvas Particle Engine**.

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
```

## Deploy to Vercel
Push to GitHub and import the repo in Vercel (`Framework Preset: Vite` is auto-detected, `npm run build` → `dist`).

## Customize Content & Media
- **Dates, Venue, Events & Photos**: `src/data/weddingConfig.js`
- **All 5 Languages (`en`, `tg`, `te`, `ta`, `hi`)**: `src/data/translations.js`
- **Couple Photos**: Replace `public/assets/photos/p1.jpg` – `p8.jpg`
- **Background Music**: Replace `public/assets/music/song.mp3`
- **Bespoke Artwork**: Replace files in `public/images/` (see `IMAGE_PROMPTS.md` for ChatGPT prompts and exact filenames)
- **Personalized Guest Invite URL**: `https://your-site.vercel.app/?to=Ramesh%20Garu`
