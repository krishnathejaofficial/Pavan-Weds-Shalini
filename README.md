# Pavan Krishna & Shalini — Wedding Invitation

Mobile-first, static website (no build step, no dependencies).

## Run locally (VS Code)
1. Open this folder in VS Code.
2. Install the **Live Server** extension → right-click `index.html` → *Open with Live Server*.
   (Opening index.html by double-click also works, but music/fonts load best from a server.)

## Deploy
1. `git init && git add . && git commit -m "wedding invite"`, push to a new GitHub repo.
2. Vercel → *Add New Project* → import the repo → Framework preset **Other** → Deploy. No settings needed.

## Edit your details
- `js/config.js` – dates/times, address, maps link, WhatsApp RSVP number, festivity cards (`on:true/false`), photo order.
- `js/i18n.js` – every text in English / Tenglish / Telugu / Tamil / Hindi (please proof-read names & translations).
- Replace `assets/music/song.mp3` or `assets/photos/*.jpg` to change media (keep file names).
- Personalised link: `https://your-site.vercel.app/?to=Ramesh%20Garu` shows "Invitation for Ramesh Garu" on the cover.

## Notes
- **Music autoplay:** iPhone & Android do not allow sound before a touch. The music starts the instant the guest taps the book (that tap is the permission), fades in, and loops. Play/pause button is top-left.
- Dates: Reception Thu 25 Feb 2027, 6:00 PM · Pheras Fri 26 Feb 2027, 5:00 AM (IST). Change in `config.js` if needed.
