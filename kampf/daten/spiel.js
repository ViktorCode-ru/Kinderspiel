import { CHARS, NERDS, TEACHERS } from '../inhalt/tiere/index.js';

// ============================================================
//  Pausenhof-Champions – 2D-Kampfspiel im 16-Bit-Stil
// ============================================================
export const VW = 400, VH = 225;          // interne Pixel-Auflösung (SNES-Look)
export const STAGE_W = 640, GROUND = 196;
export const STAGES = 20, ROUND_TIME = 90, HP = 200;
// Figuren aus den Steckbriefen in inhalt/tiere/ (Daten, Namen, Kopf)
export { CHARS, ORDER, NERDS, TEACHERS } from '../inhalt/tiere/index.js';
export const SCL = ch => CHARS[ch].scale || 1;
// Kampagne: 4 Kapitel à 4 Streber + 1 Lehrer, am Ende Friedrich (21 Kämpfe)
export const CAMPAIGN = (() => {
  const a = [];
  TEACHERS.forEach((t, c) => { for (let i = 0; i < 4; i++) a.push({ opp: NERDS[(c + i) % 5] }); a.push({ opp: t, teacher: true }); });
  a.push({ opp: 'rentier', final: true });
  return a;
})();
// Angriffe, Kombos, Tricks: aus den Steckbriefen in inhalt/angriffe/
export { MOVES, COMBOS, TRICKS, TRICK_KEYS } from '../inhalt/angriffe/index.js';
export const ZONES = { high: [-62, -36], mid: [-54, -12], low: [-20, 0], air: [-44, -4], rise: [-84, -18], over: [-40, 12] };
export const STILL = ['giveup', 'victory', 'dance', 'read', 'intro_point', 'intro_wag', 'scared'];   // Zustände ohne Steuerung
export const GIFT_ICON = { kiss: '💋', apple: '🍎', star: '⭐' };
