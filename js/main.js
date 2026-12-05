import { createScene } from './scene.js';
import { BUSINESS, SERVICES, CAMERA_TYPES, PLACES, ACCESSORIES, PROCESS, CLIENTS, CHARTS, REFERENCES, HI } from './data.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const coarse = matchMedia('(pointer: coarse)').matches;
const mobile = matchMedia('(max-width: 760px)').matches || coarse;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => Math.round(n).toLocaleString('en-IN');

// ── i18n: English comes from the HTML itself; Hindi from data.js ──
const EN = {
  'places.kicker': '04 · Where we install', 'places.typical': 'cameras, typically',
  'mp.yes': 'Clear', 'mp.maybe': 'A bit blurry', 'mp.no': 'Not readable',
  'contact.soon': 'Coming soon', 'ref.customer': 'Our customer', 'ref.client': 'Our client', 'ref.call': 'Call', 'ch.customers': 'customers',
  'form.err.name': 'Enter your name', 'form.err.phone': 'Enter a 10-digit mobile number',
  'form.pending': 'Thanks! Once the WhatsApp number is added, this form will send your message straight to WhatsApp.',
  'plan.added': 'Plan added to the form below.', 'contact.chat': 'Chat on WhatsApp', 'form.opened': 'Opening WhatsApp with your message…', 'mix.dome': 'dome', 'mix.bullet': 'bullet', 'mix.ptz': 'PTZ',
  'ch.amc': 'AMC visits', 'ch.repair': 'Repair calls', 'ch.share': 'Share', 'ch.year': 'Year', 'ch.month': 'Month', 'ch.count': 'Count', 'ch.chart': 'Chart',
};
const HI_JS = {
  'mp.yes': 'साफ़', 'mp.maybe': 'थोड़ा धुंधला', 'mp.no': 'नहीं पढ़ सकते', 'places.kicker': '04 · कहाँ लगाते हैं', 'places.typical': 'कैमरे, आम तौर पर',
  'ch.customers': 'ग्राहक', 'plan.added': 'प्लान नीचे फ़ॉर्म में जोड़ दिया गया।', 'contact.chat': 'WhatsApp पर चैट करें', 'form.opened': 'आपके मैसेज के साथ WhatsApp खुल रहा है…', 'mix.dome': 'डोम', 'mix.bullet': 'बुलेट', 'mix.ptz': 'PTZ',
  'ch.amc': 'AMC विज़िट', 'ch.repair': 'रिपेयर कॉल', 'ch.share': 'हिस्सा', 'ch.year': 'साल', 'ch.month': 'महीना', 'ch.count': 'गिनती',
};
const CH_HI = { Intro: 'शुरुआत', About: 'हमारे बारे में', Services: 'सर्विस', Cameras: 'कैमरे', Homes: 'घर', Shops: 'दुकान', Offices: 'ऑफ़िस', Factories: 'फ़ैक्ट्री', Accessories: 'एक्सेसरीज़', Numbers: 'आँकड़े', Plan: 'प्लान', 'How we work': 'काम का तरीका', Reviews: 'रिव्यू', Contact: 'संपर्क' };
$$('[data-i18n]').forEach((el) => { const k = el.dataset.i18n; if (!(k in EN)) EN[k] = el.innerHTML; });
let lang = localStorage.getItem('vss-lang') === 'hi' ? 'hi' : 'en';
const t = (k) => (lang === 'hi' ? (HI[k] ?? HI_JS[k]) : null) ?? EN[k] ?? k;
const L = (o) => o[lang] ?? o.en;

// ── Icons ──
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  install: svg('<path d="M3 8h11l3 2.5v2L14 15H3z"/><path d="M17 11.5h3.5"/><path d="M7 15v4.5h5"/><circle cx="7.5" cy="11.5" r="1.6"/>'),
  repair: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
  amc: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15.5 2 2 4-4"/>'),
  parts: svg('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
  dc: svg('<rect x="5" y="3" width="14" height="10" rx="2"/><path d="M12 13v4a3 3 0 0 0 3 3h4"/><path d="m12.5 5.5-2 3h3l-2 3"/>'),
  bnc: svg('<circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5"/>'),
  hdmi: svg('<path d="M3 8h18v5l-3 3H6l-3-3z"/><path d="M7 11.5h10"/>'),
  cable: svg('<circle cx="10" cy="12" r="7"/><circle cx="10" cy="12" r="3"/><path d="M17 12h4v7"/>'),
  poe: svg('<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M5.5 11h2v2.5h-2zM9.5 11h2v2.5h-2zM13.5 11h2v2.5h-2z"/><path d="m19.5 10-1.5 2h2l-1.5 2"/>'),
  monitor: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M3 10h18M12 4v12"/>'),
  hdd: svg('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="4"/><circle cx="12" cy="10" r=".8"/><path d="M7.5 17.5h3"/>'),
  nvr: svg('<rect x="2" y="9" width="20" height="8" rx="1.5"/><path d="M5 13h1M8 13h1M14 13h5"/><path d="M12 5.5v3.5M9 6.5l3-1.5 3 1.5"/>'),
  dvr: svg('<rect x="2" y="9" width="20" height="8" rx="1.5"/><path d="M5 13h1M8 13h1"/><circle cx="17" cy="13" r="1.6"/>'),
  hd: svg('<path d="M3 9h12l3 2v2l-3 2H3z"/><path d="M8 15v4h5"/><circle cx="16.3" cy="12" r="1"/>'),
  ip: svg('<path d="M4 9h16"/><path d="M6 9a6 6 0 0 0 12 0"/><circle cx="12" cy="11.5" r="2"/><path d="M12 3v3"/>'),
  analog: svg('<rect x="3" y="8" width="12" height="8" rx="1"/><path d="M15 10h3l3-1.5v7L18 14h-3"/><path d="M8 16v4"/>'),
  ptz: svg('<path d="M9 3h6v3H9z"/><path d="M12 6v2"/><circle cx="12" cy="14" r="6"/><circle cx="12" cy="14.5" r="2"/>'),
};

