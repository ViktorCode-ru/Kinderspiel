// Kleiderschrank: Oberteile (kleidung.js), Schuhe (schuhe.js) und zufällige Kleidung für Computergegner.
// Neues Kleidungsstück = Eintrag in kleidung.js (+ Farben unten in FARBEN), siehe kampf/REZEPTE.md.
import KLEIDUNG from './kleidung.js';
import SCHUHE from './schuhe.js';
export { KLEIDUNG, SCHUHE };
// Zerreißende Kleidung: Stufe 0–3 aus dem gesamten Schaden, den eine Figur im Match eingesteckt hat (reine Optik)
export const RISS_AB = [50, 150, 270];
export const rissStufe = schaden => RISS_AB.filter(s => (schaden || 0) >= s).length;

const FARBEN = {
  kindOben: ['#ff8f00', '#00897b', '#fdd835', '#7cb342', '#e53935', '#1e88e5', '#8e24aa', '#f06292', '#26c6da'],
  kindHose: ['#3f6fb5', '#4e5b63', '#263238', '#6d4c41', '#2e7d32', '#455a64', '#5c6bc0'],
  schuh: ['#ffffff', '#212121', '#e53935', '#1e88e5', '#fdd835', '#43a047'], sohle: ['#e53935', '#ffffff', '#fdd835', '#212121'],
  hemd: ['#fff59d', '#b3e5fc', '#f8bbd0', '#c5e1a5', '#ffe0b2', '#e1bee7'], streberHose: ['#795548', '#556b2f', '#455a64', '#5c6bc0', '#8d6e63'],
  sakko: ['#8d6e63', '#2e7d32', '#37474f', '#5d4037', '#283593'], weissHemd: ['#ffffff', '#e3f2fd', '#fff9c4'], krawatte: ['#c62828', '#1565c0', '#6a1b9a', '#2e7d32', '#ef6c00'],
  lehrerHose: ['#5d4037', '#424242', '#263238', '#4e342e'], bluse: ['#7e57c2', '#00897b', '#c2185b', '#ef6c00', '#3949ab'],
  rock: ['#37474f', '#00897b', '#5d4037', '#283593', '#6a1b9a'], hell: ['#fce4ec', '#fff8e1', '#e8f5e9'], schal: ['#ff7043', '#fdd835', '#26a69a', '#ec407a'],
};
const wahl = a => a[Math.floor(Math.random() * a.length)];   // optischer Zufall (beeinflusst den Kampf nicht)
export function dunkler(hex, k = 0.25) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.round(v * (1 - k)).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
}
// Zufällige Kleidung passend zur Rolle; Friedrich bleibt im Judo-Anzug
export function zufallsKleidung(tier) {
  const kind = tier.kind, of = tier.outfit || 'hoodie';
  if (kind === 'boss') return null;
  if (kind === 'nerd') { const h = wahl(FARBEN.hemd), p = wahl(FARBEN.streberHose); return { hoodie: h, hoodieDark: dunkler(h), pants: p, pantsDark: dunkler(p) }; }
  if (kind === 'teacher' && (of === 'suit' || of === 'vest')) {
    const j = wahl(FARBEN.sakko), p = wahl(FARBEN.lehrerHose);
    return { outfit: wahl(['suit', 'vest']), hoodie: j, hoodieDark: dunkler(j), shirt: wahl(FARBEN.weissHemd), tie: wahl(FARBEN.krawatte), pants: p, pantsDark: dunkler(p) };
  }
  if (kind === 'teacher') {
    const b = wahl(FARBEN.bluse), outfit = wahl(['skirt', 'dress']);
    return { outfit, hoodie: b, hoodieDark: dunkler(b), skirt: outfit === 'dress' ? b : wahl(FARBEN.rock), shirt: wahl(FARBEN.hell), scarf: wahl(FARBEN.schal) };
  }
  const o = wahl(FARBEN.kindOben), p = wahl(FARBEN.kindHose);
  return { outfit: wahl(['hoodie', 'tshirt', 'pulli']), hoodie: o, hoodieDark: dunkler(o), pants: p, pantsDark: dunkler(p), shoe: wahl(FARBEN.schuh), sole: wahl(FARBEN.sohle) };
}
