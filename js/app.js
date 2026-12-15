(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], W = window.WED;
const wait = ms => new Promise(r => setTimeout(r, ms));
let lang = 'en'; try { lang = localStorage.getItem('wl') || 'en'; if (!window.I18N[lang]) lang = 'en'; } catch (e) {}
const T = k => (I18N[lang][k] ?? I18N.en[k]);
const fmt = (d, o) => { const dt = new Date(d); try { return new Intl.DateTimeFormat(LOC[lang], { timeZone: 'Asia/Kolkata', ...o }).format(dt); } catch (e) { return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(dt); } };
const tm = d => fmt(d, { hour: 'numeric', minute: '2-digit', hour12: true });
history.scrollRestoration = 'manual'; scrollTo(0, 0);

/* ============ ART (rendered once) ============ */
const R = {};
function buildArt() {
  const P = Art.PAL;
  ['red', 'pink', 'wine', 'blush'].forEach(k => R[k] = Art.url(Art.rose(300, P[k], false)));
  R.redL = Art.url(Art.rose(320, P.red, true)); R.pinkL = Art.url(Art.rose(320, P.pink, true)); R.wineL = Art.url(Art.rose(320, P.wine, true));
  R.redS = Art.url(Art.rose(300, P.red, true), 5); R.pinkS = Art.url(Art.rose(300, P.pink, true), 5);
  R.redB = Art.url(Art.rose(300, P.red, true), 9); R.pinkB = Art.url(Art.rose(300, P.pink, true), 9); R.wineB = Art.url(Art.rose(300, P.wine, true), 9);
  R.strand = Art.strand().toDataURL();
  $$('[data-rose]').forEach(i => i.src = R[i.dataset.rose]);
  const lay = (id, list) => { const box = $(id); list.forEach(([k, w, css, f]) => { const i = new Image(); i.src = R[k]; i.alt = ''; i.style.cssText = `width:${w}px;${css};animation:fl ${6 + f * 2}s ease-in-out infinite alternate`; i.dataset.f = f; box.appendChild(i); }); };
  lay('#rBack', [['pinkS', 130, 'left:-26px;top:9%', 1], ['redS', 110, 'right:-18px;top:6%', 1.4], ['pinkS', 150, 'right:-34px;top:62%', 1.2], ['redS', 120, 'left:-30px;top:70%', 1.6]]);
  lay('#rFront', [['redB', 260, 'left:-110px;top:-70px', 3], ['pinkB', 230, 'right:-100px;bottom:-60px', 3.4], ['wineB', 190, 'left:-90px;bottom:-40px', 2.6], ['pinkB', 170, 'right:-70px;top:-40px', 2.2]]);
  const st = document.createElement('style'); st.textContent = '@keyframes fl{to{translate:0 14px}}'; document.head.appendChild(st);
}

/* ============ LOADER ============ */
const au = new Audio(); au.loop = true; au.preload = 'auto'; au.setAttribute('playsinline', ''); au.setAttribute('webkit-playsinline', '');
async function boot() {
  await wait(40); buildArt();
  $('#hImg').src = W.heroPhoto;
  const g = new URLSearchParams(location.search).get('to'); if (g) $('#guest').textContent = T('for') + ' ' + g.slice(0, 40);
  let n = 0, total = 0; const pct = $('#pct');
  const track = p => { total++; p.then(() => 0, () => 0).then(() => { n++; pct.textContent = Math.round(n / total * 100) + '%'; }); return p; };
  const imgs = [...new Set([W.heroPhoto, ...W.photos.map(p => p.src)])].map(s => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; if (i.decode) i.decode().then(r, r); }));
  const fonts = ['400 20px "Playfair Display"', '600 20px "Playfair Display"', 'italic 400 20px "Playfair Display"', '400 14px Montserrat', '500 14px Montserrat'].map(f => document.fonts ? document.fonts.load(f) : Promise.resolve());
  const song = fetch(W.song).then(r => r.blob()).then(b => { au.src = URL.createObjectURL(b); }).catch(() => { au.src = W.song; });
  [...imgs, ...fonts, song].forEach(track);
  await Promise.race([Promise.all([...imgs, ...fonts, song].map(p => p.catch(() => 0))), wait(16000)]);
  applyLang(true); $('#loader').hidden = true; $('#scene').hidden = false;
  $('#book').addEventListener('click', openBook); $('#book').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openBook(); });
  $('#intro').addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; $$('#intro .rl img').forEach(i => i.style.transform = `translate3d(${x * i.dataset.f * -22}px,${y * i.dataset.f * -22}px,0)`); }, { passive: true });
}