// ── Boot screen ──
const bootGrid = $('#boot-grid');
bootGrid.innerHTML = '<i></i>'.repeat(24);
const bootCells = $$('i', bootGrid), bootTitle = $('.boot-title'), bootFill = $('#boot-fill');
let bootPct = 0;
const bootTimer = setInterval(() => {
  bootPct = Math.min(bootPct + 3 + Math.random() * 6, 96);
  setBoot(bootPct);
}, 70);
function setBoot(p) {
  bootFill.style.width = p + '%'; bootTitle.dataset.pct = String(Math.round(p)).padStart(2, '0') + '%';
  bootCells.forEach((c, i) => c.classList.toggle('on', i / bootCells.length < p / 100));
}

// Fonts first (the shop sign is drawn into a texture), then the 3D world.
await Promise.race([Promise.all([document.fonts.load('700 62px Sora'), document.fonts.load('600 24px Sora')]), sleep(2500)]);
let scene = null;
try { scene = createScene($('#world'), { mobile, reducedMotion: reduced }); }
catch (e) { console.error(e); document.body.classList.add('no-webgl'); }

// ── Render dynamic content ──
function renderAll() {
  $('#services-list').innerHTML = SERVICES.map((s) => `<article class="card"><div class="ico">${ICONS[s.icon]}</div><h3>${L(s).t}</h3><p>${L(s).d}</p></article>`).join('');
  $('#types-list').innerHTML = CAMERA_TYPES.map((c) => `<article class="card type" data-type="${c.id}" tabindex="0"><span class="tag">${c.tag}</span><div class="ico">${ICONS[c.id]}</div><h3>${L(c).t}</h3><p>${L(c).d}</p><span class="best">${L(c).best}</span></article>`).join('');
  $$('.place').forEach((sec, i) => {
    const p = PLACES[i], x = L(p);
    sec.querySelector('.panel').innerHTML = `
      <div class="pl-step"><p class="kicker">${t('places.kicker')}</p>
        <div class="pl-tabs">${PLACES.map((q, j) => `<button type="button" data-go="${j}" class="${i === j ? 'on' : ''}" aria-label="${L(q).t}"></button>`).join('')}</div></div>
      <h2>${x.t.replace(/ & | और /, (m) => m)}</h2>
      <p class="body">${x.d}</p>
      <div class="pl-count"><b>${p.cams}</b><span>${t('places.typical')}</span></div>
      <ul class="pl-pts">${x.pts.map((s) => `<li>${s}</li>`).join('')}</ul>`;
  });
  $('#acc-list').innerHTML = ACCESSORIES.map((a) => `<div class="acc">${ICONS[a.icon]}<b>${L(a)[0]}</b><span>${L(a)[1]}</span></div>`).join('');
  $('#steps').innerHTML = PROCESS.map((p) => `<li><b>${L(p)[0]}</b><span>${L(p)[1]}</span></li>`).join('');
  $('#clients').innerHTML = CLIENTS.map((c) => `<i>${c}</i>`).join('');
  const soon = `<b class="soon">${t('contact.soon')}</b>`;
  $('#c-phone').outerHTML = BUSINESS.phone ? `<b id="c-phone"><a href="tel:${BUSINESS.phone.replace(/\s/g, '')}">${BUSINESS.phone}</a></b>` : soon.replace('<b', '<b id="c-phone"');
  $('#c-wa').outerHTML = BUSINESS.whatsapp ? `<b id="c-wa"><a class="js-wa" href="#" target="_blank" rel="noopener">${t('contact.chat')} →</a></b>` : soon.replace('<b', '<b id="c-wa"');
  $('#c-addr').outerHTML = L(BUSINESS.address) ? `<b id="c-addr"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS.mapQuery)}" target="_blank" rel="noopener">${L(BUSINESS.address)}</a></b>` : soon.replace('<b', '<b id="c-addr"');
  $('#c-gst').textContent = BUSINESS.gst;
  $('#foot-addr').textContent = L(BUSINESS.address);
  $('#brands').innerHTML = BUSINESS.brands.map((b) => `<i>${b}</i>`).join('');
  renderReviews();
  bindTypes();
}

function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  renderAll(); updateWA(); buildTimeline(); drawMP(); plan(); rebuildCharts();
  requestAnimationFrame(measure);
}
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'hi' : 'en'; localStorage.setItem('vss-lang', lang); applyLang(); });

// ── Customer references (real people, first name + number, shared with permission) ──
const REF_ASK = {
  en: 'Hi, I got your number from the Vandana Security Solutions website. How was their CCTV work for you?',
  hi: 'नमस्ते, मुझे आपका नंबर Vandana Security Solutions की वेबसाइट से मिला। उनका CCTV का काम आपके यहाँ कैसा रहा?',
};
const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/></svg>';
const CALL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
function renderReviews() {
  $('#refs').innerHTML = REFERENCES.map((r) => `
    <article class="ref${r.client ? ' client' : ''}">
      <div class="who"><span class="av">${r.name[0]}</span>
        <div><b>${r.name}</b><span>${r.client ? `${t('ref.client')} · ${r.org}` : t('ref.customer')}</span></div></div>
      <a class="num" href="tel:+${r.phone}">${r.show}</a>
      <div class="acts">
        <a class="btn small ghost" href="tel:+${r.phone}">${CALL_ICON}<span>${t('ref.call')}</span></a>
        <a class="btn small wa" href="https://wa.me/${r.phone}?text=${encodeURIComponent(REF_ASK[lang])}" target="_blank" rel="noopener">${WA_ICON}<span>WhatsApp</span></a>
      </div>
    </article>`).join('');
}

// ── Camera-type hover → drone focus ──
function bindTypes() {
  $$('.card.type').forEach((c) => {
    const on = () => { $$('.card.type').forEach((x) => x.classList.toggle('on', x === c)); scene?.focusType(c.dataset.type); };
    const off = () => { c.classList.remove('on'); scene?.focusType(null); };
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
    c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') off(); });
    c.addEventListener('focus', on); c.addEventListener('blur', off);
    c.addEventListener('click', () => (c.classList.contains('on') ? off() : on()));
  });
}
document.addEventListener('pointermove', (e) => {
  const c = e.target.closest?.('.card'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }
  if (!coarse) scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
}, { passive: true });

