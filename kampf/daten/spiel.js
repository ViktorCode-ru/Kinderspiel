import { T } from '../lang.js';

// ============================================================
//  Pausenhof-Champions – 2D-Kampfspiel im 16-Bit-Stil
// ============================================================
export const VW = 400, VH = 225;          // interne Pixel-Auflösung (SNES-Look)
export const STAGE_W = 640, GROUND = 196;
export const STAGES = 20, ROUND_TIME = 90, HP = 200;
export const CHARS = {
  baer:   { name: 'Bär',        fur: '#8d5a2b', furDark: '#6b4220', light: '#e3b98a', hoodie: '#ff8f00', hoodieDark: '#c56000',
            pants: '#3f6fb5', pantsDark: '#2c4f86', shoe: '#ffffff', sole: '#e53935', special: { name: 'Bärentatze', type: 'dash' } },
  gargol: { name: 'Gargol',     fur: '#8e9aab', furDark: '#66717f', light: '#b8c2cf', hoodie: '#00897b', hoodieDark: '#00695c',
            pants: '#4e5b63', pantsDark: '#37434a', shoe: '#212121', sole: '#fdd835', special: { name: 'Flügelsturm', type: 'proj', fx: 'gust' } },
  drache: { name: 'Drache',     fur: '#d32f2f', furDark: '#9a1b1b', light: '#ffd54f', hoodie: '#fdd835', hoodieDark: '#c7a500',
            pants: '#263238', pantsDark: '#141b1f', shoe: '#e53935', sole: '#ffffff', special: { name: 'Feuerball', type: 'proj', fx: 'fire' } },
  bock:   { name: 'Ziegenbock', fur: '#f2efe6', furDark: '#cdc6b2', light: '#ffffff', hoodie: '#7cb342', hoodieDark: '#558b2f',
            pants: '#6d4c41', pantsDark: '#4e342e', shoe: '#1e88e5', sole: '#ffffff', special: { name: 'Hörnerstoß', type: 'dash' } },
};
Object.assign(CHARS, {
  // Streber = Lieblingsschüler der Lehrer: dicke Brille, Hochwasserhose, weiße Socken in Sandalen
  wolf:    { name: 'Wolf Wendelin', kind: 'nerd', outfit: 'nerd', shoes: 'sandal', glasses: true, tail: 'bushy',
             fur: '#8a9099', furDark: '#5f656d', light: '#e0e3e6', hoodie: '#fff59d', hoodieDark: '#d8cc6a', pants: '#795548', pantsDark: '#5d4037',
             special: { name: 'Papierflieger', type: 'proj', fx: 'plane' } },
  luchs:   { name: 'Luchs Leopold', kind: 'nerd', outfit: 'nerd', shoes: 'sandal', glasses: true, tail: 'stub',
             fur: '#c9a26b', furDark: '#9c7a4a', light: '#f3e3c8', hoodie: '#b3e5fc', hoodieDark: '#81b9d4', pants: '#556b2f', pantsDark: '#3e4f22',
             special: { name: 'Bücherwurf', type: 'proj', fx: 'book' } },
  erdmann: { name: 'Erdmännchen Emil', kind: 'nerd', outfit: 'nerd', shoes: 'sandal', glasses: true, tail: 'thin',
             fur: '#c8a27a', furDark: '#8d6e4f', light: '#efdcc3', hoodie: '#f8bbd0', hoodieDark: '#d48aa3', pants: '#455a64', pantsDark: '#34444c',
             special: { name: 'Taschenrechner-Blitz', type: 'proj', fx: 'calc' } },
  fuchs:   { name: 'Fuchs Florian', kind: 'nerd', outfit: 'nerd', shoes: 'sandal', glasses: true, tail: 'bushy',
             fur: '#e67e22', furDark: '#b85f12', light: '#ffffff', hoodie: '#c5e1a5', hoodieDark: '#97b877', pants: '#5c6bc0', pantsDark: '#45519a',
             special: { name: 'Lineal-Hieb', type: 'dash' } },
  ratte:   { name: 'Ratte Rudi', kind: 'nerd', outfit: 'nerd', shoes: 'sandal', glasses: true, tail: 'rat',
             fur: '#9e9e9e', furDark: '#757575', light: '#f8bbd0', hoodie: '#ffe0b2', hoodieDark: '#d6b386', pants: '#8d6e63', pantsDark: '#6d4c41',
             special: { name: 'Radiergummi-Hagel', type: 'proj', fx: 'eraser' } },
  // Lehrer (1,5-mal so groß)
  nashorn: { name: 'Herr Horn', kind: 'teacher', scale: 1.5, outfit: 'suit', shoes: 'leather', tail: 'small',
             fur: '#9e9e9e', furDark: '#757575', light: '#bdbdbd', hoodie: '#8d6e63', hoodieDark: '#6d4c41', shirt: '#ffffff', tie: '#c62828',
             pants: '#5d4037', pantsDark: '#4e342e', special: { name: 'Horn-Ansturm', type: 'dash' } },
  elefant: { name: 'Frau Rüssel', kind: 'teacher', scale: 1.5, outfit: 'skirt', shoes: 'flat', tail: 'small',
             fur: '#90a4ae', furDark: '#607d8b', light: '#cfd8dc', hoodie: '#7e57c2', hoodieDark: '#5e35b1', shirt: '#fce4ec', skirt: '#37474f',
             pants: '#b0bec5', pantsDark: '#90a4ae', special: { name: 'Rüssel-Dusche', type: 'proj', fx: 'water' } },
  wildschwein: { name: 'Herr Borste', kind: 'teacher', scale: 1.5, outfit: 'vest', shoes: 'leather', tail: 'curl',
             fur: '#5d4037', furDark: '#3e2723', light: '#a1887f', hoodie: '#2e7d32', hoodieDark: '#1b5e20', shirt: '#e3f2fd', tie: '#1565c0',
             pants: '#424242', pantsDark: '#212121', special: { name: 'Schlammwurf', type: 'proj', fx: 'mud' } },
  lama:    { name: 'Frau Wolle', kind: 'teacher', scale: 1.5, outfit: 'dress', shoes: 'flat', tail: 'fluffy', neck: 9,
             fur: '#f5ecd7', furDark: '#d8c9a3', light: '#fffaf0', hoodie: '#00897b', hoodieDark: '#00695c', skirt: '#00897b', scarf: '#ff7043',
             pants: '#e8dcc0', pantsDark: '#d8c9a3', special: { name: 'Spuck-Attacke', type: 'proj', fx: 'spit' } },
  // Endboss: Super-Monster-Streber und Judoka
  rentier: { name: 'Friedrich', kind: 'boss', scale: 1.5, outfit: 'gi', shoes: 'bare', glasses: true, tail: 'small',
             fur: '#8d6e63', furDark: '#5d4037', light: '#d7ccc8', hoodie: '#fafafa', hoodieDark: '#e0e0e0', pants: '#fafafa', pantsDark: '#e0e0e0',
             special: { name: 'Geweih-Rammbock', type: 'dash' } },
});
export const ORDER = ['baer', 'gargol', 'drache', 'bock'];
export const NERDS = ['wolf', 'luchs', 'erdmann', 'fuchs', 'ratte'];
export const TEACHERS = ['nashorn', 'elefant', 'wildschwein', 'lama'];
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
// Namen in der Gerätesprache
for (const k in CHARS) { CHARS[k].name = T('ch.' + k); CHARS[k].special.name = T('sp.' + k); }
export const ZONES = { high: [-62, -36], mid: [-54, -12], low: [-20, 0], air: [-44, -4], rise: [-84, -18], over: [-40, 12] };
export const STILL = ['giveup', 'victory', 'dance', 'read', 'intro_point', 'intro_wag', 'scared'];   // Zustände ohne Steuerung
export const GIFT_ICON = { kiss: '💋', apple: '🍎', star: '⭐' };