/* ============ MUSIC ============ */
let actx, gain, playing = false, fi, pt;
function fadeTo(v, s) {
  if (gain) { const t = actx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + s); return; }
  clearInterval(fi); const a = au.volume, t0 = performance.now();
  fi = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (s * 1000)); try { au.volume = a + (v - a) * k; } catch (e) {} if (k >= 1) clearInterval(fi); }, 60);
}
function ui() { $('#ctl').classList.toggle('paused', !playing); }
function startMusic() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && !actx) { actx = new AC(); gain = actx.createGain(); gain.gain.value = 0; actx.createMediaElementSource(au).connect(gain); gain.connect(actx.destination); }
    if (actx) actx.resume();
  } catch (e) { actx = gain = null; }
  if (!gain) { try { au.volume = 0; } catch (e) {} }
  const p = au.play();
  (p && p.then ? p : Promise.resolve()).then(() => { playing = true; fadeTo(W.musicVolume, 4); ui(); }).catch(() => {
    playing = false; ui(); const retry = () => { startMusic(); }; addEventListener('touchend', retry, { once: true }); addEventListener('click', retry, { once: true });
  });
}
function toggleMusic() {
  clearTimeout(pt);
  if (playing) { playing = false; fadeTo(0, .8); pt = setTimeout(() => au.pause(), 850); }
  else { if (actx) actx.resume(); au.play().catch(() => {}); playing = true; fadeTo(W.musicVolume, 1.5); }
  ui();
}
let wasP = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { wasP = playing; if (playing) au.pause(); }
  else if (wasP) { if (actx) actx.resume(); au.play().catch(() => {}); }
});

/* ============ PETALS / CONFETTI (one canvas, runs only when needed) ============ */
const pc = $('#pc'), px = pc.getContext('2d'); let PS = [], pRun = false, spr = [], DPR = Math.min(devicePixelRatio || 1, 1.5);
function sizeC() { pc.width = innerWidth * DPR; pc.height = innerHeight * DPR; }
addEventListener('resize', () => { sizeC(); setZoom(); }); sizeC();
function spawn(n, o) {
  if (!spr.length) spr = ['#ff9bb0', '#e5516e', '#ffc2d1', '#d4a73c'].map(c => Art.petal(c));
  const conf = ['#d4a73c', '#b3162f', '#fff', '#f08a12', '#e57a96'];
  for (let i = 0; i < n; i++) {
    const c = o.conf && Math.random() < .55;
    PS.push({ x: o.x ?? Math.random() * innerWidth, y: o.y ?? -20 - Math.random() * 60, vx: o.burst ? (Math.random() - .5) * 11 : (Math.random() - .5) * 1.2, vy: o.burst ? -Math.random() * 11 - 3 : 1.2 + Math.random() * 1.6, g: o.burst ? .28 : .015, r: Math.random() * 6, vr: (Math.random() - .5) * .16, s: c ? 5 + Math.random() * 5 : 12 + Math.random() * 12, c, col: c ? conf[i % 5] : 0, sp: spr[i % 4], ph: Math.random() * 6 });
  }
  if (!pRun) { pRun = true; requestAnimationFrame(loop); }
}
function loop() {
  px.setTransform(DPR, 0, 0, DPR, 0, 0); px.clearRect(0, 0, innerWidth, innerHeight);
  PS = PS.filter(p => p.y < innerHeight + 30);
  for (const p of PS) {
    p.vy += p.g; p.x += p.vx + Math.sin(p.ph += .05) * (p.c ? .3 : .8); p.y += p.vy; p.r += p.vr; if (p.vy > 4 && p.g > .1) p.vy = 4; p.vx *= .995;
    px.save(); px.translate(p.x, p.y); px.rotate(p.r);
    if (p.c) { px.fillStyle = p.col; px.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); } else px.drawImage(p.sp, -p.s / 2, -p.s / 2, p.s, p.s);
    px.restore();
  }
  if (PS.length && !document.hidden) requestAnimationFrame(loop); else { pRun = false; px.clearRect(0, 0, innerWidth, innerHeight); }
}
const rain = async n => { for (let i = 0; i < 8; i++) { spawn(n / 8, {}); await wait(350); } };