// ── Scroll → shot mapping ──
let anchors = [], maxY = 1;
const shotEls = $$('[data-shot]');
function measure() {
  maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  anchors = shotEls.map((el, i) => {
    const r = el.getBoundingClientRect(), top = r.top + scrollY;
    return i === 0 ? 0 : Math.min(maxY, Math.max(0, top + r.height / 2 - innerHeight / 2));
  });
  for (let i = 1; i < anchors.length; i++) if (anchors[i] <= anchors[i - 1]) anchors[i] = anchors[i - 1] + 1;
  positionTicks();
}
function shotFromScroll(y) {
  if (y <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) if (y < anchors[i + 1]) return i + (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
  return anchors.length - 1;
}
const go = (i) => scrollTo({ top: anchors[i] ?? 0, behavior: reduced ? 'auto' : 'smooth' });
window.__vss = { jump: (i) => scrollTo({ top: anchors[i] ?? 0, behavior: 'instant' }), get scene() { return scene; } }; // handy for testing shots

// timeline
function buildTimeline() {
  $('#tl-ticks').innerHTML = shotEls.map((el, i) => `<a href="#" data-i="${i}" aria-label="${el.dataset.ch}"><span>${lang === 'hi' ? CH_HI[el.dataset.ch] || el.dataset.ch : el.dataset.ch}</span></a>`).join('');
  positionTicks();
}
function positionTicks() { $$('#tl-ticks a').forEach((a, i) => (a.style.top = `${(anchors[i] / maxY) * 100}%`)); }
$('#tl-ticks').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); go(+a.dataset.i); });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(4 + +b.dataset.go); });
$$('.plabel').forEach((b) => b.addEventListener('click', () => go(4 + PLACES.findIndex((p) => p.id === b.dataset.place))));

// mobile menu
$('#menu').addEventListener('click', () => { const open = $('#nav').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', open); });
$$('#nav a').forEach((a) => a.addEventListener('click', () => { $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); }));

// ── Per-frame UI: HUD, labels, timeline, nav ──
const hud = { time: $('#hud-time'), alt: $('#hud-alt'), hdg: $('#hud-hdg'), pos: $('#hud-pos') };
const labels = $$('.plabel'), navLinks = $$('#nav a'), ticksEl = $('#tl-ticks'), topbar = $('#topbar'), steps = $('#steps');
const cutEl = $('#cut'), cutLabel = $('#cut-label');
const NAV_OF = { 2: '#services', 3: '#cameras', 4: '#places', 5: '#places', 6: '#places', 7: '#places', 9: '#numbers', 10: '#plan', 12: '#reviews', 13: '#contact' };
let frame = 0;
function ui() {
  const y = scrollY, s = shotFromScroll(y);
  scene?.setShot(s);
  frame++;
  if (frame % 6 === 0) {
    const d = new Date();
    hud.time.textContent = `${d.toLocaleDateString('en-GB').replace(/\//g, '-')} ${d.toTimeString().slice(0, 8)}`;
    if (scene) { const tm = scene.telemetry(); hud.alt.textContent = Math.round(tm.alt); hud.hdg.textContent = String(Math.round(tm.head)).padStart(3, '0'); hud.pos.textContent = `X ${tm.x.toFixed(0)} · Z ${tm.z.toFixed(0)}`; }
  }
  $('#tl-fill').style.height = `${(y / maxY) * 100}%`;
  const near = Math.round(s);
  ticksEl.querySelectorAll('a').forEach((a, i) => a.classList.toggle('on', i === near));
  navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === NAV_OF[near]));
  topbar.classList.toggle('solid', y > 40);
  const bo = scene ? scene.blackout : 0;
  cutEl.style.opacity = bo.toFixed(3);
  if (bo > 0.01) cutLabel.textContent = `SWITCHING TO CAM-${String(near + 1).padStart(2, '0')}`;
  // property labels
  if (scene) {
    const pos = scene.labels(), shotNow = scene.shot;
    const show = (shotNow > 3.35 && shotNow < 7.7) || (!mobile && shotNow < 0.9);
    const active = Math.round(shotNow) - 4;
    const safeTop = topbar.offsetHeight + 14, w = innerWidth, h = innerHeight;
    labels.forEach((el, i) => {
      const p = pos[el.dataset.place], lw = el.offsetWidth, lh = el.offsetHeight;
      const lx = p.x - lw / 2, ly = p.y - lh - 28;
      // never let a label sit under the top bar or hang off the screen edges — it would clash with the nav text
      const inside = ly > safeTop && lx > 12 && lx + lw < w - 48 && ly + lh < h - 60;
      const vis = show && p.vis && inside;
      el.style.opacity = vis ? (active === i || shotNow < 1 ? 1 : 0.55) * (1 - bo) : 0;
      el.style.pointerEvents = vis ? 'auto' : 'none';
      el.classList.toggle('on', active === i);
      el.style.transform = `translate(${lx}px, ${ly}px)`;
    });
  }
  // process line fill
  const ps = $('#process').getBoundingClientRect();
  const f = clamp01((innerHeight * 0.6 - ps.top - 160) / (ps.height - 220));
  steps.style.setProperty('--fill', f);
  steps.querySelectorAll('li').forEach((li, i, arr) => li.classList.toggle('on', f >= i / (arr.length - 1) - 0.02));
  requestAnimationFrame(ui);
}

