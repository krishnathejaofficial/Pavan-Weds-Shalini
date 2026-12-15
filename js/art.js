/* Renders roses, marigolds, petals and festival scenes ONCE to images (no per-frame drawing). */
window.Art = (function () {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  const PAL = {
    red:   { a: '#b3162f', b: '#5e0b1c', c: '#e9546d' },
    pink:  { a: '#e57a96', b: '#a73457', c: '#ffc2d1' },
    wine:  { a: '#8c2339', b: '#3f0a17', c: '#c4506a' },
    blush: { a: '#f3b6c1', b: '#c9667f', c: '#fff0f2' }
  };
  function rose(px, pal, leaves) {
    const c = mk(px), x = c.getContext('2d'), m = px / 2, R = px * 0.4;
    if (leaves) for (let i = 0; i < 6; i++) {
      x.save(); x.translate(m, m); x.rotate(i * 1.05 + 0.3);
      const g = x.createLinearGradient(0, 0, 0, -R * 1.2); g.addColorStop(0, '#1d4727'); g.addColorStop(1, '#5a9a4c');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(R * .5, -R * .65, 0, -R * 1.22); x.quadraticCurveTo(-R * .5, -R * .65, 0, 0); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = px * .004; x.beginPath(); x.moveTo(0, -R * .1); x.lineTo(0, -R * 1.1); x.stroke(); x.restore();
    }
    x.shadowColor = 'rgba(40,0,10,.35)'; x.shadowBlur = px * .025;
    for (let L = 0; L < 8; L++) {
      const n = L < 2 ? 7 : L < 5 ? 6 : 5, r = R * (1 - L * .105), a0 = L * .8;
      for (let i = 0; i < n; i++) {
        x.save(); x.translate(m, m); x.rotate(a0 + i * 6.2832 / n);
        const g = x.createRadialGradient(0, -r * .55, r * .05, 0, -r * .45, r * .95);
        g.addColorStop(0, pal.c); g.addColorStop(.55, pal.a); g.addColorStop(1, pal.b);
        x.fillStyle = g; x.beginPath(); x.moveTo(0, -r * .1);
        x.bezierCurveTo(-r * .9, -r * .15, -r * .82, -r * 1.05, 0, -r);
        x.bezierCurveTo(r * .82, -r * 1.05, r * .9, -r * .15, 0, -r * .1); x.fill();
        x.strokeStyle = 'rgba(60,0,15,.22)'; x.lineWidth = px * .004; x.stroke(); x.restore();
      }
    }
    x.shadowColor = 'transparent'; x.strokeStyle = pal.b; x.lineWidth = px * .011; x.beginPath();
    for (let t = 0; t < 13; t += .2) { const rr = t * R * .011 * 1.1; x.lineTo(m + Math.cos(t) * rr, m + Math.sin(t) * rr); } x.stroke();
    return c;
  }
  // soft = draw tiny and let the browser upscale -> blur without CSS filters
  const url = (c, soft) => {
    if (!soft) return c.toDataURL('image/png');
    const s = mk(Math.max(24, Math.round(c.width / soft))); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); return s.toDataURL('image/png');
  };
  function marigold(px) {
    const c = mk(px), x = c.getContext('2d'), m = px / 2;
    [[1, '#f08a12', 16], [.72, '#ffb21e', 14], [.46, '#ffd048', 11]].forEach(([k, col, n]) => {
      for (let i = 0; i < n; i++) {
        x.save(); x.translate(m, m); x.rotate(i * 6.2832 / n + k);
        const g = x.createRadialGradient(0, -m * k * .5, 1, 0, -m * k * .5, m * k * .6); g.addColorStop(0, '#fff0a0'); g.addColorStop(1, col);
        x.fillStyle = g; x.beginPath(); x.ellipse(0, -m * k * .55, m * .2 * (k + .3), m * k * .45, 0, 0, 7); x.fill(); x.restore();
      }
    });
    x.fillStyle = '#b4550a'; x.beginPath(); x.arc(m, m, px * .07, 0, 7); x.fill(); return c;
  }
  function strand() { // tile for a hanging marigold string
    const w = 34, h = 36, c = mk(w, h), x = c.getContext('2d');
    x.strokeStyle = '#a8742a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke();
    x.fillStyle = '#3f8a3c'; x.beginPath(); x.ellipse(w / 2 + 9, 8, 5, 2.4, .6, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2 - 9, 8, 5, 2.4, -.6, 0, 7); x.fill();
    x.drawImage(marigold(64), w / 2 - 13, 10, 26, 26); return c;
  }
  function petal(col) { const c = mk(28), x = c.getContext('2d'); x.translate(14, 14);
    const g = x.createRadialGradient(0, -4, 1, 0, 0, 13); g.addColorStop(0, '#fff'); g.addColorStop(.4, col); g.addColorStop(1, '#8c2339');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -12); x.bezierCurveTo(12, -8, 10, 10, 0, 12); x.bezierCurveTo(-10, 10, -12, -8, 0, -12); x.fill(); return c; }

  // ---- festival scenes (SVG -> data URI, shown blurred by CSS once) ----
  const svg = (bg1, bg2, body) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="300" height="400" fill="url(#b)"/>${body}</svg>`);
  const dots = (n, col, f) => Array.from({ length: n }, (_, i) => f(i, col)).join('');
  const SC = {
    mandap: () => svg('#2b0a16', '#a8501c',
      `<path d="M40 150 L150 70 L260 150 Z" fill="#d4a73c"/><rect x="55" y="150" width="14" height="170" fill="#e6c36a"/><rect x="231" y="150" width="14" height="170" fill="#e6c36a"/><rect x="95" y="150" width="10" height="170" fill="#c9962e"/><rect x="195" y="150" width="10" height="170" fill="#c9962e"/>` +
      dots(14, '#ff7a1a', i => `<circle cx="${42 + i * 17}" cy="${158 + (i % 2) * 6}" r="7" fill="#ff9d2e"/>`) +
      `<ellipse cx="150" cy="320" rx="48" ry="12" fill="#3a1208"/><path d="M150 230 C120 280 130 305 150 312 C170 305 180 280 150 230Z" fill="#ff6a00"/><path d="M150 262 C136 288 142 304 150 308 C158 304 164 288 150 262Z" fill="#ffd24a"/>`),
    reception: () => svg('#3a0d1a', '#7a2236',
      dots(7, '', i => `<line x1="${25 + i * 42}" y1="0" x2="${25 + i * 42}" y2="${60 + (i % 3) * 30}" stroke="#d4a73c" stroke-width="2"/><circle cx="${25 + i * 42}" cy="${70 + (i % 3) * 30}" r="13" fill="#ffd36b"/>`) +
      `<path d="M40 400 V210 Q150 90 260 210 V400" fill="none" stroke="#d4a73c" stroke-width="6"/><path d="M75 400 V235 Q150 140 225 235 V400" fill="none" stroke="#e8d3a0" stroke-width="3"/>` + dots(18, '', i => `<circle cx="${(i * 97) % 300}" cy="${(i * 61) % 400}" r="3" fill="#ffe8a8"/>`)),
    haldi: () => svg('#f6d34a', '#e08a12', dots(26, '', i => `<circle cx="${(i * 71) % 300}" cy="${(i * 53) % 400}" r="${16 + i % 4 * 6}" fill="${i % 2 ? '#ff9f1c' : '#ffcf3f'}" opacity=".85"/>`)),
    sangeet: () => svg('#3a1250', '#c2397a',
      `<g fill="#ffe3f0"><circle cx="105" cy="170" r="16"/><path d="M105 188 L70 320 L140 320Z"/><path d="M95 200 L55 160 M115 200 L150 140" stroke="#ffe3f0" stroke-width="7" stroke-linecap="round"/><circle cx="195" cy="180" r="16"/><path d="M195 198 L160 330 L230 330Z"/><path d="M185 210 L150 250 M205 210 L245 150" stroke="#ffe3f0" stroke-width="7" stroke-linecap="round"/></g>` + dots(16, '', i => `<circle cx="${(i * 83) % 300}" cy="${(i * 47) % 130}" r="5" fill="#ffd36b"/>`)),
    mehendi: () => svg('#f1dcc0', '#b8763a',
      `<path d="M110 360 L100 230 Q90 170 110 160 L112 200 L120 120 Q128 105 136 120 L138 190 L150 100 Q160 88 168 102 L166 190 L182 120 Q192 110 198 124 L188 220 Q230 210 232 260 Q226 330 190 360Z" fill="#e8b98a"/>` +
      dots(22, '', i => `<circle cx="${112 + (i * 17) % 90}" cy="${200 + (i * 29) % 120}" r="${2 + i % 3}" fill="#5a2a0c"/>`) + `<path d="M120 250 q30 -30 60 0 q-30 30 -60 0" fill="none" stroke="#5a2a0c" stroke-width="3"/>`)
  };
  return { PAL, rose, url, marigold, strand, petal, scene: k => SC[k](), mk };
})();