/* ============ OPEN BOOK ============ */
let opened = false;
function setZoom() { const b = $('#book'); if (!b) return; $('#intro').style.setProperty('--zs', (Math.max(innerWidth / b.offsetWidth, innerHeight / b.offsetHeight) * 1.1).toFixed(2)); }
function openBook() {
  if (opened) return; opened = true; startMusic();
  const it = $('#intro'); it.classList.add('open'); rain(70);
  setTimeout(() => { setZoom(); it.classList.add('zoom'); }, 1500);
  setTimeout(() => { document.body.classList.remove('lock'); scrollTo(0, 0); buildFx(); $('#ctl').hidden = false; ui(); it.classList.add('out'); heroRun(); }, 3100);
  setTimeout(() => it.remove(), 4200);
}

/* ============ FIXED ROSES + MARIGOLDS (parallax) ============ */
const FX = [], MS = []; let lastY = 0, run = false;
function buildFx() {
  const box = $('#fx');
  [['redL', 150, 'left:-48px;top:74px', 1, 0], ['pinkL', 118, 'right:-40px;top:112px', -1.3, .3], ['wineL', 104, 'left:-36px;top:46%', .8, .6], ['redL', 126, 'right:-50px;top:50%', -.9, .9],
   ['pinkL', 150, 'left:-52px;bottom:-36px', 1.2, .4], ['redL', 172, 'right:-62px;bottom:-46px', -1, .1], ['pinkL', 92, 'left:34%;bottom:-54px', .6, .7]].forEach(([k, w, css, par, d], i) => {
    const o = document.createElement('div'); o.className = 'fr'; o.style.cssText = `width:${w}px;${css};--d:${d}s;transform:rotate(${i * 37}deg)`;
    o.innerHTML = '<div class="sw"><img alt=""></div>'; const im = o.querySelector('img'); im.src = R[k]; box.appendChild(o); FX.push({ im, par, ph: i * 1.7 });
  });
  const mg = $('#mg');
  [[5, 70], [21, 112], [37, 62], [54, 128], [71, 86], [90, 104]].forEach(([x, h], i) => {
    const s = document.createElement('div'); s.className = 'ms'; s.style.cssText = `left:${x}%;height:${h}px`; s.innerHTML = `<i style="background-image:url(${R.strand});animation-delay:-${i * .7}s"></i>`; mg.appendChild(s); MS.push({ el: s, a: 0, v: 0, k: 1 + (i % 3) * .25 });
  });
  addEventListener('scroll', wake, { passive: true }); wake();
}
function wake() { if (!run && !document.hidden) { run = true; requestAnimationFrame(tick); } }
function tick() {
  const y = scrollY, dv = y - lastY; lastY = y; let moving = Math.abs(dv) > .2;
  FX.forEach(f => f.im.style.transform = `translate3d(${Math.cos(y * .003 + f.ph) * 10 * f.par}px,${Math.sin(y * .004 + f.ph) * 22 * f.par}px,0) rotate(${y * .03 * f.par}deg)`);
  MS.forEach(m => { m.v += -dv * .012 * m.k - m.a * .05; m.v *= .93; m.a += m.v; m.a = Math.max(-28, Math.min(28, m.a)); m.el.style.transform = `rotate(${m.a.toFixed(2)}deg)`; if (Math.abs(m.a) > .05 || Math.abs(m.v) > .05) moving = true; });
  if (moving) requestAnimationFrame(tick); else run = false;
}

