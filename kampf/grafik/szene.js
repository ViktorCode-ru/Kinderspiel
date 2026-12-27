import { GIFT_ICON, GROUND, SCL, VH, VW } from '../daten/spiel.js';
import { OUT, drawFighter, heart, poly } from './figur.js';
import { RES, bg, lc, low } from './hintergrund.js';
import { G, makeFighter } from '../kern/kampf.js';
import { T, TX } from '../lang.js';

// ============================================================
//  Zeichnen
// ============================================================
export const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
export let W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
export function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  scale = Math.min(W / VW, H / VH); ox = (W - VW * scale) / 2; oy = (H - VH * scale) / 2;
}
export let menuTick = 0;
export const CROWD_ON = !new URLSearchParams(location.search).has('nocrowd');
export const CROWD = [['wolf', 42], ['baer', 92], ['ratte', 146], ['bock', 204], ['luchs', 436], ['erdmann', 492], ['drache', 548], ['fuchs', 602]]
  .map(([ch, x], i) => ({ ch, x, phase: i * 17, cheer: 0, sprites: null }));
export function crowdSprites(c) {
  const mk = (state, tick) => {
    const cv = document.createElement('canvas'); cv.width = 48 * RES; cv.height = 64 * RES; const g = cv.getContext('2d'); g.scale(RES, RES);
    g.filter = 'saturate(0.7) brightness(0.93)';
    const f = makeFighter(c.ch, 0, c.x < 320 ? 1 : -1, false); f.state = state; f.seed = 0;
    g.save(); g.translate(24, 62); const k = 0.58 / SCL(c.ch); g.scale(k, k); drawFighter(g, f, 0, 0, tick); g.restore();
    return cv;
  };
  const s = [mk('idle', 0), mk('victory', 0), mk('victory', 10)]; s.res = RES; return s;
}
export function drawCrowd(camX, tick) {
  if (!CROWD_ON) return;
  for (const c of CROWD) {
    const sx = c.x - camX; if (sx < -30 || sx > VW + 30) continue;
    if (!c.sprites || c.sprites.res !== RES) c.sprites = crowdSprites(c);
    if (c.cheer > 0) c.cheer--; else if (Math.random() < 0.002) c.cheer = 25;   // ab und zu ein kleiner Hüpfer
    let img = c.sprites[0], dy = Math.sin((tick + c.phase) * 0.05) * 0.8;
    if (c.cheer > 0) { img = c.sprites[1 + (Math.floor((tick + c.phase) / 6) % 2)]; dy = -Math.abs(Math.sin((tick + c.phase) * 0.25)) * 4; }
    lc.drawImage(img, Math.round(sx - 24), Math.round(104 + dy), 48, 64);
  }
}
export function crowdReact(x, all) { for (const c of CROWD) if (all || Math.abs(c.x - x) < 220) c.cheer = Math.max(c.cheer, 35 + (Math.random() * 25 | 0)); }
export function burstPath(c, x, y, r, n = 10) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
// Kuss-Varianten: großer Kussmund (wird beim Fliegen durchsichtiger), Küsschen, Abdruck am Boden – selbst gezeichnet, damit es überall gleich aussieht
export function geschenk(c, gift, x, y, s, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(s, s); c.lineWidth = 0.16; c.lineJoin = 'round';
  if (gift === 'apple') {
    c.fillStyle = '#e53935'; c.beginPath(); c.arc(-0.35, 0.1, 0.62, 0, 7); c.arc(0.35, 0.1, 0.62, 0, 7); c.fill();
    c.strokeStyle = '#5d4037'; c.beginPath(); c.moveTo(0, -0.4); c.lineTo(0.1, -0.85); c.stroke();
    c.fillStyle = '#66bb6a'; c.beginPath(); c.ellipse(0.38, -0.72, 0.3, 0.14, -0.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-0.5, -0.15, 0.16, 0, 7); c.fill();
  } else if (gift === 'star') {
    c.fillStyle = '#ffd600'; c.strokeStyle = '#f57f17'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
  } else {   // Kussmund
    c.fillStyle = '#e91e63'; c.strokeStyle = '#880e4f'; c.beginPath(); c.moveTo(-1, 0);
    c.bezierCurveTo(-0.75, -0.55, -0.35, -0.6, 0, -0.25); c.bezierCurveTo(0.35, -0.6, 0.75, -0.55, 1, 0);
    c.bezierCurveTo(0.65, 0.7, -0.65, 0.7, -1, 0); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.85, 0.02); c.quadraticCurveTo(0, 0.16, 0.85, 0.02); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-0.25, 0.3, 0.22, 0.08, 0, 0, 7); c.fill();
  }
  c.restore();
}
function kussBild(p, x) {
  if (p.kind === 'kuss') geschenk(lc, p.gift, x, p.y + Math.sin(p.t * 0.2) * 2, 13 + p.t * 0.03, Math.max(0.12, 1 - p.t / 140));
  else if (p.kind === 'regen') geschenk(lc, p.gift, x, p.y, 5);
  else { lc.save(); lc.translate(x, p.y); lc.scale(1, 0.45); geschenk(lc, p.gift, 0, 0, 11, 0.8 + Math.sin(p.t * 0.15) * 0.15); lc.restore(); }
}
// Herz-Schild, Verliebt-Herzchen und Kussabdruck auf der Backe
function kussZeichen(f, camX, tick) {
  const x = f.x - camX, kopf = GROUND + f.y - 66 * f.sc;
  if (f.schild > 0) heart(lc, x + f.dir * 16 * f.sc, GROUND + f.y - 38 * f.sc, (13 + Math.sin(tick * 0.4)) * f.sc, 'rgba(255,128,171,.45)');
  if (f.verliebt > 0) for (let i = 0; i < 3; i++) { const a = tick * 0.12 + i * 2.1; heart(lc, x + Math.cos(a) * 12, kopf - 16 + Math.sin(a) * 4, 3, '#ff4081'); }
  if (f.abdruck && !['ball', 'giveup'].includes(f.state) && f.moveKey !== 'rolle') geschenk(lc, f.abdruck, x + f.dir * 7 * f.sc, kopf + 6 * f.sc, 3.2 * f.sc, 0.85);
}
export function render() {
  const tick = G ? G.frame : ++menuTick;
  const camX = G ? G.camX : 120;
  const shX = G && G.shake ? (Math.random() - 0.5) * 4 : 0, shY = G && G.shake ? (Math.random() - 0.5) * 3 : 0;
  lc.setTransform(1, 0, 0, 1, Math.round(shX * RES), Math.round(shY * RES));
  lc.drawImage(bg, -Math.round(camX * RES), 0);
  lc.setTransform(RES, 0, 0, RES, Math.round(shX * RES), Math.round(shY * RES));   // ab hier in Spielwelt-Koordinaten
  drawCrowd(camX, tick);
  if (G) {
    // Schatten
    for (const f of G.f) { lc.fillStyle = 'rgba(0,0,0,.28)'; lc.beginPath(); lc.ellipse(f.x - camX, GROUND + 1, 14 * f.sc * (1 + f.y / 120), 3 * f.sc, 0, 0, 7); lc.fill(); }
    // Projektile
    for (const p of G.projs) {
      const x = p.x - camX;
      const d = Math.sign(p.vx) || 1;
      if (p.kind === 'kuss' || p.kind === 'regen' || p.kind === 'falle') { kussBild(p, x); continue; }
      if (p.kind === 'fire') {
        for (let i = 0; i < 4; i++) { lc.fillStyle = ['#ff6f00', '#ffa000', '#ffd54f', '#fff59d'][i]; lc.beginPath(); lc.arc(x - p.vx * i * 1.2, p.y + Math.sin(p.t * 0.6 + i) * 1.5, p.r - i * 1.8, 0, 7); lc.fill(); }
      } else if (p.kind === 'plane') {
        const y = p.y + Math.sin(p.t * 0.25) * 3; poly(lc, [x + 9 * d, y, x - 8 * d, y - 6, x - 4 * d, y, x - 8 * d, y + 5], '#ffffff');
      } else if (p.kind === 'book') {
        lc.save(); lc.translate(x, p.y); lc.rotate(p.t * 0.3 * d); lc.fillStyle = OUT; lc.fillRect(-8, -6, 16, 12); lc.fillStyle = '#c62828'; lc.fillRect(-7, -5, 14, 10); lc.fillStyle = '#fff8e1'; lc.fillRect(5, -4, 2, 8); lc.restore();
      } else if (p.kind === 'calc') {
        lc.fillStyle = OUT; lc.fillRect(x - 6, p.y - 8, 12, 16); lc.fillStyle = '#607d8b'; lc.fillRect(x - 5, p.y - 7, 10, 14); lc.fillStyle = '#c5e1a5'; lc.fillRect(x - 4, p.y - 6, 8, 4);
        lc.fillStyle = '#eceff1'; for (let i = 0; i < 6; i++) lc.fillRect(x - 4 + (i % 3) * 3, p.y - 1 + Math.floor(i / 3) * 3, 2, 2);
        if (p.t % 6 < 3) poly(lc, [x + 9 * d, p.y - 6, x + 13 * d, p.y - 1, x + 10 * d, p.y, x + 15 * d, p.y + 6, x + 9 * d, p.y + 1, x + 12 * d, p.y], '#ffeb3b', false);
      } else if (p.kind === 'eraser') {
        for (let i = 0; i < 3; i++) { const ex = x - i * 7 * d, ey = p.y + [-5, 3, -1][i] + Math.sin(p.t * 0.4 + i) * 2; lc.fillStyle = OUT; lc.fillRect(ex - 4, ey - 3, 8, 6); lc.fillStyle = '#f48fb1'; lc.fillRect(ex - 3, ey - 2, 6, 4); lc.fillStyle = '#90caf9'; lc.fillRect(ex, ey - 2, 3, 4); }
      } else if (p.kind === 'water') {
        for (let i = 0; i < 5; i++) { lc.fillStyle = i % 2 ? '#81d4fa' : '#29b6f6'; lc.beginPath(); lc.arc(x - i * 5 * d, p.y + Math.sin(p.t * 0.5 + i) * 2, p.r * (1 - i * 0.15), 0, 7); lc.fill(); }
      } else if (p.kind === 'mud') {
        lc.fillStyle = '#4e342e'; lc.beginPath(); lc.arc(x, p.y, p.r, 0, 7); lc.fill(); lc.fillStyle = '#6d4c41'; lc.beginPath(); lc.arc(x + 2 * d, p.y - 2, p.r * 0.6, 0, 7); lc.fill();
        lc.fillStyle = '#3e2723'; lc.fillRect(x - 6 * d, p.y + 5, 3, 3); lc.fillRect(x - 10 * d, p.y - 3, 2, 2);
      } else if (p.kind === 'spit') {
        lc.fillStyle = '#e1f5fe'; lc.strokeStyle = '#81d4fa'; lc.lineWidth = 1.2; lc.beginPath(); lc.arc(x, p.y, p.r, 0, 7); lc.fill(); lc.stroke();
        lc.fillStyle = '#b3e5fc'; for (let i = 1; i < 4; i++) { lc.beginPath(); lc.arc(x - i * 6 * d, p.y + Math.sin(p.t + i) * 2, 2, 0, 7); lc.fill(); }
      } else {
        lc.strokeStyle = 'rgba(255,255,255,.95)'; lc.lineWidth = 3.5;
        for (let i = 0; i < 3; i++) { lc.beginPath(); lc.arc(x - Math.sign(p.vx) * i * 5, p.y, p.r - i * 3, -1.2 + p.t * 0.3, 1.8 + p.t * 0.3); lc.stroke(); }
        lc.strokeStyle = 'rgba(178,235,242,.8)'; lc.lineWidth = 1.5; lc.beginPath(); lc.arc(x, p.y, p.r * 0.5, p.t * 0.4, p.t * 0.4 + 4); lc.stroke();
      }
    }
    // Speed-Linien beim Dash
    for (const f of G.f) if (f.state === 'attack' && (f.moveKey === 'dash' || f.moveKey === 'sturm') && f.t > 3 && f.t < 22) {
      lc.strokeStyle = 'rgba(255,255,255,.8)'; lc.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) { const y = GROUND - 12 - i * 11, x = f.x - camX - f.dir * (16 + (i % 2) * 6); lc.beginPath(); lc.moveTo(x, y); lc.lineTo(x - f.dir * 20, y); lc.stroke(); }
    }
    // Kämpfer (der Angreifer vorne)
    const order = G.f[0].state === 'attack' ? [G.f[1], G.f[0]] : [G.f[0], G.f[1]];
    for (const f of order) {
      if (f.boss) { const a = 0.25 + Math.sin(tick * 0.15) * 0.12; lc.fillStyle = `rgba(255,215,64,${a})`; lc.beginPath(); lc.ellipse(f.x - camX, GROUND + f.y - 34 * f.sc, 24 * f.sc, 42 * f.sc, 0, 0, 7); lc.fill(); }
      if (f.state === 'attack' && f.moveKey === 'wurf' && f.t < 18 && f.t % 6 < 3) { lc.fillStyle = 'rgba(255,82,82,.45)'; lc.beginPath(); lc.ellipse(f.x - camX, GROUND + f.y - 34 * f.sc, 26 * f.sc, 44 * f.sc, 0, 0, 7); lc.fill(); }
      drawFighter(lc, f, camX, GROUND, tick);
      kussZeichen(f, camX, tick);
    }
    // Teilchen
    for (const q of G.parts) {
      const x = q.x - camX;
      if (q.type === 'heart') heart(lc, x, q.y, 3, '#ff4081');
      else if (q.type === 'fetzen') { lc.save(); lc.translate(x, q.y); lc.rotate(q.life * 0.3); lc.fillStyle = q.col; lc.fillRect(-2.5, -1.5, 5, 3); lc.restore(); }
      else if (q.type === 'knopf') { lc.fillStyle = '#3e2723'; lc.beginPath(); lc.arc(x, q.y, 1.4, 0, 7); lc.fill(); }
      else if (q.type === 'dust') { lc.fillStyle = `rgba(230,225,215,${q.life / 22})`; lc.fillRect(x, q.y, 3, 2); }
      else { lc.fillStyle = '#fff59d'; lc.fillRect(x, q.y, 2, 2); }
    }
    for (const b of G.bursts) {
      const k = b.t / b.life, r = b.size * (0.6 + k * 0.6);
      burstPath(lc, b.x - camX, b.y, r); lc.fillStyle = b.col; lc.globalAlpha = 1 - k * 0.6; lc.fill();
      burstPath(lc, b.x - camX, b.y, r * 0.55); lc.fillStyle = '#ffffff'; lc.fill(); lc.globalAlpha = 1;
    }
  }
  // auf den Bildschirm hochskalieren
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#6ec3f4'; ctx.fillRect(0, 0, W, H / 2); ctx.fillStyle = '#a39e95'; ctx.fillRect(0, H / 2, W, H / 2);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(low, ox, oy, VW * scale, VH * scale);
  // Comic-Wörter gestochen scharf
  if (G) {
    for (const w of G.words) {
      const k = w.t / 45, pop = w.t < 6 ? 0.5 + w.t / 12 : 1;
      const x = ox + (w.x - camX) * scale, y = oy + (w.y - k * 14) * scale;
      ctx.save(); ctx.translate(x, y); ctx.rotate(w.rot); ctx.scale(pop * w.scale, pop * w.scale);
      ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
      ctx.font = `900 ${Math.round(9 * scale)}px "Comic Sans MS", "Chalkboard SE", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const wt = TX(w.text, w.args); ctx.lineWidth = Math.max(4, scale * 1.6); ctx.strokeStyle = w.stroke; ctx.strokeText(wt, 0, 0);
      ctx.fillStyle = w.col; ctx.fillText(wt, 0, 0);
      ctx.restore();
    }
    // Spruch des Gewinners / Auftritt des Lehrers
    if (G.phase === 'end' && G.taunt && G.phaseT > 50 && G.f[G.taunt.w]) speech(G.f[G.taunt.w], T(G.taunt.key), camX);
    if (G.phase === 'intro' && G.bubble && G.f[G.bubble.w]) speech(G.f[G.bubble.w], T(G.bubble.key), camX, '#b71c1c');
    // STOPP-Sprechblase
    if (G.phase === 'end' && G.loser && G.phaseT > 8 && G.loser.state !== 'read') {
      const L = G.loser, x = ox + (L.x - camX) * scale, y = oy + (GROUND - 66 * (L.sc || 1) - 6) * scale;
      const fs = Math.round(11 * scale), txt = T(L.kind === 'teacher' ? 'bub.stopTeacher' : 'bub.stop');
      ctx.font = `900 ${fs}px "Comic Sans MS", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(txt).width + fs;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x - tw / 2, y - fs, tw, fs * 1.9, fs * 0.6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 8, y + fs * 0.9); ctx.lineTo(x, y + fs * 1.6); ctx.lineTo(x + 8, y + fs * 0.9); ctx.fill();
      ctx.fillStyle = '#e53935'; ctx.fillText(txt, x, y - 1);
    }
    updateHud();
  }
}
export function speech(Wf, text, camX, col = '#4a148c') {   // Sprechblase über einer Figur
  const x = ox + (Wf.x - camX) * scale, yb = oy + (GROUND - 70 * (Wf.sc || 1) - 20) * scale;
  const fs = Math.round(7.5 * scale), maxW = 150 * scale, words = text.split(' '), lines = [];
  ctx.font = `800 ${fs}px "Comic Sans MS", sans-serif`;
  let cur = '';
  for (const w2 of words) { const t2 = cur ? cur + ' ' + w2 : w2; if (ctx.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w2; } else cur = t2; }
  if (cur) lines.push(cur);
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width)) + fs * 1.2, th = lines.length * fs * 1.25 + fs * 0.7;
  const bx = Math.max(6, Math.min(W - tw - 6, x - tw / 2)), by = Math.max(70, yb - th);
  ctx.fillStyle = '#fffde7'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bx, by, tw, th, fs * 0.6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, by + th - 1); ctx.lineTo(x, by + th + fs * 0.8); ctx.lineTo(x + 7, by + th - 1); ctx.fill();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, bx + tw / 2, by + fs * 0.35 + fs * 1.25 * (i + 0.5)));
}
export function updateHud() {
  const [p, c] = G.f;
  document.getElementById('hp0').style.width = (p.hp / p.maxHp * 100) + '%';
  document.getElementById('hp1').style.width = (c.hp / c.maxHp * 100) + '%';
  const m0 = document.getElementById('mt0'), m1 = document.getElementById('mt1');
  m0.style.backgroundSize = p.meter + '% 100%'; m1.style.backgroundSize = c.meter + '% 100%';
  m0.classList.toggle('full', p.meter >= 100); m1.classList.toggle('full', c.meter >= 100);
  const bk = document.getElementById('bKiss'); bk.classList.toggle('ready', p.meter >= 100); bk.classList.toggle('half', p.meter >= 50 && p.meter < 100);
  if (bk.textContent !== GIFT_ICON[p.gift]) { bk.textContent = GIFT_ICON[p.gift]; document.getElementById('mi0').textContent = GIFT_ICON[p.gift]; document.getElementById('mi1').textContent = GIFT_ICON[c.gift]; }
  document.getElementById('timer').textContent = Math.ceil(G.timer / 60);
  document.getElementById('wins0').textContent = '⭐'.repeat(G.wins[0]);
  document.getElementById('wins1').textContent = '⭐'.repeat(G.wins[1]);
  if (G.tag) for (const i of [0, 1]) { const b = G.bank[i]; document.getElementById('bhp' + i).style.width = (b ? b.hp / b.maxHp * 100 : 0) + '%'; document.getElementById('bank' + i).classList.toggle('aus', !b || b.hp <= 0); }
}
// Porträts der Kämpfer. Das 3D-Spiel kann eigene Bilder liefern (portraitQuelle.fn: ch, head → Bild-URL oder null).
export const portraitQuelle = { fn: null };
const bildCache = new Map();
function bildZeichnen(cv, url, head) {
  let im = bildCache.get(url); if (!im) { im = new Image(); im.src = url; bildCache.set(url, im); }
  const malen = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = true;
    const f = Math.min(cv.width / im.naturalWidth, cv.height / im.naturalHeight) * (head ? 1 : 0.96), w = im.naturalWidth * f, h = im.naturalHeight * f;
    g.drawImage(im, (cv.width - w) / 2, head ? (cv.height - h) / 2 : cv.height - h - 1, w, h); };
  if (im.complete && im.naturalWidth) malen(); else im.addEventListener('load', malen, { once: true });
}
export function portrait(cv, ch, head = false) {
  const url = portraitQuelle.fn && portraitQuelle.fn(ch, head); if (url) { bildZeichnen(cv, url, head); return; }
  const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  const f = makeFighter(ch, 0, 1, false); f.seed = 0;
  const sc = SCL(ch), tall = ch === 'lama' || ch === 'rentier';
  const draw = (cx, w, h, k) => { cx.save(); cx.translate(w / 2, h - 2); cx.scale(k / sc, k / sc); drawFighter(cx, f, 0, 0, 0); cx.restore(); };
  if (head) {
    const tmp = document.createElement('canvas'); tmp.width = 80; tmp.height = 80;
    draw(tmp.getContext('2d'), 80, 80, tall ? 0.85 : 1);
    g.imageSmoothingEnabled = false; g.drawImage(tmp, tall ? 18 : 22, tall ? 0 : 4, tall ? 44 : 36, tall ? 44 : 36, 0, 0, cv.width, cv.height);
  } else draw(g, cv.width, cv.height, tall ? 0.85 : 1);
}
export function drawFace(id, ch) { portrait(document.getElementById(id), ch, true); }