// ── Reveal + count-up ──
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
$$('[data-reveal]').forEach((el) => io.observe(el));
const counted = new WeakSet();
const cio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting || counted.has(e.target)) return; counted.add(e.target);
  const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = reduced ? 1 : 1600;
  const step = (now) => { const k = clamp01((now - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
const visitsTotal = CHARTS.amcVisits.reduce((a, b) => a + b, 0);
$$('[data-count]').forEach((el) => cio.observe(el));

// ── Camera clarity test: 2 / 4 / 6 / 8 MP, day / night ──
const MPS = [2, 4, 6, 8], RES = { 2: '1920×1080', 4: '2560×1440', 6: '3072×2048', 8: '3840×2160' };
const mpCanvas = $('#mp-canvas'), mpCtx = mpCanvas.getContext('2d', { willReadFrequently: true });
const MP = { m: 2, night: false, touched: false };
const PLATE = { x: 266, y: 314, w: 94, h: 20 };
EN['mp.chip.yes'] = '✓ Number plate readable'; EN['mp.chip.maybe'] = '~ Number plate a bit blurry'; EN['mp.chip.no'] = '✗ Number plate not readable';
function makeBase(night) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 405;
  const g = c.getContext('2d'), W = 720, H = 405, hz = H * 0.55;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let gr = g.createLinearGradient(0, 0, 0, hz);
  gr.addColorStop(0, night ? '#070b1e' : '#6fa8e6'); gr.addColorStop(1, night ? '#1b2652' : '#d6e9fb'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = -10; x < W; x += 40 + rnd() * 50) {
    const bw = 50 + rnd() * 70, bh = 90 + rnd() * 140, tone = rnd();
    g.fillStyle = night ? `hsl(228,40%,${8 + tone * 6}%)` : `hsl(${24 + tone * 20},${10 + tone * 8}%,${58 + tone * 16}%)`;
    g.fillRect(x, hz - bh, bw, bh);
    for (let wy = hz - bh + 10; wy < hz - 14; wy += 16) for (let wx = x + 8; wx < x + bw - 10; wx += 13) {
      const r = rnd();
      if (night) { if (r > 0.55) { g.fillStyle = r > 0.9 ? '#9cc8ff' : '#ffb35a'; g.fillRect(wx, wy, 6, 8); } }
      else { g.fillStyle = r > 0.7 ? '#8fb3d6' : '#3f5670'; g.fillRect(wx, wy, 6, 8); }
    }
  }
  gr = g.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, night ? '#11131c' : '#5d616b'); gr.addColorStop(1, night ? '#22242e' : '#80848d'); g.fillStyle = gr; g.fillRect(0, hz, W, H);
  g.strokeStyle = night ? 'rgba(255,210,120,.6)' : 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.setLineDash([26, 22]);
  g.beginPath(); g.moveTo(W * 0.52, hz); g.lineTo(W * 0.62, H); g.stroke(); g.setLineDash([]);
  if (night) {
    const lg = g.createRadialGradient(560, 90, 4, 560, 90, 260);
    lg.addColorStop(0, 'rgba(255,220,160,.9)'); lg.addColorStop(0.15, 'rgba(255,190,110,.35)'); lg.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
  }
  g.fillStyle = night ? '#2b3040' : '#59606e'; g.fillRect(556, 90, 7, 250); g.fillStyle = night ? '#fff1d0' : '#c9ced8'; g.fillRect(540, 84, 40, 8);
  if (!night) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(312, 352, 104, 12, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = night ? '#5a1620' : '#a8222e'; g.beginPath(); g.roundRect(220, 262, 184, 84, 14); g.fill();
  g.fillStyle = night ? '#0c1018' : '#26303d'; g.beginPath(); g.roundRect(244, 226, 136, 44, 12); g.fill();
  g.fillStyle = '#ff3030'; if (night) { g.shadowColor = '#ff2020'; g.shadowBlur = 18; }
  g.fillRect(228, 282, 36, 13); g.fillRect(360, 282, 36, 13); g.shadowBlur = 0;
  g.fillStyle = '#0a0c12'; g.fillRect(232, 346, 30, 12); g.fillRect(362, 346, 30, 12);
  g.fillStyle = '#f4f1e6'; g.fillRect(PLATE.x, PLATE.y, PLATE.w, PLATE.h);
  g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(PLATE.x + 0.5, PLATE.y + 0.5, PLATE.w - 1, PLATE.h - 1);
  g.fillStyle = '#0b0b0b'; g.font = 'bold 12.5px "JetBrains Mono", monospace'; g.textBaseline = 'middle';
  g.fillText('UP32 KS 4471', PLATE.x + 4, PLATE.y + PLATE.h / 2 + 1);
  g.fillStyle = night ? '#1d2a44' : '#2f5d9e'; g.beginPath(); g.roundRect(488, 214, 44, 92, 12); g.fill();
  g.fillStyle = '#141a28'; g.fillRect(492, 300, 15, 50); g.fillRect(512, 300, 15, 50);
  g.fillStyle = '#c58c62'; g.beginPath(); g.ellipse(510, 196, 13, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1a1210'; g.beginPath(); g.ellipse(510, 184, 14, 8, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#20140f'; g.fillRect(503, 194, 4, 2.5); g.fillRect(513, 194, 4, 2.5); g.fillRect(506, 204, 8, 1.8);
  return c;
}
let bases = null;
const small = document.createElement('canvas'), sCtx = small.getContext('2d');
function drawMP() {
  bases ??= { day: makeBase(false), night: makeBase(true) };
  const { m, night } = MP, W = 720, H = 405;
  const f = Math.sqrt((night ? m * 0.6 : m) / 8) * 0.7; // the car is far away, and IR at night loses some detail
  small.width = Math.round(W * f); small.height = Math.round(H * f);
  sCtx.imageSmoothingEnabled = true; sCtx.drawImage(night ? bases.night : bases.day, 0, 0, small.width, small.height);
  mpCtx.imageSmoothingEnabled = true; mpCtx.drawImage(small, 0, 0, W, H);
  const img = mpCtx.getImageData(0, 0, W, H), px = img.data, noise = (night ? 7 : 3) + (8 - m) * (night ? 2 : 1.6);
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i], g = px[i + 1], b = px[i + 2];
    // IR look: black & white, shadows lifted with a curve (not a flat gain, which would wash the plate letters out to white)
    if (night) { const l = 255 * Math.pow((0.3 * r + 0.59 * g + 0.11 * b) / 255, 0.72) * 0.94 + 10; r = g = b = l; }
    const n = (Math.random() - 0.5) * noise; px[i] = r + n; px[i + 1] = g + n; px[i + 2] = b + n;
  }
  mpCtx.putImageData(img, 0, 0);
  const zw = 200, zh = 74, zx = W - zw - 14, zy = H - zh - 14; // number-plate zoom inset
  mpCtx.fillStyle = '#000'; mpCtx.fillRect(zx - 2, zy - 2, zw + 4, zh + 4);
  mpCtx.drawImage(mpCanvas, PLATE.x - 10, PLATE.y - 7, PLATE.w + 20, PLATE.h + 14, zx, zy, zw, zh);
  mpCtx.strokeStyle = '#6fd3ff'; mpCtx.lineWidth = 2; mpCtx.strokeRect(zx, zy, zw, zh);
  mpCtx.strokeRect(PLATE.x - 10, PLATE.y - 7, PLATE.w + 20, PLATE.h + 14);
  mpCtx.fillStyle = 'rgba(0,0,0,.6)'; mpCtx.fillRect(zx, zy - 22, 118, 20);
  mpCtx.fillStyle = '#6fd3ff'; mpCtx.font = '600 12px "JetBrains Mono", monospace'; mpCtx.textBaseline = 'middle';
  mpCtx.fillText('PLATE ZOOM ×2', zx + 6, zy - 12);
  const plate = night ? (m === 8 ? 'yes' : m === 6 ? 'maybe' : 'no') : (m >= 6 ? 'yes' : m === 4 ? 'maybe' : 'no');
  const face = night ? (m >= 6 ? 'yes' : m === 4 ? 'maybe' : 'no') : (m >= 4 ? 'yes' : 'maybe');
  $('#mp-osd-res').textContent = `${m} MP · ${RES[m]}${night ? ' · IR' : ''}`;
  $('#mp-big').textContent = `${m} MP`;
  const chip = $('#mp-chip'); chip.className = `chip ${plate}`; chip.textContent = t(`mp.chip.${plate}`);
  const pe = $('#mp-plate'), fe = $('#mp-face');
  pe.className = plate; pe.textContent = t(`mp.${plate}`); fe.className = face; fe.textContent = t(`mp.${face}`);
  $$('#mp-pick button').forEach((b) => { const on = +b.dataset.mp === m; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $$('#mp-mode button').forEach((b) => { const on = (b.dataset.mode === 'night') === night; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
}
function setMP(m, byUser = true) { MP.m = m; if (byUser) { MP.touched = true; $('#mp-pick').classList.remove('pulse'); } drawMP(); }
$('#mp-pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setMP(+b.dataset.mp); });
$('#mp-mode').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  MP.night = b.dataset.mode === 'night'; MP.touched = true; drawMP();
});
let swipeX = null; // swipe the picture left/right to change quality
$('#mp-stage').addEventListener('pointerdown', (e) => { swipeX = e.clientX; });
$('#mp-stage').addEventListener('pointerup', (e) => {
  if (swipeX === null) return; const dx = e.clientX - swipeX; swipeX = null; if (Math.abs(dx) < 40) return;
  const i = MPS.indexOf(MP.m) + (dx < 0 ? 1 : -1); if (i >= 0 && i < MPS.length) setMP(MPS[i]);
});
// The first time the test comes into view it runs once by itself, so people see what it does.
const mpio = new IntersectionObserver(async (es) => {
  if (!es[0].isIntersecting) return; mpio.disconnect(); if (reduced) return;
  for (const m of [4, 6, 8]) { await sleep(1100); if (MP.touched) return; setMP(m, false); }
}, { threshold: 0.55 });
mpio.observe($('#mp-demo'));


// ── Charts (Chart.js) ──
const PAL = ['#3d8bff', '#c98500', '#9085e9', '#199e70']; // validated for CVD on the dark surface
const SURF = '#081030', INK = '#eaf0ff', INK2 = '#b4c0e2', MUTED = '#7f8bb0', GRID = 'rgba(120,160,255,.12)';
if (window.Chart) {
  Chart.defaults.font.family = "Inter, Hind, system-ui, sans-serif"; Chart.defaults.font.size = 12;
  Chart.defaults.color = MUTED; Chart.defaults.borderColor = GRID;
  Object.assign(Chart.defaults.plugins.tooltip, { backgroundColor: 'rgba(5,9,24,.96)', borderColor: 'rgba(120,175,255,.36)', borderWidth: 1, padding: 10, titleColor: INK, bodyColor: INK2, cornerRadius: 10, boxPadding: 4, usePointStyle: true });
  Chart.defaults.plugins.legend.labels.usePointStyle = true; Chart.defaults.plugins.legend.labels.boxWidth = 8; Chart.defaults.plugins.legend.labels.color = INK2;
}
const tipLabel = (suffix = '') => (c) => ` ${c.dataset.label ? c.dataset.label + ': ' : ''}${fmt(c.parsed.y ?? c.parsed.x ?? c.parsed)}${suffix}`;
const endLabel = { // value at the tip of the last (or every, for short bar lists) mark
  id: 'endLabel',
  afterDatasetsDraw(chart, _a, o) {
    if (!o || !o.on) return; const { ctx } = chart; ctx.save();
    ctx.font = '600 12px Inter, sans-serif'; ctx.fillStyle = INK;
    chart.data.datasets.forEach((ds, di) => {
      const meta = chart.getDatasetMeta(di); if (meta.hidden) return;
      const idxs = o.all ? meta.data.map((_, i) => i) : [meta.data.length - 1];
      idxs.forEach((i) => {
        const el = meta.data[i], v = ds.data[i], txt = `${fmt(v)}${o.suffix || ''}`;
        if (chart.options.indexAxis === 'y') { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, el.x + 6, el.y); }
        else { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(txt, el.x, el.y - 6); }
      });
    });
    ctx.restore();
  },
};
const centerText = {
  id: 'centerText',
  afterDraw(chart, _a, o) {
    if (!o || !o.text) return; const { ctx, chartArea: a } = chart, m = chart.getDatasetMeta(0).data[0]; if (!m) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '700 26px Sora, sans-serif'; ctx.fillText(o.text, m.x, m.y + 4);
    ctx.fillStyle = MUTED; ctx.font = '12px Inter, Hind, sans-serif'; ctx.fillText(o.sub, m.x, m.y + 22); ctx.restore(); void a;
  },
};
const axes = (o = {}) => ({
  x: { grid: { display: false }, border: { display: false }, ticks: { color: MUTED }, ...o.x },
  y: { grid: { color: GRID }, border: { display: false }, ticks: { color: MUTED, maxTicksLimit: 5, ...(o.yt || {}) }, beginAtZero: true, ...o.y },
});
const bar = (data, color, extra = {}) => ({ data, backgroundColor: color, hoverBackgroundColor: color, borderRadius: 4, borderSkipped: 'start', maxBarThickness: 26, ...extra });
let growthMode = 'per';
const charts = {};
function chartConfig(key) {
  const yrs = CHARTS.years;
  if (key === 'growth') {
    if (growthMode === 'per') return { type: 'bar', data: { labels: yrs, datasets: [{ label: t('ch.customers'), ...bar(CHARTS.customersPerYear, PAL[0]) }] },
      options: { plugins: { legend: { display: false }, endLabel: { on: true }, tooltip: { mode: 'index', intersect: false, callbacks: { label: tipLabel() } } }, scales: axes() } };
    let run = 0; const cum = CHARTS.customersPerYear.map((v) => (run += v));
    return { type: 'line', data: { labels: yrs, datasets: [{ label: t('ch.customers'), data: cum, borderColor: PAL[0], backgroundColor: 'rgba(61,139,255,.10)', fill: true, borderWidth: 2, tension: 0.32, pointRadius: 4, pointHoverRadius: 6, pointBackgroundColor: PAL[0], pointBorderColor: SURF, pointBorderWidth: 2 }] },
      options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false }, endLabel: { on: true }, tooltip: { callbacks: { label: tipLabel() } } }, scales: axes() } };
  }
  if (key === 'places') {
    const lab = CHARTS.propertyMix[lang];
    return { type: 'doughnut', data: { labels: lab, datasets: [{ data: CHARTS.propertyMix.values, backgroundColor: PAL, borderColor: SURF, borderWidth: 2, hoverOffset: 6 }] },
      options: { cutout: '68%', layout: { padding: 4 },
        onClick: (_e, els) => { if (els[0]) go(4 + els[0].index); },
        plugins: { centerText: { text: fmt(CHARTS.customersPerYear.reduce((a, b) => a + b, 0)), sub: t('ch.customers') },
          legend: { position: 'right', labels: { generateLabels: (c) => c.data.labels.map((l, i) => ({ text: `${l}  ${c.data.datasets[0].data[i]}%`, fillStyle: PAL[i], strokeStyle: PAL[i], pointStyle: 'circle', fontColor: INK2, index: i, hidden: !c.getDataVisibility(i) })) } },
          tooltip: { callbacks: { label: (c) => ` ${c.label}: ${c.parsed}%` } } } } };
  }
  if (key === 'types') return { type: 'bar', data: { labels: CHARTS.cameraMix[lang], datasets: [{ label: t('ch.share'), ...bar(CHARTS.cameraMix.values, PAL[0], { borderSkipped: 'start' }) }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false }, endLabel: { on: true, all: true, suffix: '%' }, tooltip: { callbacks: { label: (c) => ` ${c.parsed.x}%` } } },
      scales: { x: { grid: { color: GRID }, border: { display: false }, ticks: { color: MUTED, callback: (v) => v + '%', maxTicksLimit: 5 }, beginAtZero: true, max: 60 }, y: { grid: { display: false }, border: { display: false }, ticks: { color: INK2 } } } } };
  if (key === 'visits') {
    const line = (label, data, c) => ({ label, data, borderColor: c, backgroundColor: c, borderWidth: 2, tension: 0.3, pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 14, pointBackgroundColor: c, pointBorderColor: SURF, pointBorderWidth: 2 });
    return { type: 'line', data: { labels: CHARTS.months[lang], datasets: [line(t('ch.amc'), CHARTS.amcVisits, PAL[0]), line(t('ch.repair'), CHARTS.repairCalls, PAL[1])] },
      options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'top', align: 'end' }, endLabel: { on: true }, tooltip: { callbacks: { label: tipLabel() } } }, scales: axes() } };
  }
  if (key === 'res') return { type: 'bar', data: { labels: CHARTS.resolution.labels, datasets: [{ label: t('ch.share'), ...bar(CHARTS.resolution.values, PAL[2]) }] },
    options: { plugins: { legend: { display: false }, endLabel: { on: true, all: true, suffix: '%' }, tooltip: { callbacks: { label: (c) => ` ${c.parsed.y}%` } } }, scales: axes({ yt: { callback: (v) => v + '%' }, y: { max: 50 } }) } };
  if (key === 'rating') return { type: 'bar', data: { labels: lang === 'hi' ? CHARTS.rating.labelsHi : CHARTS.rating.labels, datasets: [{ label: t('ch.share'), ...bar(CHARTS.rating.values, PAL[1]) }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false }, endLabel: { on: true, all: true, suffix: '%' }, tooltip: { callbacks: { label: (c) => ` ${c.parsed.x}%` } } },
      scales: { x: { grid: { color: GRID }, border: { display: false }, ticks: { color: MUTED, callback: (v) => v + '%', maxTicksLimit: 5 }, beginAtZero: true, max: 100 }, y: { grid: { display: false }, border: { display: false }, ticks: { color: INK2 } } } } };
}
function tableFor(key) {
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  const head = (a, b) => `<tr><th>${a}</th><th>${b}</th></tr>`;
  let h = '';
  if (key === 'growth') { let run = 0; h = `<tr><th>${t('ch.year')}</th><th>${t('ch.growth.per')}</th><th>${t('ch.growth.cum')}</th></tr>` + CHARTS.years.map((y, i) => `<tr><td>${y}</td><td>${CHARTS.customersPerYear[i]}</td><td>${(run += CHARTS.customersPerYear[i])}</td></tr>`).join(''); }
  if (key === 'places') h = head('', t('ch.share')) + CHARTS.propertyMix[lang].map((l, i) => row(l, CHARTS.propertyMix.values[i] + '%')).join('');
  if (key === 'types') h = head('', t('ch.share')) + CHARTS.cameraMix[lang].map((l, i) => row(l, CHARTS.cameraMix.values[i] + '%')).join('');
  if (key === 'visits') h = `<tr><th>${t('ch.month')}</th><th>${t('ch.amc')}</th><th>${t('ch.repair')}</th></tr>` + CHARTS.months[lang].map((m, i) => `<tr><td>${m}</td><td>${CHARTS.amcVisits[i]}</td><td>${CHARTS.repairCalls[i]}</td></tr>`).join('');
  if (key === 'res') h = head('', t('ch.share')) + CHARTS.resolution.labels.map((l, i) => row(l, CHARTS.resolution.values[i] + '%')).join('');
  if (key === 'rating') h = head('', t('ch.share')) + CHARTS.rating.labels.map((l, i) => row(lang === 'hi' ? CHARTS.rating.labelsHi[i] : l, CHARTS.rating.values[i] + '%')).join('');
  return `<div class="tablewrap"><table>${h}</table></div>`;
}
function makeChart(card) {
  const key = card.dataset.chart, body = card.querySelector('.ch-body');
  charts[key]?.destroy(); delete charts[key];
  if (card.classList.contains('as-table')) { body.innerHTML = tableFor(key); return; }
  body.innerHTML = '<canvas></canvas>';
  if (!window.Chart) { body.innerHTML = tableFor(key); return; }
  const cfg = chartConfig(key);
  cfg.options = { responsive: true, maintainAspectRatio: false, animation: { duration: reduced ? 0 : 1100, easing: 'easeOutQuart' }, ...cfg.options };
  cfg.plugins = [endLabel, centerText];
  charts[key] = new Chart(body.querySelector('canvas'), cfg);
}
const seen = new WeakSet();
const chio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); makeChart(e.target); } }), { threshold: 0.3 });
$$('.ch-card').forEach((c) => chio.observe(c));
function rebuildCharts() { $$('.ch-card').forEach((c) => { if (seen.has(c)) makeChart(c); }); }
$('.charts').addEventListener('click', (e) => {
  const card = e.target.closest('.ch-card'); if (!card) return;
  const tb = e.target.closest('.tbl');
  if (tb) { const on = card.classList.toggle('as-table'); tb.classList.toggle('on', on); tb.textContent = on ? t('ch.chart') : t('ch.table'); makeChart(card); return; }
  const sb = e.target.closest('.seg button');
  if (sb && card.dataset.chart === 'growth') { growthMode = sb.dataset.mode; card.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('on', b === sb)); makeChart(card); }
});