/* ============ HERO ============ */
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const graphs = s => seg ? [...seg.segment(s)].map(x => x.segment) : Array.from(s);
let heroDone = false, ht = 0;
function setName(el, text) {
  el.setAttribute('aria-label', text); el.innerHTML = '';
  text.split(' ').forEach((w, wi, a) => { const ws = document.createElement('span'); ws.style.cssText = 'display:inline-block;white-space:nowrap'; graphs(w).forEach(g => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = g; ws.appendChild(c); }); el.appendChild(ws); if (wi < a.length - 1) el.appendChild(document.createTextNode(' ')); });
}
async function typeEl(el, text, ms, ok) { setName(el, text); for (const c of el.querySelectorAll('.ch')) { if (!ok()) return; c.classList.add('on'); await wait(ms); } }
async function heroRun() {
  const tok = ++ht, ok = () => tok === ht;
  $('#h1').classList.add('in'); await wait(800); if (!ok()) return;
  await typeEl($('#gN'), T('gname'), 60, ok); if (!ok()) return;
  $('#h2').classList.add('in'); await wait(600); $('#h3').classList.add('in'); await wait(500); if (!ok()) return;
  await typeEl($('#bN'), T('bname'), 60, ok); if (!ok()) return;
  $('#h4').classList.add('in'); await wait(600); $('#h5').classList.add('in'); await wait(700); $('#h6').classList.add('in'); heroDone = true;
}
function heroStatic() { ht++; ['gN', 'bN'].forEach((id, i) => { setName($('#' + id), T(i ? 'bname' : 'gname')); $$('#' + id + ' .ch').forEach(c => { c.style.animation = 'none'; c.style.opacity = 1; c.classList.add('on'); }); }); }

/* ============ SAVE THE DATE: pull-to-reveal ============ */
const scr = $('#scr'), roll = $('#roll'); let sp = 0, drag = null, sdone = false;
const setP = v => { sp = Math.max(0, Math.min(1, v)); scr.style.setProperty('--p', sp.toFixed(4)); };
function animP(to) {
  const a = sp, t0 = performance.now(), d = 900 * Math.abs(to - a) + 200;
  (function f(t) { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); setP(a + (to - a) * e); if (k < 1) requestAnimationFrame(f); else if (to === 1) reveal(); else scr.classList.remove('touched'); })(t0);
}
function reveal() {
  if (sdone) return; sdone = true; scr.classList.add('done');
  const r = $('#paper').getBoundingClientRect(); spawn(90, { x: r.left + r.width / 2, y: r.top + r.height * .45, burst: true, conf: true });
}
roll.addEventListener('pointerdown', e => { if (sdone) return; drag = { y: e.clientY, p0: sp, m: false }; roll.setPointerCapture(e.pointerId); scr.classList.add('touched'); });
roll.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - drag.y; if (Math.abs(dy) > 6) drag.m = true; setP(drag.p0 + dy / ($('#paper').offsetHeight * .85)); });
const rel = () => { if (!drag) return; const d = drag; drag = null; animP(!d.m || sp > .4 ? 1 : 0); };
roll.addEventListener('pointerup', rel); roll.addEventListener('pointercancel', rel);

/* countdown */
let stdOn = false; const pad = n => String(n).padStart(2, '0');
function cd() {
  let s = Math.max(0, Math.floor((new Date(W.start) - Date.now()) / 1000));
  $('#cD').textContent = Math.floor(s / 86400); $('#cH').textContent = pad(Math.floor(s % 86400 / 3600)); $('#cM').textContent = pad(Math.floor(s % 3600 / 60)); $('#cS').textContent = pad(s % 60);
}
cd(); setInterval(() => { if (stdOn) cd(); }, 1000);

