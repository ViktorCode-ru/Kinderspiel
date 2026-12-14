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
// Angriffe: hits = Trefferfenster (Frame ab Start, Dauer)
export const MOVES = {
  punch:  { total: 16, reach: 30, zone: 'high', anim: 'punch', hits: [{ at: 4, len: 3, dmg: 5, knock: 2 }] },
  kick:   { total: 24, reach: 38, zone: 'mid',  anim: 'kick',  hits: [{ at: 7, len: 4, dmg: 8, knock: 3.5 }] },
  lowkick:{ total: 22, reach: 36, zone: 'low',  anim: 'lowkick', crouch: true, hits: [{ at: 6, len: 4, dmg: 6, knock: 2.5 }] },
  airkick:{ total: 999, reach: 30, zone: 'air', anim: 'airkick', air: true, hits: [{ at: 3, len: 40, dmg: 8, knock: 3 }] },
  wirbel: { total: 34, reach: 33, zone: 'mid', anim: 'wirbel', name: 'Wirbelfaust',
            hits: [{ at: 4, len: 3, dmg: 5, knock: 1 }, { at: 11, len: 3, dmg: 5, knock: 1 }, { at: 19, len: 4, dmg: 10, knock: 6 }] },
  rakete: { total: 38, reach: 34, zone: 'rise', anim: 'rakete', name: 'Raketentritt', launch: { vy: -5.4, vx: 1.6 },
            hits: [{ at: 5, len: 12, dmg: 14, knock: 7 }] },
  dash:   { total: 34, reach: 30, zone: 'mid', anim: 'dash', dash: [6, 20, 4.3], hits: [{ at: 6, len: 14, dmg: 14, knock: 8 }] },
  proj:   { total: 30, reach: 0, zone: 'mid', anim: 'cast', spawnAt: 10, hits: [] },
  sturm:  { total: 32, reach: 30, zone: 'mid', anim: 'sturm', name: 'Sturmfaust', dash: [3, 15, 5.2],
            hits: [{ at: 5, len: 11, dmg: 13, knock: 7 }] },
  feger:  { total: 34, reach: 44, zone: 'low', anim: 'feger', name: 'Bodenfeger', crouch: true,
            hits: [{ at: 7, len: 8, dmg: 12, knock: 3, trip: true }] },
  hammer: { total: 999, reach: 30, zone: 'over', anim: 'hammer', name: 'Himmelshammer', air: true,
            hits: [{ at: 3, len: 6, dmg: 7, knock: 2 }, { at: 12, len: 30, dmg: 10, knock: 5 }] },
  kiss:   { total: 36, reach: 30, zone: 'mid', anim: 'kiss', hits: [{ at: 8, len: 5, kiss: true }] },
  wurf:   { total: 50, reach: 24, zone: 'mid', anim: 'wurf', grab: true, hits: [{ at: 18, len: 4, grab: true, dmg: 22 }] },
  // Tricks (werden nach Sternen freigeschaltet): je 16 Schaden = doppelt so viel wie ein Tritt
  salto:  { total: 999, reach: 30, zone: 'over', anim: 'salto', air: true, inv: [2, 18], hits: [{ at: 18, len: 60, dmg: 16, knock: 6 }] },
  rad:    { total: 40, reach: 34, zone: 'mid', anim: 'rad', dash: [5, 30, 2.2], hits: [{ at: 11, len: 5, dmg: 8, knock: 2 }, { at: 21, len: 6, dmg: 8, knock: 6 }] },
  rolle:  { total: 46, reach: 30, zone: 'rise', anim: 'rolle', crouch: true, dash: [5, 28, 2.3], inv: [5, 28], hits: [{ at: 31, len: 5, dmg: 16, knock: 7 }] },
  muehle: { total: 48, reach: 32, zone: 'mid', anim: 'muehle', dash: [3, 40, 1.0],
            hits: [{ at: 8, len: 3, dmg: 4, knock: 1 }, { at: 16, len: 3, dmg: 4, knock: 1 }, { at: 24, len: 3, dmg: 4, knock: 1 }, { at: 32, len: 4, dmg: 4, knock: 6 }] },
  bombe:  { total: 999, reach: 0, zone: 'low', anim: 'bombe', air: true, hits: [] },
  bombeLand: { total: 30, reach: 36, zone: 'low', anim: 'bombeLand', both: true, hits: [{ at: 1, len: 4, dmg: 16, knock: 6, trip: true }] },
};
// Namen in der Gerätesprache
for (const k in CHARS) { CHARS[k].name = T('ch.' + k); CHARS[k].special.name = T('sp.' + k); }
for (const k of ['wirbel', 'rakete', 'sturm', 'feger', 'hammer', 'salto', 'rad', 'rolle', 'muehle', 'bombe']) MOVES[k].name = T('c.' + k);
export const ZONES = { high: [-62, -36], mid: [-54, -12], low: [-20, 0], air: [-44, -4], rise: [-84, -18], over: [-40, 12] };
export const COMBOS = {
  // F = nach vorn tippen, D = ducken, U = springen (Himmelshammer in der Luft)
  normal: [{ seq: 'ppp', move: 'wirbel' }, { seq: 'ppk', move: 'rakete' }, { seq: 'kkp', move: 'special' },
           { seq: 'FFp', move: 'sturm' }, { seq: 'Dkk', move: 'feger' }, { seq: 'Upp', move: 'hammer', air: true }],
  leicht: [{ seq: 'ppp', move: 'wirbel' }, { seq: 'kkk', move: 'special' }, { seq: 'pk', move: 'rakete' },
           { seq: 'FFp', move: 'sturm' }, { seq: 'Dk', move: 'feger' }, { seq: 'Up', move: 'hammer', air: true }],
};
// Neue Tricks: Regel „Richtung = wie, Taste = womit“ – jeder ist das Gegenstück zu einer bekannten Kombo
COMBOS.normal.push({ seq: 'Ukk', move: 'salto', air: true }, { seq: 'FFk', move: 'rad' }, { seq: 'Dpp', move: 'rolle' }, { seq: 'kpk', move: 'muehle' }, { seq: 'Dk', move: 'bombe', air: true });
COMBOS.leicht.push({ seq: 'Uk', move: 'salto', air: true }, { seq: 'FFk', move: 'rad' }, { seq: 'Dp', move: 'rolle' }, { seq: 'kpk', move: 'muehle' }, { seq: 'Dk', move: 'bombe', air: true });
export const TRICKS = [{ k: 'salto', at: 3 }, { k: 'rad', at: 8 }, { k: 'rolle', at: 14 }, { k: 'muehle', at: 20 }, { k: 'bombe', at: 27 }];   // ab so vielen ⭐
export const TRICK_KEYS = { normal: { salto: '▲🦶🦶', rad: '▶▶🦶', rolle: '▼👊👊', muehle: '🦶👊🦶', bombe: '▲ ▼🦶' },
                     leicht: { salto: '▲🦶', rad: '▶▶🦶', rolle: '▼👊', muehle: '🦶👊🦶', bombe: '▲ ▼🦶' } };
export const STILL = ['giveup', 'victory', 'dance', 'read', 'intro_point', 'intro_wag', 'scared'];   // Zustände ohne Steuerung
export const GIFT_ICON = { kiss: '💋', apple: '🍎', star: '⭐' };