// ── Planner ──
const P = { type: 'home', days: 15, mp: 2 };
const area = (v) => Math.round((300 * Math.pow(200, v / 1000)) / 50) * 50;
const areaInv = (a) => Math.round((1000 * Math.log(a / 300)) / Math.log(200));
const DEF = { home: [1500, 2, 1], shop: [600, 1, 1], office: [6000, 3, 2], factory: [25000, 1, 3] };
const inA = $('#plan-area'), inF = $('#plan-floors'), inG = $('#plan-gates'), inO = $('#plan-outdoor');
function setDefaults() { const [a, f, g] = DEF[P.type]; inA.value = areaInv(a); inF.value = f; inG.value = g; }
function segBind(id, key) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$(`${id} button`).forEach((x) => x.classList.toggle('on', x === b));
    P[key] = key === 'type' ? b.dataset.v : +b.dataset.v; if (key === 'type') setDefaults(); plan();
  });
}
segBind('#plan-type', 'type'); segBind('#plan-days', 'days'); segBind('#plan-mp', 'mp');
[inA, inF, inG, inO].forEach((el) => el.addEventListener('input', plan));
let lastPlan = null;
function plan() {
  const A = area(+inA.value), F = +inF.value, G = +inG.value, out = inO.checked, type = P.type;
  const per = { home: 900, shop: 350, office: 700, factory: 2200 }[type];
  const indoor = Math.max(1, Math.ceil(A / per) + (F - 1));
  let perim = 0;
  if (out) { const side = Math.sqrt(A / F); perim = Math.max(2, Math.ceil((4 * side) / (type === 'factory' ? 120 : 70))); }
  const ptz = out && (type === 'factory' || (type === 'office' && A > 15000)) ? Math.max(1, Math.round(perim / 4)) : 0;
  const outdoor = G + perim, total = indoor + outdoor;
  const ch = [4, 8, 16, 32, 64, 128].find((c) => c >= total);
  const kind = P.mp >= 4 || type === 'office' || type === 'factory' ? 'NVR' : 'DVR';
  const rec = ch ? `${ch}-ch ${kind}` : `${Math.ceil(total / 64)} × 64-ch NVR`;
  const mbps = { 2: 1.5, 4: 2.5, 6: 3.5, 8: 5 }[P.mp];
  const tb = (total * mbps * 86400 * P.days) / 8 / 1e6;
  const size = [1, 2, 4, 6, 8, 10, 12, 16].find((s) => s >= tb);
  const hdd = size ? `${size} TB` : `${Math.ceil(tb / 16)} × 16 TB`;
  const mix = [`${indoor} ${t('mix.dome')}`, `${outdoor - ptz} ${t('mix.bullet')}`].concat(ptz ? [`${ptz} ${t('mix.ptz')}`] : []).join(' · ');
  $('#v-area').textContent = fmt(A); $('#v-floors').textContent = F; $('#v-gates').textContent = G;
  [inA, inF, inG].forEach((el) => el.style.setProperty('--p', `${((el.value - el.min) / (el.max - el.min)) * 100}%`));
  $('#r-cams').textContent = total; $('#r-in').textContent = indoor; $('#r-out').textContent = outdoor;
  $('#r-rec').textContent = rec; $('#r-hdd').textContent = hdd; $('#r-mix').textContent = mix;
  lastPlan = { A, F, G, out, type, total, indoor, outdoor, rec, hdd };
  drawPlan(indoor, G, perim, ptz, out, F);
}
function drawPlan(indoor, gates, perim, ptz, out, floors) {
  const s = $('#plan-svg'), B = { x: 70, y: 50, w: 200, h: 120 };
  const wedge = (x, y, a, r = 30, sp = 0.5, col = 'rgba(61,139,255,.22)') => `<path d="M${x} ${y} L${x + r * Math.cos(a - sp)} ${y + r * Math.sin(a - sp)} A${r} ${r} 0 0 1 ${x + r * Math.cos(a + sp)} ${y + r * Math.sin(a + sp)} Z" fill="${col}"/>`;
  const dot = (x, y, c = '#6fd3ff', i = 0) => `<circle class="cam" cx="${x}" cy="${y}" r="4" fill="${c}" stroke="#050816" stroke-width="2" style="animation: pop .5s ${i * 0.03}s both"/>`;
  const along = (n, inset, cb) => { // n points around the rectangle perimeter
    const rx = B.x + inset, ry = B.y + inset, w = B.w - 2 * inset, h = B.h - 2 * inset, P2 = 2 * (w + h);
    for (let i = 0; i < n; i++) {
      let d = ((i + 0.5) / n) * P2, x, y;
      if (d < w) { x = rx + d; y = ry; } else if ((d -= w) < h) { x = rx + w; y = ry + d; } else if ((d -= h) < w) { x = rx + w - d; y = ry + h; } else { d -= w; x = rx; y = ry + h - d; }
      cb(x, y, i);
    }
  };
  let o = `<defs><style>@keyframes pop{from{opacity:0;transform:scale(.2)}}</style></defs>`;
  if (out) o += `<rect x="18" y="14" width="304" height="190" rx="10" fill="none" stroke="rgba(120,175,255,.35)" stroke-dasharray="5 5"/>`;
  o += `<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="6" fill="rgba(61,139,255,.08)" stroke="rgba(120,175,255,.6)"/>`;
  for (let f = 1; f < Math.min(floors, 6); f++) o += `<rect x="${B.x + f * 4}" y="${B.y - f * 4}" width="${B.w}" height="${B.h}" rx="6" fill="none" stroke="rgba(120,175,255,.18)"/>`;
  const cx = B.x + B.w / 2, cy = B.y + B.h / 2;
  const shown = Math.min(indoor, 24); let dots = '', wedges = '', k = 0;
  along(shown, 12, (x, y) => { const a = Math.atan2(cy - y, cx - x); wedges += wedge(x, y, a, 26, 0.55); dots += dot(x, y, '#6fd3ff', k++); });
  for (let g = 0; g < gates; g++) { // gates on the bottom boundary
    const gx = 40 + ((g + 0.5) / gates) * 260, gy = out ? 204 : B.y + B.h;
    o += `<rect x="${gx - 11}" y="${gy - 2}" width="22" height="4" fill="#ffb547"/>`;
    wedges += wedge(gx, gy - 16, Math.PI / 2, 24, 0.6, 'rgba(255,181,71,.2)'); dots += dot(gx, gy - 16, '#ffb547', k++);
  }
  const pShown = Math.min(perim, 16);
  along(pShown, -2, (x, y, i) => {
    const a = Math.atan2(y - cy, x - cx), isPtz = i < ptz;
    wedges += isPtz ? `<circle cx="${x}" cy="${y}" r="30" fill="rgba(144,133,233,.16)"/>` : wedge(x, y, a, 34, 0.42);
    dots += dot(x, y, isPtz ? '#9085e9' : '#3d8bff', k++);
  });
  const more = indoor - shown + (perim - pShown);
  if (more > 0) o += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#b4c0e2" font-size="13" font-family="Inter">+${more}</text>`;
  if (floors > 1) o += `<text x="${B.x + B.w - 6}" y="${B.y + B.h - 8}" text-anchor="end" fill="#7f8bb0" font-size="11" font-family="JetBrains Mono">×${floors} FL</text>`;
  s.innerHTML = o + wedges + dots;
}
setDefaults();
$('.js-plan-wa').addEventListener('click', (e) => {
  if (!lastPlan) return;
  const p = lastPlan, msg = `Hi Shubham, I need CCTV for my ${p.type}: ${fmt(p.A)} sq ft, ${p.F} floor(s), ${p.G} gate(s), ${P.days} days recording, ${P.mp} MP. Estimate: ${p.total} cameras (${p.indoor} indoor, ${p.outdoor} outdoor), ${p.rec}, ${p.hdd}.`;
  if (BUSINESS.whatsapp) { e.preventDefault(); open(waLink(msg), '_blank', 'noopener'); return; }
  const f = $('#cform'); f.msg.value = msg; f.type.value = p.type; toast(t('plan.added'));
});

