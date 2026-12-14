import { CHARS, GROUND } from '../daten/spiel.js';
import { lerp } from '../kern/mathe.js';

// ============================================================
//  Grafik: Kämpfer (Pixel-Figuren mit Gelenken)
// ============================================================
export const R = Math.PI / 180, OUT = '#1b1b1b';
export const sin = a => Math.sin(a * R), cos = a => Math.cos(a * R);
export function line(c, x1, y1, x2, y2, w, col) {
  c.lineWidth = w + 2; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
export function circ(c, x, y, r, col, outline = true) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  if (outline) { c.lineWidth = 1.2; c.strokeStyle = OUT; c.stroke(); }
}
export function ell(c, x, y, rx, ry, col, rot = 0, outline = true) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  if (outline) { c.lineWidth = 1.2; c.strokeStyle = OUT; c.stroke(); }
}
export function poly(c, pts, col, outline = true) {
  c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath();
  c.fillStyle = col; c.fill(); if (outline) { c.lineWidth = 1; c.strokeStyle = OUT; c.stroke(); }
}
export function ext(f) {   // Ausholen 0..1 für Angriffs-Animation
  const m = f.move; if (!m || !m.hits.length) return Math.min(1, f.t / 8);
  const h = m.hits[m.hits.length - 1], first = m.hits[0];
  if (f.t < first.at) return f.t / first.at;
  if (f.t < h.at + h.len) return 1;
  return Math.max(0, 1 - (f.t - h.at - h.len) / Math.max(1, m.total - h.at - h.len));
}
export const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (t, a, b) => cl01((t - a) / (b - a)), smo = x => x * x * (3 - 2 * x);
export function mixP(P, Q, e) { for (const k in Q) P[k] = typeof Q[k] === 'number' ? lerp(P[k] ?? 0, Q[k], e) : (e >= 0.5 ? Q[k] : P[k]); return P; }
// Ablauf aus Schlüsselposen: [Startbild, Pose, Überblenddauer]
export function track(P, t, keys) { for (const [t0, q, d] of keys) if (t >= t0) mixP(P, q, smo(seg(t, t0, t0 + (d || 6)))); return P; }
export const PZ = {
  tuck:   { fT: 125, fS: -5, bT: 115, bS: -15, fU: 110, fF: 40, bU: 95, bF: 30, lean: 35, head: 15 },
  heel:   { fT: 160, fS: 165, bT: -15, bS: -15, fU: 110, fF: 120, bU: 50, bF: 80, lean: -15, head: -5 },
  heelDn: { fT: 70, fS: 70, bT: -10, bS: -25, fU: 80, fF: 100, bU: 40, bF: 70, lean: 12 },
  radUp:  { fU: 170, fF: 178, bU: 160, bF: 170, lean: -6, fT: 25, fS: 10, bT: -15, bS: -20 },
  rad:    { fT: 38, fS: 38, bT: -38, bS: -38, fU: 178, fF: 180, bU: 186, bF: 186, lean: 0, head: 0 },
  crouch: { fT: 78, fS: -28, bT: 42, bS: -52, lean: 14, fU: 30, fF: 20, bU: 20, bF: 10 },
  ball:   { fT: 135, fS: -20, bT: 128, bS: -25, fU: 125, fF: 25, bU: 115, bF: 20, lean: 65, head: 30 },
  upper:  { fU: 172, fF: 178, bU: 20, bF: 70, lean: -10, fT: 8, fS: -4, bT: -22, bS: -30, face: 'tense' },
  sitAir: { fT: 92, fS: 92, bT: 84, bS: 84, fU: 165, fF: 172, bU: 150, bF: 165, lean: -18, face: 'happy' },
  sit:    { fT: 90, fS: 90, bT: 84, bS: 86, lean: 6, fU: 15, fF: 25, bU: 10, bF: 20, head: 6, face: 'stop' },
};
export const GUARD = { lean: 0, fT: 12, fS: -4, bT: -14, bS: -22, fU: 38, fF: 150, bU: 22, bF: 140, head: 0, drop: 0, face: 'normal' };
export function pose(f, tick) {
  const P = Object.assign({}, GUARD);
  const bob = Math.sin(tick * 0.12 + f.seed) * 1.2;
  switch (f.state) {
    case 'idle': case 'block': P.drop = bob * 0.6;
      if (f.state === 'block') Object.assign(P, { fU: 70, fF: 165, bU: 62, bF: 170, lean: -6, face: 'tense' });
      break;
    case 'walk': {
      const s = Math.sin(f.walk), c = Math.cos(f.walk);
      P.fT = 24 * s; P.fS = P.fT - 8 - 18 * Math.max(0, -c); P.bT = -24 * s; P.bS = P.bT - 8 - 18 * Math.max(0, c);
      P.fU = 30 + 10 * s; P.bU = 20 - 10 * s; break;
    }
    case 'crouch': Object.assign(P, { fT: 78, fS: -28, bT: 42, bS: -52, lean: 14, drop: 2 }); break;
    case 'jump': Object.assign(P, { fT: 62, fS: -18, bT: 18, bS: -44, fU: 70, fF: 160, bU: 50, bF: 150 }); break;
    case 'hit': Object.assign(P, { lean: -22, fU: 120, fF: 175, bU: 100, bF: 160, head: -14, face: 'hurt', fT: 20, fS: 0, bT: -20, bS: -10 }); break;
    case 'giveup': Object.assign(P, { fT: 85, fS: -40, bT: 70, bS: -60, lean: 6, drop: 4, fU: 162, fF: 176, bU: 150, bF: 172, face: 'stop' }); break;
    case 'victory': {
      const u = Math.abs(Math.sin(tick * 0.15));
      Object.assign(P, { fU: 165, fF: 175, bU: 150, bF: 165, face: 'happy' }); P.drop = -u * 3; break;
    }
    case 'intro_point': {   // Lehrer zeigt mit dem Finger auf den Schüler
      const t = f.t; track(P, t, [[0, { fU: 90, fF: 88, bU: -40, bF: 45, lean: 9, face: 'tense' }, 8]]);
      P.fU += 6 * Math.sin(t * 0.35); P.fF = P.fU - 2; P.head = -4 + 3 * Math.sin(t * 0.35); P.point = true; break;
    }
    case 'intro_wag': {     // erhobener Zeigefinger
      const t = f.t; track(P, t, [[0, { fU: 150, fF: 178, bU: -40, bF: 45, lean: 4, face: 'tense' }, 6]]);
      P.fF = 178 + 14 * Math.sin(t * 0.5); P.point = true; break;
    }
    case 'scared': {
      const t = f.t; track(P, t, [[0, { lean: -10, fU: 75, fF: 165, bU: 65, bF: 160, fT: 20, fS: -10, bT: -18, bS: -30, face: 'scared', head: -6 }, 6]]);
      P.dx = Math.sin(t * 1.7) * 0.6; P.sweat = true; break;
    }
    case 'dance': {         // Hände in die Höhe + Hüftschwung
      const t = f.t, ph = t * 2 * Math.PI / 32, s = Math.sin(ph), s2 = Math.sin(ph * 2), e = smo(seg(t, 0, 8));
      mixP(P, { fU: 138 + 12 * s2, fF: 158 + 10 * s2, bU: 212 - 12 * s2, bF: 196 - 10 * s2, lean: -7 * s, head: 5 * s2, face: 'happy',
        fT: 8 + 16 * Math.max(0, s), fS: -4 - 20 * Math.max(0, s), bT: -8 + 16 * Math.max(0, -s), bS: -18 - 20 * Math.max(0, -s) }, e);
      P.dx = 3.5 * s * e; P.drop = 2 * Math.abs(s); P.dy = -10 * Math.sin(Math.PI * seg(t, 0, 14)); break;
    }
    case 'read': {          // hinsetzen, Buch hinter dem Rücken hervorholen, lesen
      const t = f.t;
      track(P, t, [[0, PZ.sit, 16], [18, { bU: -80, bF: -50, head: -5 }, 10], [34, { bU: 55, bF: 105, fU: 50, fF: 108, head: 20, lean: 12 }, 10]]);
      P.face = t < 18 ? 'stop' : t < 46 ? 'normal' : 'read';
      P.book = t < 29 ? null : t < 38 ? 'back' : t < 46 ? 'closed' : 'open';
      P.page = ((t - 46) % 70) / 16; P.drop = 0; break;
    }
    case 'attack': {
      const e = ext(f), m = f.move;
      switch (m.anim) {
        case 'punch': P.fU = lerp(38, 90, e); P.fF = lerp(150, 90, e); P.lean = 10 * e; P.fT = 18; P.bT = -22; break;
        case 'kick': P.fT = lerp(12, 92, e); P.fS = lerp(-4, 96, e); P.bT = -12; P.bS = -14; P.lean = -16 * e; P.fU = 60; P.fF = 110; P.bU = -20; P.bF = 20; break;
        case 'lowkick': Object.assign(P, { bT: 50, bS: -48, lean: 6, drop: 6 }); P.fT = lerp(70, 88, e); P.fS = lerp(-20, 90, e); break;
        case 'airkick': Object.assign(P, { fT: 80, fS: 85, bT: 20, bS: -50, lean: -10, fU: 100, fF: 120 }); break;
        case 'wirbel': {
          const k = f.t < 10 ? 0 : f.t < 17 ? 1 : 2, local = f.t - [4, 11, 19][k], pe = local < 0 ? 0 : local < 5 ? 1 : Math.max(0, 1 - (local - 5) / 6);
          if (k === 1) { P.bU = lerp(22, 90, pe); P.bF = lerp(140, 90, pe); P.fU = 40; P.fF = 150; }
          else { P.fU = lerp(38, k === 2 ? 110 : 90, pe); P.fF = lerp(150, k === 2 ? 110 : 90, pe); }
          P.lean = 12 * pe; P.fT = 20; P.bT = -24; break;
        }
        case 'rakete': Object.assign(P, { fT: 110, fS: 130, bT: -10, bS: -30, lean: -24, fU: 140, fF: 170, bU: -30, bF: 0 }); break;
        case 'dash': { const head = ['bock', 'nashorn', 'rentier'].includes(f.ch);
          Object.assign(P, { lean: head ? 48 : 32, fT: 40, fS: 0, bT: -40, bS: -60, fU: head ? -20 : 92, fF: head ? 0 : 92, bU: -30, bF: -10 }); break; }
        case 'cast': P.fU = lerp(38, 90, e); P.fF = lerp(150, 90, e); P.bU = lerp(22, 85, e); P.bF = lerp(140, 85, e); P.lean = 8 * e;
          if (f.ch === 'drache' || f.ch === 'lama' || f.ch === 'elefant') P.head = 12 * e; break;
        case 'sturm': Object.assign(P, { lean: 34, fT: 45, fS: 5, bT: -45, bS: -65, fU: 92, fF: 92, bU: -40, bF: -20 }); break;
        case 'feger': Object.assign(P, { bT: 55, bS: -50, lean: 12, drop: 8, fU: 60, fF: 30, bU: -10, bF: 10 });
          P.fT = lerp(70, 96, e); P.fS = lerp(-20, 96, e); break;
        case 'hammer': if (f.t < 12) Object.assign(P, { fU: 172, fF: 182, bU: 160, bF: 176, fT: 60, fS: -20, bT: 20, bS: -40, lean: -10 });
          else Object.assign(P, { fU: 105, fF: 70, bU: 100, bF: 65, fT: 50, fS: 0, bT: 10, bS: -30, lean: 22 }); break;
        case 'wurf': if (f.t < 18) Object.assign(P, { lean: 12, fU: 80, fF: 100, bU: 72, bF: 95, fT: 30, fS: -10, bT: -30, bS: -40, drop: 3, face: 'tense' });
          else Object.assign(P, { lean: -26, fU: 175, fF: 200, bU: 165, bF: 190, fT: 20, fS: 0, bT: -25, bS: -35, face: 'happy' }); break;
        case 'salto': { const t = f.t;   // Vorwärtssalto in der Luft, dann Fersen-Hammer bis zur Landung
          track(P, t, [[0, PZ.tuck, 4], [18, PZ.heel, 5], [27, PZ.heelDn, 5]]); P.rot = 360 * smo(seg(t, 1, 19)); P.face = 'tense'; break; }
        case 'rad': { const t = f.t;     // Radschlag nach vorn
          track(P, t, [[0, PZ.radUp, 6], [6, PZ.rad, 5], [30, GUARD, 10]]);
          P.rot = 360 * smo(seg(t, 6, 30)); P.dy = -9 * Math.sin(Math.PI * smo(seg(t, 6, 30))); P.face = 'tense'; break; }
        case 'rolle': { const t = f.t;   // Purzelbaum + Aufwärtshaken
          track(P, t, [[0, PZ.crouch, 6], [6, PZ.ball, 4], [28, PZ.crouch, 4], [31, PZ.upper, 4], [40, GUARD, 6]]);
          P.rot = 360 * smo(seg(t, 7, 28)); P.dy = t >= 6 && t < 29 ? -4 : t >= 31 && t < 41 ? -14 * Math.sin(Math.PI * seg(t, 31, 41)) : 0; break; }
        case 'muehle': { const t = f.t;  // Windmühle: Arme kreisen
          const e2 = smo(seg(t, 0, 5)) * (1 - smo(seg(t, 40, 48))), ph = (t - 3) * 26, s = Math.sin(t * 0.45), c2 = Math.cos(t * 0.45);
          mixP(P, { fU: 90 + ph, fF: 90 + ph, bU: 270 + ph, bF: 270 + ph, lean: 12, face: 'tense',
            fT: 22 * s, fS: 22 * s - 8 - 14 * Math.max(0, -c2), bT: -22 * s, bS: -22 * s - 8 - 14 * Math.max(0, c2) }, e2); break; }
        case 'bombe': track(P, f.t, [[0, PZ.sitAir, 5]]); break;   // Popo voraus nach unten
        case 'bombeLand': { const t = f.t;
          track(P, t, [[0, { ...PZ.sit, face: 'happy' }, 1], [14, GUARD, 12]]); P.dy = t < 10 ? -6 * Math.sin(Math.PI * seg(t, 0, 10)) : 0; break; }
        case 'kiss': if (f.gift && f.gift !== 'kiss') { P.lean = 10 * e; P.fU = lerp(38, 85, e); P.fF = lerp(150, 80, e); P.face = 'happy'; break; }
          P.lean = 26 * e; P.fU = -30; P.fF = -20; P.bU = -40; P.bF = -30; P.head = 8 * e; P.face = e > 0.8 ? 'kiss' : 'normal'; P.fT = 30; P.bT = -20; break;
      }
      break;
    }
  }
  if (f.state === 'jump' || (f.state === 'attack' && f.y < 0)) P.drop = 0;
  return P;
}
export function drawFighter(c, f, camX, groundY = GROUND, tick = 0) {
  const ch = CHARS[f.ch], P = pose(f, tick), sc = ch.scale || 1, of = ch.outfit || 'hoodie';
  c.save(); c.translate(Math.round(f.x - camX), groundY + f.y); c.scale(f.dir * sc, sc); c.translate(0, -groundY);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const TH = 13, SH = 13, neck = ch.neck || 0, skirt = of === 'skirt' || of === 'dress';
  const depth = (T, S) => cos(T) * TH + cos(S) * SH;
  const hipY = groundY - Math.max(depth(P.fT, P.fS), depth(P.bT, P.bS)) + P.drop;
  if (P.dx || P.dy) c.translate(P.dx || 0, P.dy || 0);
  if (P.rot) { const py = hipY - 6; c.translate(0, py); c.rotate(P.rot * R); c.translate(0, -py); }
  const tp = k => [sin(P.lean) * 20 * k, hipY - cos(P.lean) * 20 * k];   // Punkt auf dem Oberkörper (0 = Hüfte, 1 = Schulter)
  const [sx, sy] = tp(1);
  const hx = sx + sin(P.lean + P.head) * (12 + neck), hy = sy - cos(P.lean + P.head) * (12 + neck);
  const shoe = () => {
    c.fillStyle = OUT; c.fillRect(-4, -3.5, 11, 6);
    switch (ch.shoes) {
      case 'sandal': c.fillStyle = '#ffffff'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = '#8d6e63'; c.fillRect(-3, 0.5, 9, 1.5); c.fillRect(-1, -2.5, 1.5, 3); c.fillRect(3, -2.5, 1.5, 3); break;
      case 'leather': c.fillStyle = '#3e2723'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = '#6d4c41'; c.fillRect(0, -2, 3, 1); break;
      case 'flat': c.fillStyle = '#4e342e'; c.fillRect(-3, -1.5, 9, 3); break;
      case 'bare': c.fillStyle = '#3e2723'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = ch.fur; c.fillRect(-3, -2.5, 9, 2); break;
      default: c.fillStyle = ch.shoe; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = ch.sole; c.fillRect(-3, 0.5, 9, 1.5);
    }
  };
  const leg = (ox, T, S, pc) => {
    const kx = ox + sin(T) * TH, ky = hipY + cos(T) * TH, fx = kx + sin(S) * SH, fy = ky + cos(S) * SH;
    const w = skirt ? 4 : 6;
    line(c, ox, hipY, kx, ky, w, pc); line(c, kx, ky, fx, fy, w - 0.5, pc);
    if (ch.shoes === 'sandal') line(c, kx + sin(S) * SH * 0.45, ky + cos(S) * SH * 0.45, fx, fy, 4.5, '#ffffff');   // weiße Socken, Hochwasserhose
    c.save(); c.translate(fx, fy); shoe(); c.restore();
  };
  const arm = (U, F, sleeve, fist, front) => {
    const a1 = U + P.lean, a2 = F + P.lean;
    const ex = sx + sin(a1) * 10, ey = sy + cos(a1) * 10, wx = ex + sin(a2) * 10, wy = ey + cos(a2) * 10;
    line(c, sx, sy, ex, ey, of === 'gi' ? 6 : 5, sleeve);
    line(c, ex, ey, wx, wy, of === 'gi' ? 5.5 : 4.5, of === 'nerd' ? ch.fur : sleeve);   // Streber: kurze Ärmel
    if (front && P.point) line(c, wx, wy, wx + sin(a2) * 6.5, wy + cos(a2) * 6.5, 1.9, ch.fur);   // Zeigefinger
    circ(c, wx, wy, fist && !P.point ? 3.6 : 2.8, ch.fur);
    if (!front && P.book === 'back') bookClosed(c, wx, wy - 2, 0.5);
    if (!front || f.state !== 'attack') return;
    if (f.moveKey === 'kiss' && f.gift === 'apple') { circ(c, wx + 3, wy - 1, 3.6, '#e53935'); c.fillStyle = '#43a047'; c.fillRect(wx + 3, wy - 7, 2, 3); }
    if (f.moveKey === 'kiss' && f.gift === 'star') star(c, wx + 3, wy - 1, 5, '#ffd600');
    if (f.moveKey === 'dash' && f.ch === 'fuchs') { line(c, wx, wy, wx + 16, wy - 2, 2.5, '#ffeb3b'); }   // Lineal
  };
  // hinter der Figur: Schwanz / Flügel
  if (f.ch === 'drache') {
    c.lineWidth = 7; c.strokeStyle = OUT; c.beginPath(); c.moveTo(-3, hipY - 2); c.quadraticCurveTo(-18, hipY - 12, -26, hipY + 4 + Math.sin(tick * 0.1) * 2); c.stroke();
    c.lineWidth = 5; c.strokeStyle = ch.fur; c.stroke();
    for (let i = 0; i < 3; i++) poly(c, [-10 - i * 6, hipY - 8 + i * 2, -13 - i * 6, hipY - 14 + i * 3, -16 - i * 6, hipY - 6 + i * 3], '#26a69a');
  } else if (f.ch === 'gargol') {
    const fl = Math.sin(tick * 0.18) * 3;
    poly(c, [sx - 2, sy + 2, sx - 20, sy - 14 - fl, sx - 15, sy - 5, sx - 23, sy + 1 - fl * 0.5, sx - 13, sy + 4, sx - 18, sy + 11, sx - 5, sy + 9], ch.furDark);
    c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - 2, sy + 2); c.lineTo(sx - 15, sy - 5); c.moveTo(sx - 2, sy + 2); c.lineTo(sx - 13, sy + 4); c.stroke();
  } else if (f.ch === 'bock') {
    poly(c, [-5, hipY - 4, -11, hipY - 12, -8, hipY - 2], ch.fur);
  } else if (ch.tail === 'bushy') {
    const w = Math.sin(tick * 0.12) * 2;
    ell(c, -13, hipY - 1 + w, 9, 4.5, ch.fur, -0.4); ell(c, -20, hipY - 4 + w, 3.5, 3, f.ch === 'fuchs' ? '#ffffff' : ch.light, -0.4);
  } else if (ch.tail === 'rat' || ch.tail === 'thin') {
    c.lineWidth = 2.2; c.strokeStyle = ch.tail === 'rat' ? '#f48fb1' : ch.furDark; c.beginPath(); c.moveTo(-4, hipY - 2);
    c.quadraticCurveTo(-16, hipY + 2, -22, hipY - 8 + Math.sin(tick * 0.15) * 2); c.stroke();
  } else if (ch.tail === 'curl') {
    c.lineWidth = 1.8; c.strokeStyle = ch.furDark; c.beginPath(); c.arc(-8, hipY - 4, 3, 0, 5); c.stroke();
  } else if (ch.tail === 'fluffy') { circ(c, -7, hipY - 4, 4, ch.fur); }
  else if (ch.tail === 'stub') { circ(c, -6, hipY - 3, 2.5, ch.furDark); }
  else { circ(c, -6, hipY - 3, ch.tail === 'small' ? 2 : 3, ch.fur); }
  // hinterer Arm + Beine
  arm(P.bU, P.bF, ch.hoodieDark, false, false);
  leg(-3, P.bT, P.bS, ch.pantsDark);
  leg(3, P.fT, P.fS, ch.pants);
  // Oberkörper je nach Kleidung
  const [ax, ay] = tp(0.1), [bx, by] = tp(0.9);
  if (of === 'hoodie') {
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);
    const [px, py] = tp(0.3); c.fillStyle = ch.hoodieDark; c.fillRect(px - 4, py - 3, 9, 4);
    c.fillStyle = '#ffffff'; c.fillRect(sx + 1, sy + 3, 1, 4); c.fillRect(sx + 4, sy + 3, 1, 4);
  } else if (of === 'nerd') {
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);                        // Hemd
    const [mx, my] = tp(0.6); line(c, 0, hipY - 1, mx, my, 14.5, ch.pants);    // Hochwasserhose bis zur Brust
    c.lineWidth = 1.5; c.strokeStyle = OUT; c.beginPath(); c.moveTo(mx - 7, my); c.lineTo(mx + 7, my); c.stroke();
    const [qx, qy] = tp(0.78); c.fillStyle = '#ffffff'; c.fillRect(qx + 1, qy - 2, 4, 4);   // Kugelschreiber-Etui
    c.fillStyle = '#1e88e5'; c.fillRect(qx + 1.5, qy - 4, 1, 3); c.fillStyle = '#e53935'; c.fillRect(qx + 3.5, qy - 4, 1, 3);
    c.fillStyle = '#ffffff'; poly(c, [sx - 3, sy + 2, sx, sy + 5, sx + 3, sy + 2], '#ffffff');   // Kragen
  } else if (of === 'suit') {
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    poly(c, [sx - 2, sy + 1, sx + 4, sy + 1, sx + 1, sy + 9], ch.shirt);
    line(c, sx + 1, sy + 3, sx + 1 + sin(P.lean) * 2, sy + 12, 1.6, ch.tie);
  } else if (of === 'vest') {
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.shirt);
    line(c, ax, ay, bx, by, 12, ch.hoodie);
    for (let k = 0.25; k < 0.85; k += 0.2) { const [vx, vy] = tp(k); c.fillStyle = ch.hoodieDark; c.fillRect(vx - 5, vy, 10, 1); }
    line(c, sx + 1, sy + 3, sx + 1 + sin(P.lean) * 2, sy + 11, 1.6, ch.tie);
  } else if (of === 'skirt') {
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    line(c, ax + 1, ay, bx + 1, by, 4, ch.shirt);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#ffffff'; c.fillRect(sx - 3 + i * 2, sy + 3 + (i % 2), 1.4, 1.4); }   // Perlenkette
    poly(c, [-8, hipY - 3, 8, hipY - 3, 12, hipY + 13, -12, hipY + 13], ch.skirt);
  } else if (of === 'dress') {
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);
    poly(c, [-8, hipY - 3, 8, hipY - 3, 13, hipY + 18, -13, hipY + 18], ch.skirt);
    line(c, sx - 4, sy + 1, sx + 5, sy + 1, 3.5, ch.scarf); line(c, sx + 4, sy + 1, sx + 6, sy + 9, 3, ch.scarf);
  } else if (of === 'gi') {
    line(c, 0, hipY - 2, sx, sy + 2, 16, ch.hoodie);
    c.strokeStyle = '#9e9e9e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx - 4, sy + 2); c.lineTo(ax + 3, ay - 3); c.moveTo(sx + 5, sy + 2); c.lineTo(ax - 2, ay - 5); c.stroke();
    const [gx, gy] = tp(0.12); line(c, gx - 7, gy, gx + 7, gy, 2.6, '#212121');   // schwarzer Gürtel
    line(c, gx + 2, gy, gx + 5, gy + 6, 1.8, '#212121'); line(c, gx + 2, gy, gx - 1, gy + 6, 1.8, '#212121');
  }
  if (neck) { line(c, sx, sy, hx - sin(P.lean) * 4, hy + 5, 7, ch.fur); if (ch.scarf) line(c, sx - 4, sy - 1, sx + 5, sy - 1, 3.5, ch.scarf); }
  // Kopf (+ Brille)
  const E = drawHead(c, f.ch, ch, hx, hy, P.face, tick);
  if (ch.glasses && E) glasses(c, E[0], E[1]);
  if (P.sweat) for (let i = 0; i < 2; i++) { const k = ((tick + i * 17) % 34) / 34; c.globalAlpha = 1 - k; drop(c, hx - 9 - i * 4, hy - 9 + i * 5 + k * 9); c.globalAlpha = 1; }
  if (P.book === 'closed' || P.book === 'open') {
    const hp = (U, F) => { const a1 = U + P.lean, a2 = F + P.lean, ex = sx + sin(a1) * 10, ey = sy + cos(a1) * 10; return [ex + sin(a2) * 10, ey + cos(a2) * 10]; };
    const [ax2, ay2] = hp(P.fU, P.fF), [bx2, by2] = hp(P.bU, P.bF), mx = (ax2 + bx2) / 2 + 2, my = (ay2 + by2) / 2 + 1;
    if (P.book === 'closed') bookClosed(c, mx, my, 0.1); else bookOpen(c, mx, my, P.page);
  }
  // vorderer Arm
  arm(P.fU, P.fF, ch.hoodie, f.state === 'attack', true);
  c.restore();
}
export function drop(c, x, y) {   // Schweißtropfen
  c.fillStyle = '#4fc3f7'; c.beginPath(); c.moveTo(x, y - 2.6); c.quadraticCurveTo(x + 1.9, y, x, y + 1.6); c.quadraticCurveTo(x - 1.9, y, x, y - 2.6); c.fill();
  c.strokeStyle = '#0277bd'; c.lineWidth = 0.5; c.stroke();
}
export function bookClosed(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#c62828'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.roundRect(-4.5, -6, 9, 12, 1.2); c.fill(); c.stroke();
  c.fillStyle = '#fffde7'; c.fillRect(3, -5, 1.3, 10); c.fillStyle = '#fdd835'; c.fillRect(-4.5, -1.2, 7.5, 1.7);
  c.restore();
}
export function bookOpen(c, x, y, page) {   // aufgeschlagenes Buch, blättert ab und zu um
  c.save(); c.translate(x, y); c.rotate(-0.12);
  c.fillStyle = '#c62828'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.roundRect(-10.5, -7, 21, 13.5, 1.6); c.fill(); c.stroke();
  const pg = (pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = '#fffdf3'; c.fill(); c.strokeStyle = '#8d6e63'; c.lineWidth = 0.5; c.stroke(); };
  pg([-9.6, -6.3, -0.3, -5.4, -0.3, 5.6, -9.6, 5.2]); pg([9.6, -6.3, 0.3, -5.4, 0.3, 5.6, 9.6, 5.2]);
  c.strokeStyle = '#b0bec5'; c.lineWidth = 0.55;
  for (let i = 0; i < 4; i++) { const yy = -3.4 + i * 2.2; c.beginPath(); c.moveTo(-8.4, yy); c.lineTo(-1.6, yy + 0.4); c.moveTo(1.6, yy + 0.4); c.lineTo(8.4, yy); c.stroke(); }
  if (page < 1) { const k = Math.cos(page * Math.PI), lift = Math.sin(page * Math.PI) * 2; pg([0, -5.4, 9.4 * k, -6.3 - lift, 9.4 * k, 5.2 - lift, 0, 5.6]); }
  c.restore();
}
export function star(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = OUT; c.stroke();
}
export function glasses(c, x, y) {   // dicke Streber-Brille
  c.fillStyle = 'rgba(200,230,255,.35)'; c.beginPath(); c.arc(x, y, 3.8, 0, 7); c.fill();
  c.lineWidth = 1.8; c.strokeStyle = '#111'; c.stroke();
  c.beginPath(); c.moveTo(x - 3.6, y - 1); c.lineTo(x - 9, y - 2); c.moveTo(x + 3.6, y); c.lineTo(x + 6, y + 0.5); c.stroke();
  c.fillStyle = '#ffffff'; c.fillRect(x + 1, y - 2.5, 1.5, 1.5);
}
export function eyes(c, x, y, face, col = '#111') {
  if (face === 'hurt') { c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 2, y - 2); c.lineTo(x + 2, y + 2); c.moveTo(x + 2, y - 2); c.lineTo(x - 2, y + 2); c.stroke(); return; }
  if (face === 'kiss' || face === 'stop') { c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y + (face === 'kiss' ? 0 : 1), 2, Math.PI * (face === 'kiss' ? 1 : 0), Math.PI * (face === 'kiss' ? 2 : 1)); c.stroke(); return; }
  if (face === 'read') { c.strokeStyle = '#111'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y - 0.6, 2.1, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); return; }
  if (face === 'scared') { circ(c, x, y, 3, '#fff'); circ(c, x + 0.3, y + 0.2, 1, col, false); return; }
  circ(c, x, y, 2.2, col, false); c.fillStyle = '#fff'; c.fillRect(x, y - 1.5, 1, 1);
}
export function mouth(c, x, y, face) {
  c.strokeStyle = '#3e0000'; c.lineWidth = 1.2; c.beginPath();
  if (face === 'happy') { c.arc(x, y - 1, 2.5, 0.1 * Math.PI, 0.9 * Math.PI); }
  else if (face === 'hurt' || face === 'stop' || face === 'scared') { c.ellipse(x, y, 1.6, 2, 0, 0, Math.PI * 2); }
  else if (face === 'kiss') { c.stroke(); heart(c, x + 3, y, 3.2, '#ec407a'); return; }
  else { c.moveTo(x - 2, y); c.lineTo(x + 2, y - 0.5); }
  c.stroke();
}
export function heart(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.4, x, y - s * 0.4);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.2, x, y + s); c.fill();
}
export function drawHead(c, key, ch, x, y, face, tick) {
  let E = null;
  const open = face === 'normal' || face === 'tense' || face === 'happy';
  if (key === 'baer') {
    circ(c, x - 6, y - 9, 4.2, ch.fur); circ(c, x - 6, y - 9, 2, ch.light, false);
    circ(c, x + 4, y - 10, 4.2, ch.fur); circ(c, x + 4, y - 10, 2, ch.light, false);
    circ(c, x, y, 11, ch.fur);
    ell(c, x + 6, y + 3, 5.5, 4, ch.light);
    circ(c, x + 10.5, y + 1, 2, '#111', false);
    eyes(c, x + 3, y - 3, face); mouth(c, x + 7, y + 5.5, face);
  } else if (key === 'gargol') {
    poly(c, [x - 3, y - 8, x - 8, y - 18, x + 1, y - 10], '#5d6672');
    poly(c, [x + 3, y - 9, x + 3, y - 19, x + 7, y - 8], '#5d6672');
    poly(c, [x - 8, y - 3, x - 17, y - 10, x - 7, y - 7], ch.fur);
    circ(c, x, y, 10, ch.fur);
    c.strokeStyle = ch.furDark; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x - 3, y + 1); c.lineTo(x - 4, y - 2); c.stroke();
    ell(c, x + 7, y + 3, 5.5, 4, ch.light);
    poly(c, [x + 6, y + 6, x + 7, y + 9, x + 8, y + 6], '#fff', false);
    c.fillStyle = OUT; c.fillRect(x, y - 6, 8, 1.6);
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 4, y - 2, 2.4, '#ffeb3b', false); circ(c, x + 4.5, y - 2, 1, '#ff6f00', false); }
    else eyes(c, x + 4, y - 2, face);
    mouth(c, x + 9, y + 4, face === 'normal' ? 'none' : face);
  } else if (key === 'drache') {
    for (let i = 0; i < 4; i++) poly(c, [x - 6, y - 8 + i * 5, x - 16 - (i % 2) * 3, y - 6 + i * 5, x - 7, y - 4 + i * 5], '#26a69a');
    c.lineWidth = 4; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x - 1, y - 8); c.quadraticCurveTo(x - 6, y - 18, x - 14, y - 17); c.stroke();
    c.lineWidth = 2.4; c.strokeStyle = '#ffca28'; c.stroke();
    circ(c, x, y, 10, ch.fur);
    c.fillStyle = OUT; c.beginPath(); c.roundRect(x + 1, y - 3, 15, 10, 3); c.fill();
    c.fillStyle = ch.fur; c.beginPath(); c.roundRect(x + 2, y - 2, 13, 8, 3); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(x + 5 + i * 3, y + 4, 2, 2);
    c.fillStyle = OUT; c.fillRect(x + 13, y - 1, 1.5, 1.5);
    c.strokeStyle = '#ffca28'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 14, y + 1); c.quadraticCurveTo(x + 20, y + 2, x + 21, y + 8 + Math.sin(tick * 0.2)); c.stroke();
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 2, y - 4, 3, '#fff'); circ(c, x + 3, y - 4, 1.5, '#111', false); }
    else eyes(c, x + 2, y - 4, face);
    if (face === 'kiss') heart(c, x + 18, y + 2, 3.2, '#ec407a');
    if (face === 'stop' || face === 'hurt') { c.fillStyle = '#3e0000'; c.fillRect(x + 6, y + 3, 6, 2); }
  } else if (key === 'bock') {
    c.lineWidth = 4.5; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x - 1, y - 7); c.quadraticCurveTo(x - 6, y - 18, x - 14, y - 9); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#c8a165'; c.stroke();
    ell(c, x - 7, y - 1, 5.5, 2.2, ch.furDark, -0.3);
    circ(c, x, y, 9, ch.fur);
    ell(c, x + 7, y + 3, 7, 4.8, ch.fur);
    circ(c, x + 13, y + 2, 1.8, '#f48fb1', false);
    poly(c, [x + 3, y + 7, x + 7, y + 16, x + 10, y + 7], '#d7d2c3');
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 2, y - 2, 2.4, '#fdd835'); c.fillStyle = '#111'; c.fillRect(x + 0.6, y - 2.6, 3, 1.2); }
    else eyes(c, x + 2, y - 2, face);
    mouth(c, x + 9, y + 6, face);
  } else if (key === 'wolf') {
    poly(c, [x - 6, y - 6, x - 9, y - 18, x - 1, y - 9], ch.fur); poly(c, [x + 1, y - 8, x + 2, y - 18, x + 6, y - 7], ch.fur);
    circ(c, x, y, 9.5, ch.fur);
    ell(c, x + 8, y + 3, 8, 4.2, ch.fur); ell(c, x + 8, y + 5.5, 6, 2, ch.light, 0, false);
    poly(c, [x - 8, y + 3, x - 3, y + 9, x + 1, y + 5], ch.light, false);
    circ(c, x + 15.5, y + 1.5, 2, '#111', false);
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
  } else if (key === 'luchs') {
    poly(c, [x - 5, y - 7, x - 7, y - 17, x - 1, y - 9], ch.fur); line(c, x - 7, y - 17, x - 7, y - 21, 1, '#111');
    poly(c, [x + 1, y - 8, x + 3, y - 18, x + 6, y - 7], ch.fur); line(c, x + 3, y - 18, x + 3, y - 22, 1, '#111');
    poly(c, [x - 9, y, x - 13, y + 7, x - 6, y + 5, x - 7, y + 10, x - 1, y + 7], ch.light);
    circ(c, x, y, 10, ch.fur);
    c.fillStyle = ch.furDark; for (const [dx, dy] of [[-5, -4], [-3, 3], [-6, 1], [1, -6]]) c.fillRect(x + dx, y + dy, 1.6, 1.6);
    ell(c, x + 6, y + 3, 5, 3.8, ch.light); circ(c, x + 10.5, y + 1.5, 1.6, '#e57373', false);
    c.strokeStyle = '#555'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 8, y + 4); c.lineTo(x + 15, y + 3); c.moveTo(x + 8, y + 5); c.lineTo(x + 15, y + 6); c.stroke();
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 7, y + 6, face);
  } else if (key === 'erdmann') {
    ell(c, x, y, 8, 9.5, ch.fur); circ(c, x - 5, y - 3, 2.5, ch.furDark);
    poly(c, [x + 4, y - 2, x + 14, y + 3, x + 4, y + 6], ch.fur);
    circ(c, x + 13.5, y + 3, 1.6, '#3e2723', false);
    ell(c, x + 3, y - 2, 3.8, 3.2, '#5d4037', 0, false);
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face, open ? '#000' : '#111'); mouth(c, x + 8, y + 5, face);
  } else if (key === 'fuchs') {
    poly(c, [x - 5, y - 6, x - 9, y - 19, x - 1, y - 9], ch.fur); poly(c, [x - 8, y - 16, x - 9, y - 19, x - 6, y - 15], '#111', false);
    poly(c, [x + 1, y - 8, x + 3, y - 19, x + 6, y - 7], ch.fur); poly(c, [x + 2.5, y - 16, x + 3, y - 19, x + 4.5, y - 16], '#111', false);
    circ(c, x, y, 9.5, ch.fur);
    poly(c, [x - 6, y + 2, x + 2, y + 9, x + 7, y + 3], '#ffffff', false);
    ell(c, x + 8, y + 3, 7.5, 4, ch.fur); ell(c, x + 8, y + 5.5, 5.5, 1.8, '#ffffff', 0, false);
    circ(c, x + 15, y + 1.5, 1.9, '#111', false);
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
  } else if (key === 'ratte') {
    circ(c, x - 4, y - 9, 5.5, ch.fur); circ(c, x - 4, y - 9, 3.3, '#f8bbd0', false);
    ell(c, x, y, 9, 8.5, ch.fur);
    poly(c, [x + 3, y - 3, x + 16, y + 3, x + 3, y + 7], ch.fur);
    circ(c, x + 16, y + 3, 1.9, '#f06292', false);
    c.fillStyle = '#ffffff'; c.fillRect(x + 9, y + 5.5, 2, 3); c.strokeStyle = OUT; c.lineWidth = 0.6; c.strokeRect(x + 9, y + 5.5, 2, 3);
    c.strokeStyle = '#555'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 12, y + 3); c.lineTo(x + 20, y + 1); c.moveTo(x + 12, y + 4); c.lineTo(x + 20, y + 6); c.stroke();
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face);
  } else if (key === 'nashorn') {
    poly(c, [x - 5, y - 7, x - 8, y - 14, x - 2, y - 9], ch.fur);
    ell(c, x + 1, y, 11, 9.5, ch.fur); ell(c, x + 10, y + 3, 8, 6, ch.fur);
    poly(c, [x + 11, y - 3, x + 19, y - 15, x + 17, y - 1], '#efebe9'); poly(c, [x + 7, y - 6, x + 10, y - 11, x + 10, y - 5], '#efebe9');
    c.fillStyle = '#3e2723'; c.fillRect(x + 6, y + 6, 9, 1.6);   // Schnurrbart
    c.strokeStyle = ch.furDark; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 6, y + 3); c.lineTo(x - 2, y + 5); c.moveTo(x - 7, y); c.lineTo(x - 3, y + 1); c.stroke();
    circ(c, x + 16, y + 3, 0.9, '#111', false);
    E = [x + 2, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 11, y + 8, face);
  } else if (key === 'elefant') {
    ell(c, x - 6, y + 1, 7.5, 10, ch.fur); ell(c, x - 6, y + 1, 4.5, 7, '#f8bbd0', 0, false);
    circ(c, x, y, 10, ch.fur);
    c.lineWidth = 7; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x + 8, y + 1); c.quadraticCurveTo(x + 17, y + 4, x + 14, y + 15); c.stroke();
    c.lineWidth = 5; c.strokeStyle = ch.fur; c.stroke();
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face);
    if (open) { c.strokeStyle = '#111'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 2, y - 6); c.lineTo(x + 1, y - 8); c.moveTo(x + 4, y - 6); c.lineTo(x + 4, y - 8.5); c.stroke(); }
    poly(c, [x + 6, y + 6, x + 9, y + 9, x + 7, y + 5], '#ffffff', false);
  } else if (key === 'wildschwein') {
    for (let i = 0; i < 5; i++) poly(c, [x - 8 + i * 3, y - 7, x - 9 + i * 3, y - 13 - (i % 2) * 2, x - 5 + i * 3, y - 8], ch.furDark);
    poly(c, [x - 6, y - 5, x - 10, y - 12, x - 2, y - 8], ch.fur);
    ell(c, x + 1, y, 10, 9, ch.fur);
    ell(c, x + 10, y + 3, 6, 5, ch.light); c.fillStyle = '#3e2723'; c.fillRect(x + 13, y + 1, 1.5, 2); c.fillRect(x + 13, y + 4, 1.5, 2);
    poly(c, [x + 6, y + 6, x + 9, y + 1, x + 9, y + 7], '#fffde7');
    E = [x + 2, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 9, y + 8, face);
  } else if (key === 'lama') {
    ell(c, x - 3, y - 10, 2.2, 6, ch.fur, -0.25); ell(c, x + 2, y - 11, 2.2, 6, ch.fur, 0.15);
    for (let i = 0; i < 4; i++) circ(c, x - 4 + i * 3, y - 6 - (i % 2), 3, ch.light, false);
    ell(c, x + 2, y, 8, 7.5, ch.fur); ell(c, x + 8, y + 3, 5.5, 4, ch.light);
    c.strokeStyle = '#6d4c41'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x + 11, y + 1); c.lineTo(x + 11, y + 4); c.lineTo(x + 9, y + 5); c.stroke();
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face);
    if (open) { c.strokeStyle = '#111'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 2, y - 5); c.lineTo(x + 1, y - 7); c.moveTo(x + 4, y - 5); c.lineTo(x + 5, y - 7); c.stroke(); }
    if (face === 'stop' || face === 'hurt') mouth(c, x + 9, y + 5, face);
  } else if (key === 'rentier') {
    const ant = (dir) => {   // großes Geweih
      c.lineWidth = 3.4; c.strokeStyle = OUT; c.beginPath();
      c.moveTo(x - 2 + dir * 2, y - 7); c.quadraticCurveTo(x - 6 + dir * 4, y - 22, x - 16 + dir * 6, y - 24);
      c.moveTo(x - 4 + dir * 3, y - 15); c.lineTo(x - 2 + dir * 6, y - 23);
      c.moveTo(x - 9 + dir * 4, y - 20); c.lineTo(x - 10 + dir * 5, y - 28);
      c.stroke(); c.lineWidth = 2; c.strokeStyle = '#d7b98e'; c.stroke();
    };
    ant(0); ant(1.6);
    ell(c, x - 7, y - 3, 5, 2.2, ch.fur, -0.4);
    ell(c, x + 2, y, 9.5, 8.5, ch.fur); ell(c, x + 9, y + 3, 6.5, 4.5, ch.light);
    circ(c, x + 15, y + 2, 2.3, '#3e2723', false);
    line(c, x - 8, y - 5, x + 9, y - 7, 2.2, '#e53935');   // rotes Stirnband
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
  }
  if (face === 'stop') { c.fillStyle = '#4fc3f7'; c.beginPath(); c.arc(x - 7, y - 4, 1.8, 0, 7); c.fill(); }
  return E;
}