/* calendar (.ics) */
const z = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
$('#calBtn').addEventListener('click', () => {
  const ev = (id, t, s, h, loc) => `BEGIN:VEVENT\r\nUID:${id}@pavan-shalini-wedding\r\nDTSTAMP:${z(Date.now())}\r\nDTSTART:${z(s)}\r\nDTEND:${z(new Date(s).getTime() + h * 36e5)}\r\nSUMMARY:${t}\r\nLOCATION:${loc.replace(/,/g, '\\,')}\r\nEND:VEVENT\r\n`;
  const ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Wedding//EN\r\n' + ev('rc', 'Reception - Pavan & Shalini', W.reception, 4, 'Madharapakkam') + ev('ph', 'Wedding (Pheras) - Pavan & Shalini', W.start, 3, W.address) + 'END:VCALENDAR';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'Pavan-Shalini-Wedding.ics'; document.body.appendChild(a); a.click(); a.remove();
});

/* ============ CAROUSEL ============ */
function Carousel(root, dotsEl, auto) {
  const els = [...root.children], n = els.length; let i = 0, dir = 1, sx = null, last = 0, on = false;
  dotsEl.innerHTML = ''; const dots = els.map(() => dotsEl.appendChild(document.createElement('i')));
  function lay() {
    els.forEach((el, k) => {
      let o = k - i; if (o > n / 2) o -= n; else if (o < -n / 2) o += n; if (Math.abs(o) === n / 2) o = dir * n / 2; const a = Math.abs(o);
      el.dataset.o = o; el.style.transform = `translateX(${o * 64}%) translateZ(${-a * 130}px) rotateY(${-o * 30}deg) scale(${1 - a * .1})`;
      el.style.zIndex = 10 - Math.round(a); el.style.opacity = a > 1.6 ? 0 : 1; el.style.visibility = a > 2.2 ? 'hidden' : 'visible'; el.classList.toggle('n', a > .5);
    });
    dots.forEach((d, k) => d.classList.toggle('a', k === i));
  }
  const go = d => { dir = d; i = (i + d + n) % n; last = Date.now(); lay(); };
  root.addEventListener('pointerdown', e => { sx = e.clientX; });
  root.addEventListener('pointerup', e => {
    if (sx == null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 35) go(dx < 0 ? 1 : -1); else { const it = e.target.closest('.it'); if (it && +it.dataset.o) go(+it.dataset.o > 0 ? 1 : -1); }
  });
  root.addEventListener('pointercancel', () => { sx = null; });
  if (n > 1) setInterval(() => { if (auto && root.closest('.sec').classList.contains('on') && Date.now() - last > 6000 && !document.hidden) { dir = 1; i = (i + 1) % n; lay(); } }, 4500);
  lay(); return { go };
}
const fEv = W.events.filter(e => e.on);
const crF = $('#crF'), crS = $('#crS');
fEv.forEach(e => { const d = document.createElement('div'); d.className = 'it fc'; d.dataset.id = e.id; crF.appendChild(d); });
W.photos.forEach(p => { const d = document.createElement('div'); d.className = 'it ph2'; d.innerHTML = `<img src="${p.src}" alt="" style="object-position:${p.pos}" draggable="false"><p></p>`; crS.appendChild(d); });
function renderFest() {
  fEv.forEach((e, k) => {
    crF.children[k].innerHTML = `<div class="sc" style="background-image:url('${Art.scene(e.scene)}')"></div><div class="sh"></div><div class="tx"><div class="ic">${e.icon}</div><h3>${T('e_' + e.id)}</h3><p class="dy">${fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p><p class="tm2">${tm(e.date)}</p><p class="pl">${e.place}</p><div class="dr"><s style="background:${e.swatch}"></s><span><b>${T('dress')}</b> · ${T('d_' + e.id)}</span></div></div>`;
  });
  [...crS.children].forEach((c, k) => c.querySelector('p').textContent = T('cap')[k] || '');
}