// ── WhatsApp buttons + contact form ──
const GREET = { en: 'Hi Shubham, I saw the Vandana Security Solutions website. I want to know about CCTV for my place.', hi: 'नमस्ते शुभम जी, मैंने Vandana Security Solutions की वेबसाइट देखी। मुझे अपनी जगह के लिए CCTV के बारे में जानना है।' };
const waLink = (msg) => `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`;
function updateWA() { $$('.js-wa').forEach((a) => { if (BUSINESS.whatsapp) { a.href = waLink(GREET[lang]); a.target = '_blank'; a.rel = 'noopener'; } }); }
$('#cform').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, name = f.name.value.trim(), digits = f.phone.value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const errs = { name: name ? '' : t('form.err.name'), phone: /^\d{10}$/.test(digits) ? '' : t('form.err.phone') };
  $$('.err', f).forEach((el) => (el.textContent = errs[el.dataset.for] || ''));
  if (errs.name || errs.phone) { (errs.name ? f.name : f.phone).focus(); return; }
  const msg = `Hi Shubham, I'm ${name} (${digits}). Place: ${f.type.value}. ${f.msg.value.trim()}`;
  if (BUSINESS.whatsapp) { open(waLink(msg), '_blank', 'noopener'); $('#form-note').textContent = t('form.opened'); }
  else $('#form-note').textContent = t('form.pending');
});
$$('#cform input').forEach((el) => el.addEventListener('input', () => { const e = $(`.err[data-for="${el.name}"]`); if (e) e.textContent = ''; }));
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
$('#year').textContent = new Date().getFullYear();

// ── Go ──
applyLang();
new ResizeObserver(() => measure()).observe($('#main'));
addEventListener('resize', measure);
measure();
requestAnimationFrame(ui);
clearInterval(bootTimer); setBoot(100);
await sleep(reduced ? 50 : 450);
$('#boot').classList.add('done');
