import { COMBOS, GRIFFE, TRICKS } from '../inhalt/angriffe/index.js';
import { CHARS } from '../inhalt/tiere/index.js';

export function tricksFor(name) { if (name == null) return TRICKS.map(t => t.k); const st = totalStars(name); return TRICKS.filter(t => st >= t.at).map(t => t.k); }
// Kombos eines Spielers: gesperrte Tricks weglassen, längere Folgen zuerst prüfen (🦶👊🦶 vor 👊🦶)
export function combosFor(mode, name) {
  const list = mode === 'monster' || mode === 'normal' ? COMBOS.normal : COMBOS.leicht, ok = tricksFor(name);
  return list.filter(cb => !TRICKS.some(t => t.k === cb.move) || ok.includes(cb.move)).sort((a, b) => b.seq.length - a.seq.length);
}
// Richtung + Knopf eines Spielers (nur Menschen; der Computer nutzt sie nicht)
export function griffeFor(name) { if (globalThis.__ohneGriffe) return [];   // Test: Bildvergleich mit älteren Versionen ohne Griffe
  const ok = tricksFor(name); return GRIFFE.filter(g => !TRICKS.some(t => t.k === g.move) || ok.includes(g.move)); }
// ============================================================
//  Speicher
// ============================================================
export const KEY = 'kampf-v3';   // neu: Leicht/Mittel/Monster + Kampagne, Fortschritt startet frisch
export let save = { sound: true, p: {}, camp: {}, unlock: {}, school: '' };
try {
  const old = JSON.parse(localStorage.getItem('kampf-v2') || '{}');   // Ton und Siege-Zähler übernehmen
  if (old.vs) save.vs = old.vs; if (old.sound === false) save.sound = false;
  save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch (e) {}
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
export function prog(name, ch, mode) {
  save.p[name] ??= {}; save.p[name][ch] ??= {}; save.p[name][ch][mode] ??= { unlocked: 1, stars: {} };
  return save.p[name][ch][mode];
}
export function totalStars(name) {
  let s = 0; const P = save.p[name] || {};
  for (const ch in P) for (const m in P[ch]) for (const k in P[ch][m].stars) s += P[ch][m].stars[k];
  const C = save.camp[name] || {};
  for (const m in C) for (const k in C[m].stars) s += C[m].stars[k];
  return s;
}
// Eigene Charaktere: Name + Tier. Die alten Profile Arthur/Robert werden mit ihrem Fortschritt übernommen
if (!Array.isArray(save.chars) || !save.chars.length) {
  save.chars = [{ id: 'Arthur', name: 'Arthur', ch: 'baer' }, { id: 'Robert', name: 'Robert', ch: 'gargol' }];
}
export function cleanName(v) { return [...String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim()].slice(0, 12).join('').trim(); }
export function campProg(name, mode) { save.camp[name] ??= {}; save.camp[name][mode] ??= { done: 0, stars: {} }; return save.camp[name][mode]; }
export function unlocked(name) { save.unlock[name] ??= {}; return save.unlock[name]; }
export function giftType(a, d) { return CHARS[d.ch].kind === 'teacher' ? 'apple' : CHARS[a.ch].kind === 'teacher' ? 'star' : 'kiss'; }