/* ============ LANGUAGE ============ */
function applyLang(first) {
  document.documentElement.lang = { en: 'en', tg: 'te-Latn', te: 'te', ta: 'ta', hi: 'hi' }[lang];
  $$('[data-i]').forEach(e => e.textContent = T(e.dataset.i));
  if (!first && opened) { heroStatic(); ['h1','h2','h3','h4','h5','h6'].forEach(id => $('#' + id).classList.add('in')); heroDone = true; }
  const s = W.start; $('#sWd').textContent = fmt(s, { weekday: 'long' }); $('#sDay').textContent = fmt(s, { day: 'numeric' }); $('#sMo').textContent = fmt(s, { month: 'long', year: 'numeric' }); $('#sTm').textContent = tm(s);
  $('#rDate').textContent = fmt(W.reception, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); $('#rTime').textContent = tm(W.reception) + ' ' + T('onw');
  renderFest(); $('#lbtn').textContent = { en: 'EN', tg: 'Tg', te: 'తె', ta: 'த', hi: 'हि' }[lang];
  $$('#lmenu li').forEach(li => li.classList.toggle('a', li.dataset.l === lang));
  const g = new URLSearchParams(location.search).get('to'); if (g) $('#guest').textContent = T('for') + ' ' + g.slice(0, 40);
  try { localStorage.setItem('wl', lang); } catch (e) {}
}
Object.entries(LANGS).forEach(([k, v]) => { const li = document.createElement('li'); li.dataset.l = k; li.textContent = v; $('#lmenu').appendChild(li); });
$('#lbtn').addEventListener('click', e => { e.stopPropagation(); $('.lang').classList.toggle('o'); });
$('#lmenu').addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; lang = li.dataset.l; $('.lang').classList.remove('o'); applyLang(); });
document.addEventListener('click', () => $('.lang').classList.remove('o'));
$('#mus').addEventListener('click', toggleMusic);

/* ============ MISC ============ */
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('s'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('s'), 2200); };
$('#mapA').href = $('#dirBtn').href = W.mapsUrl; $('#addr').textContent = W.address;
$('#cpBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(W.address); } catch (e) { const t = document.createElement('textarea'); t.value = W.address; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e2) {} t.remove(); }
  toast(T('copied'));
});
$('#shBtn').addEventListener('click', async () => {
  const url = location.href.split('?')[0], data = { title: 'Pavan & Shalini — Wedding Invitation', text: 'You are warmly invited to our wedding.', url };
  if (navigator.share) { try { await navigator.share(data); } catch (e) {} } else { try { await navigator.clipboard.writeText(url); } catch (e) {} toast(T('shared')); }
});
if (W.whatsapp) { const a = $('#rsvpBtn'); a.hidden = false; a.href = `https://wa.me/${W.whatsapp}?text=${encodeURIComponent('Hello! I will attend Pavan & Shalini’s wedding.')}`; }
const sk = $('#spk'); for (let i = 0; i < 16; i++) { const s = document.createElement('i'); s.style.cssText = `left:${6 + Math.random() * 88}%;top:${6 + Math.random() * 88}%;animation-delay:${(Math.random() * 3).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 2).toFixed(2)}s;width:${5 + Math.random() * 7}px;height:${5 + Math.random() * 7}px`; sk.appendChild(s); }
Carousel(crF, $('#dF'), false); Carousel(crS, $('#dS'), true);

/* visibility: pause off-screen animations + blur-in reveals */
const sio = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('on', e.isIntersecting); if (e.target.id === 'std') stdOn = e.isIntersecting; }), { rootMargin: '10% 0px' });
$$('.sec').forEach(s => sio.observe(s));
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .2 });
$$('.rv').forEach(r => rio.observe(r));

boot();
})();
