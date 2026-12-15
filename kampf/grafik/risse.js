import { rissStufe } from '../inhalt/kleider/index.js';

// Zerreißende Kleidung (Variante A): Löcher, Fransen und abgerissene Ärmel/Hosenbeine je nach Stufe 0–3.
// Reine Optik. Positionen sind pro Figur fest (aus Tier + Kleidung berechnet), damit nichts springt und
// Gastgeber und Gast im Mehrspieler dasselbe sehen. Gezeichnet wird direkt (ohne Comic-Schattierung) – schnell.

function zahlen(text) {   // feste „Zufallszahlen“ aus einem Text
  let h = 2166136261; for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
export function dunkler(hex, k = 0.35) {
  const n = parseInt((hex || '#888888').slice(1), 16), f = v => Math.round(v * (1 - k));
  return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
// Plan pro Figur: welche Löcher es gibt, ab welcher Stufe, wo (u = entlang, v = quer) und wie groß
const PLAENE = new Map();
export function rissPlan(tier, outfit) {
  const key = tier + '|' + outfit; if (PLAENE.has(key)) return PLAENE.get(key);
  const r = zahlen(key), l = (teil, ab, gross) => ({ teil, ab, u: 0.3 + r() * 0.45, v: (r() - 0.5) * 0.9, s: gross * (0.85 + r() * 0.3), dreh: r() * 6.28, seed: r() });
  const plan = [l('rumpf', 1, 3.4), l('armV', 1, 2.2), l('beinV', 1, 2.4), l('rumpf', 2, 4.2), l('beinH', 2, 2.2), l('armH', 2, 2), l('rumpf', 3, 3)];
  PLAENE.set(key, plan); return plan;
}
export const stufeVon = f => globalThis.__ohneRisse ? 0 : rissStufe(f.schaden);   // __ohneRisse: nur für Bildvergleich mit älteren Versionen
// unregelmäßiges Loch mit dunklem Rand und zwei Fäden
function loch(c, x, y, s, dreh, seed, innen, rand) {
  const r = zahlen('l' + seed);
  c.beginPath();
  for (let i = 0; i < 7; i++) { const a = dreh + i * 0.897, k = s * (0.65 + r() * 0.55); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8); }
  c.closePath(); c.fillStyle = innen; c.fill(); c.lineWidth = 0.6; c.strokeStyle = rand; c.stroke();
  c.beginPath(); for (let i = 0; i < 2; i++) { const a = dreh + 1 + i * 2.6, k = s * 0.9; c.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8); c.lineTo(x + Math.cos(a + 0.3) * (k + 1.6), y + Math.sin(a + 0.3) * (k + 1.6) * 0.8 + 0.8); }
  c.lineWidth = 0.45; c.stroke();
}
// schneller Strich ohne Comic-Schattierung (Fell unter abgerissenem Ärmel/Hosenbein)
export function strich(c, ax, ay, bx, by, w, farbe) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = farbe; c.stroke(); }
// Zacken-Kante quer über ein Glied (abgerissener Ärmel / Hosenbein): Stoffreste auf der Seite von A
export function zackenKante(c, ax, ay, bx, by, w, farbe, rand) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
  c.beginPath(); c.moveTo(ax + px * w / 2, ay + py * w / 2);
  for (let i = 0; i <= 4; i++) { const q = -w / 2 + (w * i) / 4, z = i % 2 ? 2.2 : 0.6; c.lineTo(ax + ux * z - px * q, ay + uy * z - py * q); }
  c.lineTo(ax - px * w / 2, ay - py * w / 2); c.closePath(); c.fillStyle = farbe; c.fill(); c.lineWidth = 0.5; c.strokeStyle = rand; c.stroke();
}
// Löcher auf einem Glied (Arm/Bein) zwischen A und B
export function risseGlied(c, f, plan, teil, ax, ay, bx, by, w, innen, stoff) {
  const st = stufeVon(f); if (!st) return;
  for (const h of plan) if (h.teil === teil && h.ab <= st) {
    const x = ax + (bx - ax) * h.u + -(by - ay) / (Math.hypot(bx - ax, by - ay) || 1) * h.v * w * 0.25, y = ay + (by - ay) * h.u + (bx - ax) / (Math.hypot(bx - ax, by - ay) || 1) * h.v * w * 0.25;
    loch(c, x, y, Math.min(h.s, w * 0.38), h.dreh, h.seed, innen, dunkler(stoff));
  }
}
// Löcher auf dem Oberkörper (geo aus figur.js: tp(k) = Punkt Hüfte→Schulter)
export function risseRumpf(c, f, plan, geo, innen, stoff, saum) {
  const st = stufeVon(f); if (!st) return;
  const [x0, y0] = geo.tp(0), [x1, y1] = geo.tp(1), L = Math.hypot(x1 - x0, y1 - y0) || 1, px = -(y1 - y0) / L, py = (x1 - x0) / L;
  for (const h of plan) if (h.teil === 'rumpf' && h.ab <= st) {
    const [x, y] = geo.tp(0.2 + h.u * 0.75);
    loch(c, x + px * h.v * 5, y + py * h.v * 5, h.s * (h.ab === 3 ? 1.3 : 1), h.dreh, h.seed, innen, dunkler(stoff));
  }
  if (st >= 3 && saum) {   // ausgefranster unterer Rand: Zacken in Hosenfarbe
    const ux = (x1 - x0) / L, uy = (y1 - y0) / L, bx = x0 - ux * 3.5, by = y0 - uy * 3.5;
    c.beginPath();
    for (const q of [-4.5, 0.5, 4.5]) { const mx = bx + px * q, my = by + py * q; c.moveTo(mx - px * 2, my - py * 2); c.lineTo(mx + px * 2, my + py * 2); c.lineTo(mx + ux * 3.5, my + uy * 3.5); c.closePath(); }
    c.fillStyle = saum; c.fill();
  }
}
