import { T, TX, LANG, SPEECH_LANG } from './lang.js';
// ============================================================
//  Pausenhof-Champions – 2D-Kampfspiel im 16-Bit-Stil
// ============================================================
const VW = 400, VH = 225;          // interne Pixel-Auflösung (SNES-Look)
const STAGE_W = 640, GROUND = 196;
const STAGES = 20, ROUND_TIME = 90, HP = 200;

const CHARS = {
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
const ORDER = ['baer', 'gargol', 'drache', 'bock'];
const NERDS = ['wolf', 'luchs', 'erdmann', 'fuchs', 'ratte'];
const TEACHERS = ['nashorn', 'elefant', 'wildschwein', 'lama'];
const SCL = ch => CHARS[ch].scale || 1;
// Kampagne: 4 Kapitel à 4 Streber + 1 Lehrer, am Ende Friedrich (21 Kämpfe)
const CAMPAIGN = (() => {
  const a = [];
  TEACHERS.forEach((t, c) => { for (let i = 0; i < 4; i++) a.push({ opp: NERDS[(c + i) % 5] }); a.push({ opp: t, teacher: true }); });
  a.push({ opp: 'rentier', final: true });
  return a;
})();


// Angriffe: hits = Trefferfenster (Frame ab Start, Dauer)
const MOVES = {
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
const ZONES = { high: [-62, -36], mid: [-54, -12], low: [-20, 0], air: [-44, -4], rise: [-84, -18], over: [-40, 12] };
const COMBOS = {
  // F = nach vorn tippen, D = ducken, U = springen (Himmelshammer in der Luft)
  normal: [{ seq: 'ppp', move: 'wirbel' }, { seq: 'ppk', move: 'rakete' }, { seq: 'kkp', move: 'special' },
           { seq: 'FFp', move: 'sturm' }, { seq: 'Dkk', move: 'feger' }, { seq: 'Upp', move: 'hammer', air: true }],
  leicht: [{ seq: 'ppp', move: 'wirbel' }, { seq: 'kkk', move: 'special' }, { seq: 'pk', move: 'rakete' },
           { seq: 'FFp', move: 'sturm' }, { seq: 'Dk', move: 'feger' }, { seq: 'Up', move: 'hammer', air: true }],
};
// Neue Tricks: Regel „Richtung = wie, Taste = womit“ – jeder ist das Gegenstück zu einer bekannten Kombo
COMBOS.normal.push({ seq: 'Ukk', move: 'salto', air: true }, { seq: 'FFk', move: 'rad' }, { seq: 'Dpp', move: 'rolle' }, { seq: 'kpk', move: 'muehle' }, { seq: 'Dk', move: 'bombe', air: true });
COMBOS.leicht.push({ seq: 'Uk', move: 'salto', air: true }, { seq: 'FFk', move: 'rad' }, { seq: 'Dp', move: 'rolle' }, { seq: 'kpk', move: 'muehle' }, { seq: 'Dk', move: 'bombe', air: true });
const TRICKS = [{ k: 'salto', at: 3 }, { k: 'rad', at: 8 }, { k: 'rolle', at: 14 }, { k: 'muehle', at: 20 }, { k: 'bombe', at: 27 }];   // ab so vielen ⭐
const TRICK_KEYS = { normal: { salto: '▲🦶🦶', rad: '▶▶🦶', rolle: '▼👊👊', muehle: '🦶👊🦶', bombe: '▲ ▼🦶' },
                     leicht: { salto: '▲🦶', rad: '▶▶🦶', rolle: '▼👊', muehle: '🦶👊🦶', bombe: '▲ ▼🦶' } };
function tricksFor(name) { if (name == null) return TRICKS.map(t => t.k); const st = totalStars(name); return TRICKS.filter(t => st >= t.at).map(t => t.k); }
// Kombos eines Spielers: gesperrte Tricks weglassen, längere Folgen zuerst prüfen (🦶👊🦶 vor 👊🦶)
function combosFor(mode, name) {
  const list = mode === 'monster' || mode === 'normal' ? COMBOS.normal : COMBOS.leicht, ok = tricksFor(name);
  return list.filter(cb => !TRICKS.some(t => t.k === cb.move) || ok.includes(cb.move)).sort((a, b) => b.seq.length - a.seq.length);
}
const STILL = ['giveup', 'victory', 'dance', 'read', 'intro_point', 'intro_wag', 'scared'];   // Zustände ohne Steuerung

// ============================================================
//  Speicher
// ============================================================
const KEY = 'kampf-v3';   // neu: Leicht/Mittel/Monster + Kampagne, Fortschritt startet frisch
let save = { sound: true, p: {}, camp: {}, unlock: {}, school: '' };
try {
  const old = JSON.parse(localStorage.getItem('kampf-v2') || '{}');   // Ton und Siege-Zähler übernehmen
  if (old.vs) save.vs = old.vs; if (old.sound === false) save.sound = false;
  save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
function prog(name, ch, mode) {
  save.p[name] ??= {}; save.p[name][ch] ??= {}; save.p[name][ch][mode] ??= { unlocked: 1, stars: {} };
  return save.p[name][ch][mode];
}
function totalStars(name) {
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
function cleanName(v) { return [...String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim()].slice(0, 12).join('').trim(); }
function campProg(name, mode) { save.camp[name] ??= {}; save.camp[name][mode] ??= { done: 0, stars: {} }; return save.camp[name][mode]; }
function unlocked(name) { save.unlock[name] ??= {}; return save.unlock[name]; }
function giftType(a, d) { return CHARS[d.ch].kind === 'teacher' ? 'apple' : CHARS[a.ch].kind === 'teacher' ? 'star' : 'kiss'; }
const GIFT_ICON = { kiss: '💋', apple: '🍎', star: '⭐' };

// ============================================================
//  Ton: Musik, Effekte, Sprache
// ============================================================
let actx = null, master, musicGain, musicBuf = null, musicSrc = null, musicLoading = false;
function initAudio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.connect(actx.destination); master.gain.value = save.sound ? 1 : 0;
      musicGain = actx.createGain(); musicGain.gain.value = 0.3; musicGain.connect(master);
    } catch (e) { return; }
  }
  if (actx.state === 'suspended') actx.resume();
  if (!musicBuf && !musicLoading) {
    musicLoading = true;
    fetch('audio/musik.mp3').then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b))
      .then(buf => { musicBuf = buf; musicSrc = actx.createBufferSource(); musicSrc.buffer = buf; musicSrc.loop = true;
        musicSrc.connect(musicGain); musicSrc.start(); }).catch(() => {});
  }
}
function tone(f, t0, dur, type = 'sine', vol = 0.3, to) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, freq, q, vol, type = 'bandpass') {
  const len = Math.max(1, Math.floor(actx.sampleRate * dur));
  const buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const n = actx.createBufferSource(); n.buffer = buf;
  const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = actx.createGain(); g.gain.value = vol;
  n.connect(f).connect(g).connect(master); n.start(t0);
}
const sfx = {
  whoosh() { if (actx) noise(actx.currentTime, 0.12, 1400, 1, 0.35); },
  punch() { if (!actx) return; const t = actx.currentTime; noise(t, 0.08, 900, 1, 0.9, 'lowpass'); tone(180, t, 0.12, 'sine', 0.6, 60); },
  kick() { if (!actx) return; const t = actx.currentTime; noise(t, 0.12, 600, 1, 1, 'lowpass'); tone(130, t, 0.2, 'sine', 0.7, 45); },
  big() { if (!actx) return; const t = actx.currentTime; noise(t, 0.25, 500, 0.7, 1.2, 'lowpass'); tone(110, t, 0.35, 'square', 0.25, 40); },
  block() { if (!actx) return; const t = actx.currentTime; tone(900, t, 0.06, 'square', 0.15); tone(600, t + 0.03, 0.06, 'square', 0.12); },
  jump() { if (!actx) return; tone(300, actx.currentTime, 0.15, 'sine', 0.15, 700); },
  kiss() { if (!actx) return; const t = actx.currentTime; noise(t, 0.12, 1800, 2, 1.3); tone(500, t, 0.2, 'sine', 0.35, 180); },
  fire() { if (!actx) return; const t = actx.currentTime; noise(t, 0.4, 700, 0.5, 0.7, 'lowpass'); tone(220, t, 0.3, 'sawtooth', 0.12, 110); },
  win() { if (!actx) return; const t = actx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.35, 'triangle', 0.25)); },
  click() { if (actx) tone(660, actx.currentTime, 0.06, 'sine', 0.15); },
};
for (const n of Object.keys(sfx)) { const fn = sfx[n]; sfx[n] = () => { fn(); if (n !== 'click') emit({ k: 'x', n }); }; }
function say(text, pitch = 1.4, args) {
  emit({ k: 's', text, pitch, args });
  text = TX(text, args);
  if (!save.sound || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = SPEECH_LANG; u.rate = 1.05; u.pitch = pitch;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}

// ============================================================
//  Grafik: Hintergrund Schulhof
// ============================================================
const low = document.createElement('canvas'); low.width = VW; low.height = VH;
const lc = low.getContext('2d');
const bg = document.createElement('canvas'); bg.width = STAGE_W; bg.height = VH;
function drawBg() {
  const g = bg.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 150); sky.addColorStop(0, '#6ec3f4'); sky.addColorStop(1, '#d4f1ff');
  g.fillStyle = sky; g.fillRect(0, 0, STAGE_W, 160);
  g.fillStyle = '#ffffff';
  for (const [x, y, s] of [[60, 18, 1], [250, 10, 1.3], [470, 22, 1], [590, 8, 0.8]]) {
    g.beginPath(); g.arc(x, y, 9 * s, 0, 7); g.arc(x + 12 * s, y - 4 * s, 11 * s, 0, 7); g.arc(x + 25 * s, y, 8 * s, 0, 7); g.fill();
  }
  // Bäume hinten
  for (const x of [18, 612, 110, 530]) {
    g.fillStyle = '#6d4c41'; g.fillRect(x - 3, 110, 6, 40);
    g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(x, 100, 22, 0, 7); g.fill();
    g.fillStyle = '#43a047'; g.beginPath(); g.arc(x - 8, 92, 13, 0, 7); g.arc(x + 9, 96, 12, 0, 7); g.fill();
  }
  // Schulhaus
  g.fillStyle = '#f3cf9a'; g.fillRect(150, 44, 340, 110);
  g.fillStyle = '#e2b679'; for (let y = 50; y < 154; y += 8) g.fillRect(150, y, 340, 1);
  g.fillStyle = '#c62828'; g.fillRect(142, 34, 356, 12);
  g.fillStyle = '#8e0000'; g.fillRect(142, 44, 356, 2);
  for (let r = 0; r < 2; r++) for (let x = 166; x < 480; x += 38) {
    if (r === 1 && x > 290 && x < 350) continue;
    const y = 58 + r * 44;
    g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 26, 24);
    g.fillStyle = '#64b5f6'; g.fillRect(x, y, 24, 22);
    g.fillStyle = '#bbdefb'; g.fillRect(x + 2, y + 2, 6, 6);
    g.fillStyle = '#ffffff'; g.fillRect(x + 11, y, 2, 22); g.fillRect(x, y + 10, 24, 2);
  }
  g.fillStyle = '#6d4c41'; g.fillRect(302, 112, 36, 42); g.fillStyle = '#4e342e'; g.fillRect(319, 112, 2, 42);
  g.fillStyle = '#ffeb3b'; g.fillRect(326, 132, 3, 3);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(320, 24 + 4, 9, 0, 7); g.fill();
  g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.arc(320, 28, 9, 0, 7); g.moveTo(320, 28); g.lineTo(320, 22); g.moveTo(320, 28); g.lineTo(325, 28); g.stroke();
  {  // Schild über dem Eingang mit dem Namen der Schule
    const name = (save.school || '').trim() || T('school.default');
    let size = 10, lines = [name];
    const fits = () => { g.font = `bold ${size}px sans-serif`; return Math.max(...lines.map(l => g.measureText(l).width)) <= 160; };
    while (!fits() && size > 7) size--;
    if (!fits() && name.includes(' ')) {   // auf zwei Zeilen umbrechen
      const words = name.split(' '); let best = null;
      for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const w = Math.max(a.length, b.length); if (!best || w < best.w) best = { a, b, w }; }
      lines = [best.a, best.b]; size = 10; while (!fits() && size > 6) size--;
    }
    while (!fits() && size > 5) size--;
    const tw = Math.max(...lines.map(l => g.measureText(l).width)), bw = Math.min(176, tw + 12), bh = lines.length * (size + 2) + 4;
    g.fillStyle = '#0d47a1'; g.fillRect(320 - bw / 2 - 1, 110 - bh - 1, bw + 2, bh + 2);
    g.fillStyle = '#1565c0'; g.fillRect(320 - bw / 2, 110 - bh, bw, bh);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, 320, 110 - bh + 2 + (size + 2) * (i + 0.5)));
    g.textBaseline = 'alphabetic';
  }
  // Zaun
  g.strokeStyle = 'rgba(120,130,140,.55)'; g.lineWidth = 1;
  for (let x = -60; x < STAGE_W + 60; x += 7) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 32, 162); g.moveTo(x + 32, 128); g.lineTo(x, 162); g.stroke(); }
  g.fillStyle = '#78909c'; for (let x = 0; x < STAGE_W; x += 40) g.fillRect(x, 124, 3, 38);
  g.fillRect(0, 124, STAGE_W, 3);
  // Boden
  g.fillStyle = '#a39e95'; g.fillRect(0, 160, STAGE_W, VH - 160);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * STAGE_W, 160 + Math.random() * 65, 2, 1); }
  g.fillStyle = '#8f8a81'; g.fillRect(0, 160, STAGE_W, 2);
  // Himmel und Hölle + Spielfeldlinien
  const hop = ['#f44336', '#2196f3', '#ffeb3b', '#4caf50', '#9c27b0'];
  hop.forEach((c, i) => { g.fillStyle = c; g.fillRect(40 + i * 18, 204, 16, 10); g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.fillText(String(i + 1), 48 + i * 18, 212); });
  g.fillStyle = '#ffffff'; g.fillRect(0, 216, STAGE_W, 2); g.fillRect(318, 166, 2, 50);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(320, 192, 34, 10, 0, 0, 7); g.stroke();
}
drawBg();

// ============================================================
//  Grafik: Kämpfer (Pixel-Figuren mit Gelenken)
// ============================================================
const R = Math.PI / 180, OUT = '#1b1b1b';
const sin = a => Math.sin(a * R), cos = a => Math.cos(a * R);
function lerp(a, b, t) { return a + (b - a) * t; }
function line(c, x1, y1, x2, y2, w, col) {
  c.lineWidth = w + 2; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function circ(c, x, y, r, col, outline = true) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  if (outline) { c.lineWidth = 1.2; c.strokeStyle = OUT; c.stroke(); }
}
function ell(c, x, y, rx, ry, col, rot = 0, outline = true) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  if (outline) { c.lineWidth = 1.2; c.strokeStyle = OUT; c.stroke(); }
}
function poly(c, pts, col, outline = true) {
  c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath();
  c.fillStyle = col; c.fill(); if (outline) { c.lineWidth = 1; c.strokeStyle = OUT; c.stroke(); }
}

function ext(f) {   // Ausholen 0..1 für Angriffs-Animation
  const m = f.move; if (!m || !m.hits.length) return Math.min(1, f.t / 8);
  const h = m.hits[m.hits.length - 1], first = m.hits[0];
  if (f.t < first.at) return f.t / first.at;
  if (f.t < h.at + h.len) return 1;
  return Math.max(0, 1 - (f.t - h.at - h.len) / Math.max(1, m.total - h.at - h.len));
}
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (t, a, b) => cl01((t - a) / (b - a)), smo = x => x * x * (3 - 2 * x);
function mixP(P, Q, e) { for (const k in Q) P[k] = typeof Q[k] === 'number' ? lerp(P[k] ?? 0, Q[k], e) : (e >= 0.5 ? Q[k] : P[k]); return P; }
// Ablauf aus Schlüsselposen: [Startbild, Pose, Überblenddauer]
function track(P, t, keys) { for (const [t0, q, d] of keys) if (t >= t0) mixP(P, q, smo(seg(t, t0, t0 + (d || 6)))); return P; }
const PZ = {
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
const GUARD = { lean: 0, fT: 12, fS: -4, bT: -14, bS: -22, fU: 38, fF: 150, bU: 22, bF: 140, head: 0, drop: 0, face: 'normal' };
function pose(f, tick) {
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

function drawFighter(c, f, camX, groundY = GROUND, tick = 0) {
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
function drop(c, x, y) {   // Schweißtropfen
  c.fillStyle = '#4fc3f7'; c.beginPath(); c.moveTo(x, y - 2.6); c.quadraticCurveTo(x + 1.9, y, x, y + 1.6); c.quadraticCurveTo(x - 1.9, y, x, y - 2.6); c.fill();
  c.strokeStyle = '#0277bd'; c.lineWidth = 0.5; c.stroke();
}
function bookClosed(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#c62828'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.roundRect(-4.5, -6, 9, 12, 1.2); c.fill(); c.stroke();
  c.fillStyle = '#fffde7'; c.fillRect(3, -5, 1.3, 10); c.fillStyle = '#fdd835'; c.fillRect(-4.5, -1.2, 7.5, 1.7);
  c.restore();
}
function bookOpen(c, x, y, page) {   // aufgeschlagenes Buch, blättert ab und zu um
  c.save(); c.translate(x, y); c.rotate(-0.12);
  c.fillStyle = '#c62828'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.roundRect(-10.5, -7, 21, 13.5, 1.6); c.fill(); c.stroke();
  const pg = (pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = '#fffdf3'; c.fill(); c.strokeStyle = '#8d6e63'; c.lineWidth = 0.5; c.stroke(); };
  pg([-9.6, -6.3, -0.3, -5.4, -0.3, 5.6, -9.6, 5.2]); pg([9.6, -6.3, 0.3, -5.4, 0.3, 5.6, 9.6, 5.2]);
  c.strokeStyle = '#b0bec5'; c.lineWidth = 0.55;
  for (let i = 0; i < 4; i++) { const yy = -3.4 + i * 2.2; c.beginPath(); c.moveTo(-8.4, yy); c.lineTo(-1.6, yy + 0.4); c.moveTo(1.6, yy + 0.4); c.lineTo(8.4, yy); c.stroke(); }
  if (page < 1) { const k = Math.cos(page * Math.PI), lift = Math.sin(page * Math.PI) * 2; pg([0, -5.4, 9.4 * k, -6.3 - lift, 9.4 * k, 5.2 - lift, 0, 5.6]); }
  c.restore();
}
function star(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = OUT; c.stroke();
}
function glasses(c, x, y) {   // dicke Streber-Brille
  c.fillStyle = 'rgba(200,230,255,.35)'; c.beginPath(); c.arc(x, y, 3.8, 0, 7); c.fill();
  c.lineWidth = 1.8; c.strokeStyle = '#111'; c.stroke();
  c.beginPath(); c.moveTo(x - 3.6, y - 1); c.lineTo(x - 9, y - 2); c.moveTo(x + 3.6, y); c.lineTo(x + 6, y + 0.5); c.stroke();
  c.fillStyle = '#ffffff'; c.fillRect(x + 1, y - 2.5, 1.5, 1.5);
}

function eyes(c, x, y, face, col = '#111') {
  if (face === 'hurt') { c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 2, y - 2); c.lineTo(x + 2, y + 2); c.moveTo(x + 2, y - 2); c.lineTo(x - 2, y + 2); c.stroke(); return; }
  if (face === 'kiss' || face === 'stop') { c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y + (face === 'kiss' ? 0 : 1), 2, Math.PI * (face === 'kiss' ? 1 : 0), Math.PI * (face === 'kiss' ? 2 : 1)); c.stroke(); return; }
  if (face === 'read') { c.strokeStyle = '#111'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y - 0.6, 2.1, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); return; }
  if (face === 'scared') { circ(c, x, y, 3, '#fff'); circ(c, x + 0.3, y + 0.2, 1, col, false); return; }
  circ(c, x, y, 2.2, col, false); c.fillStyle = '#fff'; c.fillRect(x, y - 1.5, 1, 1);
}
function mouth(c, x, y, face) {
  c.strokeStyle = '#3e0000'; c.lineWidth = 1.2; c.beginPath();
  if (face === 'happy') { c.arc(x, y - 1, 2.5, 0.1 * Math.PI, 0.9 * Math.PI); }
  else if (face === 'hurt' || face === 'stop' || face === 'scared') { c.ellipse(x, y, 1.6, 2, 0, 0, Math.PI * 2); }
  else if (face === 'kiss') { c.stroke(); heart(c, x + 3, y, 3.2, '#ec407a'); return; }
  else { c.moveTo(x - 2, y); c.lineTo(x + 2, y - 0.5); }
  c.stroke();
}
function heart(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.4, x, y - s * 0.4);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.2, x, y + s); c.fill();
}
function drawHead(c, key, ch, x, y, face, tick) {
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

// ============================================================
//  Kämpfer-Logik
// ============================================================
function makeFighter(ch, x, dir, isCpu) {
  return { ch, sc: SCL(ch), kind: CHARS[ch].kind || 'kid', gift: 'kiss', x, y: 0, vx: 0, vy: 0, dir, state: 'idle', t: 0, move: null, moveKey: '', done: [], hp: HP, maxHp: HP, meter: 0,
    stun: 0, buffer: [], queued: null, walk: 0, seed: Math.random() * 6, cpu: isCpu, combos: COMBOS.normal, dmgMul: 1, projCool: 0 };
}
let G = null;   // laufendes Match
// Spiel-Zufall (Computergegner, Sprüche) getrennt vom optischen Zufall (Funken, Staub, Zuschauer):
// so lässt sich ein Kampf für die Kampf-Aufnahme mit festem Startwert exakt wiederholen
let rnd = Math.random;
function seedRnd(n) {
  let a = n >>> 0;
  rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function startMove(f, key) {
  let m = MOVES[key];
  if (key === 'special') { key = CHARS[f.ch].special.type === 'dash' ? 'dash' : 'proj'; m = MOVES[key]; f.special = true; }
  else f.special = false;
  if (key === 'kiss') { if (f.meter < 100) return; f.meter = 0; f.kissHit = false; }
  if (key === 'proj' && G.projs.some(p => p.owner === f)) { key = 'kick'; m = MOVES.kick; f.special = false; }
  f.state = 'attack'; f.move = m; f.moveKey = key; f.t = 0; f.done = []; f.queued = null;
  if (!m.air) f.vx = 0;
  if (m.launch) { f.vy = m.launch.vy; f.vx = m.launch.vx * f.dir; f.y = -1; }
  if (key === 'wurf') { f.grabFrom = G.frame; addWord('@w.hajime', f.x, GROUND + f.y - 82 * f.sc, '#ffeb3b', 1.2, '#b71c1c'); }
  const label = f.special ? '@sp.' + f.ch : (m.name ? '@c.' + key : null);
  if (label) addWord(label, f.x, GROUND + f.y - 82 * f.sc, '#ffffff', 1.1, '#5e35b1');
  sfx.whoosh();
}

function canAct(f) { return ['idle', 'walk', 'crouch', 'block'].includes(f.state); }

function onPress(f, b, frame) {
  if (b === 'p') f.lastP = G ? G.frame : frame;   // für das Befreien aus dem Judo-Wurf
  if (f.state === 'hit' || STILL.includes(f.state)) return;
  f.buffer.push({ b, frame }); if (f.buffer.length > 5) f.buffer.shift();
  const grounded = f.y >= 0;
  if (!(f.state === 'attack' && (['kiss', 'hammer', 'salto', 'bombe', 'bombeLand'].includes(f.moveKey) || f.move?.launch))) {
    for (const cb of f.combos) {
      if (!!cb.air === grounded) continue;
      const n = cb.seq.length, last = f.buffer.slice(-n);
      if (last.length < n || last.map(x => x.b).join('') !== cb.seq) continue;
      let ok = true; for (let i = 1; i < n; i++) if (last[i].frame - last[i - 1].frame > 22) ok = false;
      if (ok) { f.buffer = []; startMove(f, cb.move); return; }
    }
  }
  if (canAct(f)) {
    if (!grounded) return;
    if (b === 'k' && f.state === 'crouch') startMove(f, 'lowkick');
    else startMove(f, b === 'p' ? 'punch' : 'kick');
  } else if (f.state === 'jump') {
    startMove(f, 'airkick');
  } else if (f.state === 'attack') f.queued = b;
}

function pushDir(f, b, frame) { if (f.state === 'hit' || STILL.includes(f.state)) return; f.buffer.push({ b, frame }); if (f.buffer.length > 5) f.buffer.shift(); }
function updateFighter(f, inp, opp, frame) {
  {  // Richtungs-Tipper für Kombos merken (nur beim Drücken, nicht beim Halten)
    const fw = !!(f.dir === 1 ? inp.r : inp.l), dn = !!inp.d, up = !!inp.u;
    if (fw && !f.pF) pushDir(f, 'F', frame); if (dn && !f.pD) pushDir(f, 'D', frame); if (up && !f.pU) pushDir(f, 'U', frame);
    f.pF = fw; f.pD = dn; f.pU = up;
  }
  if (inp.pP) onPress(f, 'p', frame);
  if (inp.kP) onPress(f, 'k', frame);
  if (inp.xP) f.kissBuf = 24;   // Kuss-Druck kurz merken, falls die Figur gerade beschäftigt ist
  if (f.kissBuf > 0) { f.kissBuf--; if (f.meter >= 100 && canAct(f) && f.y >= 0) { f.kissBuf = 0; startMove(f, 'kiss'); } }
  const grounded = f.y >= 0;
  const fwd = f.dir === 1 ? inp.r : inp.l, back = f.dir === 1 ? inp.l : inp.r;
  f.t++;
  f.inv = f.state === 'attack' && !!f.move?.inv && f.t >= f.move.inv[0] && f.t < f.move.inv[1];   // Purzelbaum/Salto: nicht treffbar

  if (STILL.includes(f.state)) { f.vx = 0; }
  else if (f.state === 'hit') {
    f.stun--; f.vx *= 0.85;
    if (f.stun <= 0 && grounded) { f.state = 'idle'; f.t = 0; }
  } else if (f.state === 'attack' && !f.move) { f.state = 'idle'; f.t = 0;   // Schutz: ungültiger Zustand darf die Spielschleife nie anhalten
  } else if (f.state === 'attack') {
    const m = f.move;
    if (m.dash) f.vx = (f.t >= m.dash[0] && f.t < m.dash[1]) ? m.dash[2] * f.dir : f.vx * 0.7;
    if (f.moveKey === 'hammer') { if (f.t === 1) f.vy = Math.min(f.vy, -1.5); if (f.t === 12) f.vy = 5; }
    if (f.moveKey === 'salto' && f.t === 1) { f.vy = Math.min(f.vy, -3.6); f.vx = 1.8 * f.dir; }
    if (f.moveKey === 'bombe') { if (f.t === 1) { f.vy = Math.min(f.vy, -2.2); f.vx = 0.5 * f.dir; } else if (f.t > 8) f.vy += 0.55; }
    if (m.spawnAt && f.t === m.spawnAt) spawnProj(f);
    if (!m.air && !m.launch && grounded) f.vx *= 0.8;
    if (f.t >= m.total && grounded) {
      if (f.moveKey === 'kiss' && !f.kissHit) { f.meter = 50; addWord('@w.miss', f.x, GROUND - 80 * f.sc, '#f48fb1', 0.9); }
      f.state = 'idle'; f.t = 0; f.move = null;
      if (f.queued) { const q = f.queued; f.queued = null; startMove(f, q === 'p' ? 'punch' : 'kick'); }
    }
  } else if (grounded) {
    f.blocking = false;
    if (inp.u) { f.state = 'jump'; f.t = 0; f.vy = -6.4; f.y = -1; f.vx = fwd ? 2.2 * f.dir : back ? -2 * f.dir : 0; sfx.jump(); }
    else if (inp.d) { f.state = 'crouch'; f.vx = 0; f.blocking = back; }
    else if (fwd) { f.state = 'walk'; f.vx = 1.7 * f.dir; f.walk += 0.22; }
    else if (back) { f.state = 'walk'; f.vx = -1.35 * f.dir; f.walk -= 0.18; f.blocking = true; }
    else { f.state = 'idle'; f.vx = 0; }
    if (f.blocking && opp.state === 'attack' && Math.abs(opp.x - f.x) < 70 && f.state !== 'crouch') f.state = 'block';
  }
  // Physik
  if (!grounded || f.vy < 0) {
    f.vy += 0.32; f.y += f.vy;
    if (f.y >= 0) {
      f.y = 0; f.vy = 0; addDust(f.x);
      if (f.state === 'attack' && f.moveKey === 'bombe') { startMove(f, 'bombeLand'); bombeFx(f); }
      else if (f.state === 'jump' || (f.state === 'attack' && (f.move.air || f.move.launch))) { f.state = 'idle'; f.t = 0; f.move = null; f.vx = 0; }
      if (f.state === 'hit') f.vx *= 0.5;
    }
  }
  f.x += f.vx;
  f.x = Math.max(16, Math.min(STAGE_W - 16, f.x));
  if (f.y >= 0 && ['idle', 'walk', 'crouch', 'block'].includes(f.state)) f.dir = opp.x >= f.x ? 1 : -1;
}

function bombeFx(f) {   // Popo-Bombe schlägt auf: Schockwelle
  addWord('@w.bumm', f.x, GROUND - 62 * f.sc, '#ff7043', 1.4, '#3e2723');
  addBurst({ x: f.x, y: GROUND - 4, t: 0, life: 16, size: 26, col: '#ffcc80' });
  for (let i = 0; i < 14; i++) addPart({ type: 'dust', x: f.x + (i - 6.5) * 4, y: GROUND - 1, vx: (i - 6.5) * 0.35, vy: -Math.random() * 1.4, life: 26 });
  G.shake = 10; sfx.big();
}
function box(f) {   // Trefferfläche des Verteidigers (relativ zum Boden)
  const top = (f.state === 'crouch' || f.state === 'giveup' ? -34 : -68) * f.sc;
  return { x0: f.x - 11 * f.sc, x1: f.x + 11 * f.sc, y0: GROUND + f.y + top, y1: GROUND + f.y };
}
function checkHits(a, d) {
  if (a.state !== 'attack' || d.inv) return;
  const m = a.move;
  m.hits.forEach((h, i) => {
    if (a.done.includes(i) || a.t < h.at || a.t >= h.at + h.len) return;
    if (d.state === 'giveup' || d.state === 'victory') return;
    const xa = m.both ? a.x - m.reach * a.sc : a.x + a.dir * 6 * a.sc, xb = a.x + (m.both ? 1 : a.dir) * m.reach * a.sc;   // Schockwelle trifft beidseitig
    const z = ZONES[m.zone], y0 = GROUND + a.y + z[0] * a.sc, y1 = GROUND + a.y + z[1] * a.sc;
    const b = box(d);
    if (Math.max(Math.min(xa, xb), b.x0) > Math.min(Math.max(xa, xb), b.x1)) return;
    if (Math.max(y0, b.y0) > Math.min(y1, b.y1)) return;
    a.done.push(i);
    applyHit(a, d, h, d.x - a.dir * 8, Math.max(y0, b.y0) + 8);
  });
}
const WORDS = ['@hit0', '@hit1', '@hit2', '@hit3', '@hit4', '@hit5', '@hit6'];
function applyHit(a, d, h, hx, hy) {
  if (h.grab) {   // Judo-Wurf: nicht blockbar, aber mit 👊 im richtigen Moment befreien
    if (d.y < 0 || d.state === 'giveup') return;
    if ((d.lastP ?? -999) >= a.grabFrom) {
      addWord('@w.free', d.x, hy - 14, '#80deea', 1.2); d.vx = 3.5 * a.dir; a.vx = -2 * a.dir; d.state = 'idle'; sfx.block(); return;
    }
    d.hp -= h.dmg * a.dmgMul; d.state = 'hit'; d.t = 0; d.move = null; d.stun = 46; d.y = -1; d.vy = -6.5; d.vx = -a.dir * 2.6;
    addWord('@w.ippon', d.x, hy - 20, '#ffeb3b', 1.5, '#b71c1c'); addBurst({ x: hx, y: hy, t: 0, life: 16, size: 20, col: '#ff5722' });
    sfx.big(); G.shake = 12; G.hitstop = 6; a.meter = Math.min(100, a.meter + 12); d.meter = Math.min(100, d.meter + 5);
    if (d.hp <= 0) { d.hp = 0; roundEnd(a, 'hp'); }
    return;
  }
  if (h.kiss) {
    if (d.blocking && d.y >= 0) { addWord('@w.no', d.x, hy - 10, '#ffffff', 1); a.meter = 50; a.kissHit = true; sfx.block(); return; }
    a.kissHit = true;
    if (a.gift === 'apple') { sfx.win(); addWord('@w.apple', d.x, hy - 16, '#ff5252', 1.4); }
    else if (a.gift === 'star') { sfx.win(); addWord('@w.star', d.x, hy - 16, '#ffd600', 1.3); }
    else { sfx.kiss(); addWord('@w.kiss', d.x, hy - 16, '#ff4081', 1.4); }
    for (let i = 0; i < 12; i++) addPart({ type: 'heart', x: hx, y: hy - 6, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.5 - 0.5, life: 60 });
    roundEnd(a, 'kiss'); return;
  }
  const dmg = h.dmg * a.dmgMul, zone = h.zone || (a.move ? a.move.zone : 'mid'), anim = a.move ? a.move.anim : 'punch';
  const kd = a.move?.both ? (Math.sign(d.x - a.x) || a.dir) : a.dir;   // Stoßrichtung
  const crouching = d.state === 'crouch' || (d.state === 'block' && d.pD);
  if (d.blocking && d.y >= 0 && d.state !== 'hit' && !(zone === 'low' && !crouching) && !(zone === 'over' && crouching)) {
    d.hp -= dmg * 0.15; d.vx = 2.5 * kd; d.state = 'block'; d.t = 0;
    addWord('@w.block', d.x, hy - 8, '#90caf9', 0.8); addBurst({ x: hx, y: hy, t: 0, life: 8, size: 7, col: '#90caf9' });
    sfx.block(); G.hitstop = 2;
  } else {
    d.hp -= dmg; d.state = 'hit'; d.t = 0; d.move = null; d.stun = 14 + (h.knock > 5 ? 10 : 0);
    d.vx = h.knock * kd * 0.7; if (d.y < 0 || h.knock > 5) { d.vy = Math.min(d.vy, -2.8); if (d.y >= 0) d.y = -1; }
    const big = h.dmg >= 10;
    addBurst({ x: hx, y: hy, t: 0, life: big ? 14 : 10, size: big ? 18 : 12, col: big ? '#ff5722' : '#ffeb3b' });
    for (let i = 0; i < (big ? 10 : 5); i++) addPart({ type: 'spark', x: hx, y: hy, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.7) * 4, life: 16 });
    addWord(WORDS[Math.floor(Math.random() * WORDS.length)], hx, hy - 6, big ? '#ff7043' : '#ffeb3b', big ? 1.3 : 1);
    big ? sfx.big() : (anim === 'kick' || anim === 'lowkick' ? sfx.kick() : sfx.punch());
    if (h.trip) { d.vy = -3.6; d.y = -1; d.stun = 34; addWord('@w.rums', d.x, GROUND - 30 * d.sc, '#ffab40', 1.1); }
    G.hitstop = big ? 7 : 3; G.shake = big ? 10 : 4;
    a.meter = Math.min(100, a.meter + 12); d.meter = Math.min(100, d.meter + 5);
    if (navigator.vibrate && !d.cpu) navigator.vibrate(big ? 60 : 25);
  }
  if (d.hp <= 0) { d.hp = 0; roundEnd(a, 'hp'); }
}

function spawnProj(f) {
  const fx = CHARS[f.ch].special.fx;
  const R = { fire: 9, gust: 15, water: 12, mud: 11, spit: 9, plane: 9, book: 9, calc: 9, eraser: 10 }[fx] || 10;
  G.projs.push({ owner: f, kind: fx, x: f.x + f.dir * 22 * f.sc, y: GROUND + f.y - 42 * f.sc, vx: (fx === 'fire' ? 3.8 : 3.2) * f.dir,
    dmg: fx === 'fire' ? 12 : f.kind === 'teacher' ? 13 : 11, r: R * (f.kind === 'teacher' ? 1.2 : 1), t: 0 });
  sfx.fire();
}
function updateProjs() {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const p = G.projs[i]; p.x += p.vx; p.t++;
    const d = p.owner === G.f[0] ? G.f[1] : G.f[0];
    const b = box(d);
    let gone = p.x < -20 || p.x > STAGE_W + 20;
    if (!gone && G.phase === 'fight' && p.x + p.r > b.x0 && p.x - p.r < b.x1 && p.y + p.r > b.y0 && p.y - p.r < b.y1 && d.state !== 'giveup' && !d.inv) {
      applyHit(p.owner, d, { dmg: p.dmg, knock: 6, zone: 'mid' }, p.x, p.y); gone = true;
    }
    for (const q of G.projs) if (q !== p && q.owner !== p.owner && Math.abs(q.x - p.x) < p.r + q.r) {
      addWord('@w.puff', p.x, p.y - 10, '#ffffff', 1); q.x = -999; gone = true;
    }
    if (gone) G.projs.splice(i, 1);
  }
}

// ============================================================
//  Effekte
// ============================================================
function emit(ev) { if (G && G.net === 'host') G.events.push(ev); }
function addWord(text, x, y, col, scale = 1, stroke = '#000', args) {
  if (!G) return;
  G.words.push({ text, args, x, y, col, scale, stroke, t: 0, rot: (Math.random() - 0.5) * 0.4 });
  emit({ k: 'w', text, args, x, y, col, scale, stroke });
  crowdReact(x);
}
function addBurst(b) { G.bursts.push(b); emit(Object.assign({ k: 'u' }, b)); }
function addPart(q) { G.parts.push(q); emit(Object.assign({ k: 'q' }, q)); }
function addDust(x) { if (G) for (let i = 0; i < 6; i++) addPart({ type: 'dust', x: x + (Math.random() - 0.5) * 14, y: GROUND - 1, vx: (Math.random() - 0.5) * 1.5, vy: -Math.random() * 0.8, life: 22 }); }

// ============================================================
//  Steuerung: Mensch (Touch + Tastatur) und Computer
// ============================================================
const human = { l: 0, r: 0, u: 0, d: 0, pend: { p: 0, k: 0, x: 0 }, tap: { l: 0, r: 0, u: 0, d: 0 }, padL: 0, padR: 0, padU: 0, padD: 0, keyL: 0, keyR: 0, keyU: 0, keyD: 0 };
function readHuman() {
  const T = human.tap;   // kurze Tipper zählen mindestens ein Bild lang
  const o = { l: human.padL || human.keyL || T.l, r: human.padR || human.keyR || T.r, u: human.padU || human.keyU || T.u, d: human.padD || human.keyD || T.d,
    pP: human.pend.p > 0, kP: human.pend.k > 0, xP: human.pend.x > 0 };
  human.pend.p = human.pend.k = human.pend.x = 0; T.l = T.r = T.u = T.d = 0;
  return o;
}
const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
document.body.classList.toggle('touch', hasTouch);
const pad = document.getElementById('pad'), knob = document.getElementById('padKnob');
let padId = null;
function padSet(e) {
  const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), max = r.width * 0.32;
  if (d > max) { dx *= max / d; dy *= max / d; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  const dz = r.width * 0.12;
  human.padL = dx < -dz; human.padR = dx > dz; human.padU = dy < -dz * 1.5; human.padD = dy > dz * 1.5;
  for (const k of ['L', 'R', 'U', 'D']) if (human['pad' + k]) human.tap[k.toLowerCase()] = 1;
}
function padReset() { padId = null; knob.style.transform = ''; human.padL = human.padR = human.padU = human.padD = 0; }
pad.addEventListener('pointerdown', e => { e.preventDefault(); padId = e.pointerId; pad.setPointerCapture(e.pointerId); padSet(e); });
pad.addEventListener('pointermove', e => { if (e.pointerId === padId) padSet(e); });
pad.addEventListener('pointerup', e => { if (e.pointerId === padId) padReset(); });
pad.addEventListener('pointercancel', e => { if (e.pointerId === padId) padReset(); });
document.querySelectorAll('.act').forEach(b => {
  const k = b.dataset.b;
  b.addEventListener('pointerdown', e => { e.preventDefault(); human.pend[k]++; b.classList.add('on'); initAudio(); });
  const off = () => b.classList.remove('on');
  b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
});
const KEYMAP = { ArrowLeft: 'keyL', ArrowRight: 'keyR', ArrowUp: 'keyU', ArrowDown: 'keyD' };
window.addEventListener('keydown', e => {
  if (KEYMAP[e.key]) { human[KEYMAP[e.key]] = 1; human.tap[KEYMAP[e.key][3].toLowerCase()] = 1; e.preventDefault(); }
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === ' ') human.pend.p++;
  if (k === 's') human.pend.k++;
  if (k === 'd') human.pend.x++;
});
window.addEventListener('keyup', e => { if (KEYMAP[e.key]) human[KEYMAP[e.key]] = 0; });

// Schwierigkeit 0..1 je Stufe: Leicht < früheres Leicht, Mittel = früheres Leicht, Monster beginnt etwa beim früheren Normal
function diffT(level, mode) {
  const x = (level - 1) / 19;
  if (mode === 'leicht') return Math.pow(x * 0.25, 0.7);
  if (mode === 'mittel') return Math.pow(x * 0.6, 0.7);
  return 0.15 + 0.85 * Math.pow(x, 0.7);
}
function makeAI(me, opp, level, mode) {
  const t = diffT(level, mode), over = mode === 'monster' ? (level - 1) / 19 : 0, boss = !!me.boss;
  const SC = me.sc || 1, judo = me.ch === 'rentier';
  const P = {
    react: lerp(30, 4, t) * (boss ? 0.8 : 1) * (mode === 'leicht' ? 1.3 : 1),   // Reaktionszeit in Frames
    agg: Math.min(0.95, lerp(0.35, 0.9, t) + 0.05 * over),                      // Angriffslust
    block: lerp(0.03, 0.95, t),                     // erkennt Angriffe und blockt
    lowRead: lerp(0.3, 1, t),                      // blockt tiefe Angriffe richtig geduckt
    punish: lerp(0, 0.9, t),                       // bestraft danebengegangene Angriffe
    combo: Math.min(0.9, lerp(0, 0.75, t) + 0.15 * over),   // nutzt Kombos
    anti: lerp(0, 0.85, t),                        // fängt Sprünge ab
    special: lerp(0.05, 0.5, t),                   // Spezialangriff aus der Ferne
    hop: lerp(0, 0.8, t),                          // springt über Feuerbälle
    kiss: me.kind === 'teacher' ? 0 : lerp(0.2, 0.9, t),   // Lehrer küssen keine Schüler
    space: t > 0.35,                               // hält geschickt Abstand
    grab: judo ? lerp(0.25, 0.55, t) : 0,          // Friedrich: Judo-Würfe
  };
  let cool = 40, hold = null, blockPlan = null, seenAtk = -1, punished = -1, antiDone = false;
  const queue = [];
  const pick = a => a[Math.floor(rnd() * a.length)];
  return function read(frame) {
    const o = { l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 };
    if (G.phase !== 'fight') return o;
    while (queue.length && queue[0].at <= frame) {
      const q = queue.shift();
      if (q.move) { if (q.air ? (me.y < 0 && (me.state === 'jump' || me.moveKey === 'airkick')) : (canAct(me) && me.y >= 0)) startMove(me, q.move); }
      else o[q.b + 'P'] = 1;
    }
    const F = me.dir === 1 ? 'r' : 'l', B = me.dir === 1 ? 'l' : 'r';
    const d = Math.abs(opp.x - me.x);
    // 1) Gegner greift an → rechtzeitig blocken (zu spät = Treffer, das macht leichte Gegner schwach)
    const atkId = opp.state === 'attack' ? frame - opp.t : -1;
    if (atkId >= 0 && atkId !== seenAtk && opp.move) {
      seenAtk = atkId;
      const range = opp.move.reach + 30 + (opp.move.dash ? 80 : 0);
      if (opp.move.hits.length && d < range && rnd() < P.block) {
        const delay = Math.round(P.react * 0.5);
        const low = opp.move.zone === 'low' && rnd() < P.lowRead;
        blockPlan = { from: frame + delay, until: frame + delay + Math.min(60, opp.move.total), low: low && opp.move.zone !== 'over' };
      }
    }
    // Feuerball / Windstoß kommt → drüberspringen oder blocken
    const proj = G.projs.find(p => p.owner === opp && !p.seen && Math.sign(me.x - p.x) === Math.sign(p.vx) && Math.abs(p.x - me.x) < 110);
    if (proj) {
      proj.seen = true;
      if (rnd() < P.hop * 0.35 && canAct(me) && me.y >= 0) queue.push({ move: 'rolle', at: frame + Math.round(P.react * 0.3) });   // unten durchrollen
      else if (rnd() < P.hop) { hold = { keys: ['u', 'F'], n: 4 }; if (rnd() < P.combo) queue.push({ move: pick(['hammer', 'hammer', 'salto', 'bombe']), at: frame + 10, air: true }); }
      else if (rnd() < P.block) blockPlan = { from: frame + Math.round(P.react * 0.4), until: frame + 45, low: false };
    }
    if (blockPlan) {
      // Block lösen, sobald der gegnerische Angriff vorbei ist → dann sofort kontern
      const om = opp.state === 'attack' ? opp.move : null, lh = om && om.hits.length ? om.hits[om.hits.length - 1] : null;
      if (frame > blockPlan.until || (frame > blockPlan.from + 2 && !G.projs.some(p => p.owner === opp) && (!om || (lh && opp.t > lh.at + lh.len)))) blockPlan = null;
      else if (frame >= blockPlan.from) { o[B] = 1; if (blockPlan.low) o.d = 1; return o; }
    }
    if (hold) { hold.keys.forEach(k => o[k === 'F' ? F : k === 'B' ? B : k] = 1); if (--hold.n <= 0) hold = null; return o; }
    // 2) Bestrafen: Gegner hat daneben geschlagen und ist noch in der Erholung
    if (canAct(me) && me.y >= 0 && opp.state === 'attack' && opp.move && opp.move.hits.length && punished !== atkId) {
      const last = opp.move.hits[opp.move.hits.length - 1];
      if (opp.t > last.at + last.len && d < 50 * SC) {
        punished = atkId;
        if (judo && d < 34 * SC && rnd() < P.grab) { queue.push({ move: 'wurf', at: frame }); return o; }   // Konter-Wurf
        if (rnd() < P.punish * (me.t < 20 && me.state === 'block' ? 1.2 : 1)) { queue.push(rnd() < P.combo ? { move: pick(['wirbel', 'rakete', 'feger', 'rolle', 'muehle']), at: frame } : { b: 'p', at: frame }); return o; }
      }
    }
    // 3) Gegner springt heran → Raketentritt als Abwehr
    if (opp.y >= 0) antiDone = false;
    else if (!antiDone && canAct(me) && me.y >= 0 && d < 70 && opp.vy > -3) {
      antiDone = true;
      if (rnd() < P.anti) { queue.push({ move: 'rakete', at: frame }); return o; }
    }
    if (--cool > 0 || queue.length) return o;
    cool = P.react * (0.6 + rnd() * 0.8);
    if (!canAct(me) || me.y < 0) { cool = 3; return o; }
    // Kuss im richtigen Moment
    if (me.meter >= 100 && d < 34 * SC && rnd() < P.kiss && (opp.state !== 'attack' || rnd() < 0.2)) { queue.push({ b: 'x', at: frame }); return o; }
    // Spezialangriff aus der Ferne
    if (CHARS[me.ch].special.type === 'proj' && d > 110 && rnd() < P.special && !G.projs.some(p => p.owner === me)) { queue.push({ move: 'special', at: frame }); return o; }
    if (d > 46 * SC) {
      if (P.space && d < 120 && rnd() < P.combo * 0.6) { queue.push({ move: CHARS[me.ch].special.type === 'dash' && rnd() < 0.4 ? 'special' : 'sturm', at: frame }); return o; }
      if (P.space && d < 110 && rnd() < P.combo * 0.25) { queue.push({ move: 'rad', at: frame }); return o; }
      if (rnd() < 0.05 + 0.1 * t) { hold = { keys: ['u', 'F'], n: 4 }; if (rnd() < P.combo) queue.push({ move: pick(['hammer', 'salto', 'bombe']), at: frame + 12, air: true }); return o; }
      hold = { keys: ['F'], n: 8 + rnd() * 16 }; return o;
    }
    // in Reichweite
    if (P.space && rnd() < 0.15 * t) { hold = { keys: ['B'], n: 10 }; return o; }   // zurückweichen, locken
    if (judo && d < 34 * SC && opp.y >= 0 && opp.state !== 'attack' && rnd() < P.grab * 0.6) { queue.push({ move: 'wurf', at: frame }); return o; }
    if (rnd() < P.agg) {
      if (rnd() < P.combo) queue.push({ move: pick(['wirbel', 'rakete', 'feger', 'special', 'wirbel', 'feger', 'sturm', 'rad', 'muehle', 'rolle']), at: frame });
      else if (rnd() < 0.2 + 0.25 * t) { hold = { keys: ['d'], n: 10 }; queue.push({ b: 'k', at: frame + 2 }); }   // tiefer Tritt
      else queue.push({ b: rnd() < 0.55 ? 'p' : 'k', at: frame });
    } else if (rnd() < 0.3) hold = { keys: ['B'], n: 12 };
    return o;
  };
}

// ============================================================
//  Match- und Runden-Ablauf
// ============================================================
const S = { profile: null, ch: null, mode: 'leicht', stage: 1 };
function opponentFor(ch, stage) { const others = ORDER.filter(c => c !== ch); return others[(stage - 1) % others.length]; }

function startFight(o) {
  const mode = S.mode;
  const p = makeFighter(S.ch, 260, 1, false), c = makeFighter(o.opp, 380, -1, true);
  p.combos = combosFor(mode, S.profile);
  p.dmgMul = { leicht: 1.8, mittel: 1.5 }[mode] || 1;
  const t = diffT(o.level, mode), over = mode === 'monster' ? (o.level - 1) / 19 : 0;
  c.dmgMul = (mode === 'leicht' ? lerp(0.4, 0.55, t) : mode === 'mittel' ? lerp(0.55, 0.95, t) : lerp(0.8, 1.4, t)) * (1 + 0.25 * over);
  c.boss = !!o.boss; c.title = o.title || null;
  c.maxHp = c.hp = Math.round(HP * (o.hpMul || 1) * (1 + 0.3 * over));
  p.gift = giftType(p, c); c.gift = giftType(c, p);
  p.dname = S.pname; c.dname = '@ch.' + c.ch;
  G = { f: [p, c], frame: 0, phase: 'intro', phaseT: 0, round: 1, wins: [0, 0], timer: ROUND_TIME * 60,
    projs: [], words: [], bursts: [], parts: [], hitstop: 0, shake: 0, camX: 120, lost: 0 };
  G.ai = makeAI(c, p, o.level, mode);
  drawFace('face0', p.ch); drawFace('face1', c.ch);
  document.getElementById('name0').textContent = S.pname;
  document.getElementById('name1').textContent = (c.boss ? '👑 ' : '') + CHARS[c.ch].name;
  hideAll(); document.getElementById('hud').classList.remove('hidden');
  document.body.classList.add('fighting');
  startRound();
}
function startMatch(stage) {
  S.camp = false; S.stage = stage;
  startFight({ opp: opponentFor(S.ch, stage), level: stage, boss: stage % 5 === 0, hpMul: stage % 5 === 0 ? 1.2 : 1 });
}
function startCamp(i) {
  S.camp = true; S.node = i;
  const n = CAMPAIGN[i], level = n.final ? 20 : 1 + Math.round(i * 19 / 20);
  startFight({ opp: n.opp, level, boss: n.teacher || n.final, hpMul: n.final ? 1.6 : n.teacher ? 1.3 : 1, title: n.final ? 'final' : n.teacher ? 'teacher' : null });
}
function startRound() {
  const [p, c] = G.f;
  Object.assign(p, { x: 260, y: 0, vx: 0, vy: 0, dir: 1, state: 'idle', t: 0, move: null, hp: p.maxHp, stun: 0, buffer: [], queued: null });
  Object.assign(c, { x: 380, y: 0, vx: 0, vy: 0, dir: -1, state: 'idle', t: 0, move: null, hp: c.maxHp, stun: 0, buffer: [], queued: null });
  G.projs = []; G.timer = ROUND_TIME * 60; G.phase = 'intro'; G.phaseT = 0; G.camX = 120;
  if (G.net) N.rin.p = N.rin.k = N.rin.x = 0;
  const c1 = G.f[1], first = G.round === 1;
  let b = '@b.round', sp = '@s.r' + Math.min(5, G.round), a = { n: G.round };
  if (first && c1.title === 'teacher') { b = '@b.teacher'; sp = '@s.teacher'; a = { n: '@ch.' + c1.ch }; }
  else if (first && c1.title === 'final') { b = '@b.final'; sp = '@s.final'; }
  else if (first && c1.boss) { b = '@b.boss'; sp = '@s.boss'; }
  G.taunt = null; G.bubble = null;
  G.tIntro = first && !G.net && (c1.title === 'teacher' || c1.title === 'final');   // Lehrer/Friedrich treten auf
  banner(b, a); say(sp, 1.4, a);
}
function roundEnd(winner, kind) {
  if (G.phase !== 'fight') return;
  G.phase = 'end'; G.phaseT = 0;
  const loser = winner === G.f[0] ? G.f[1] : G.f[0];
  loser.state = 'giveup'; loser.t = 0; loser.vx = 0; loser.move = null;
  if (winner.state !== 'attack') { winner.state = 'idle'; }
  G.winner = winner; G.loser = loser; G.endKind = kind;
  if (winner) G.wins[winner === G.f[0] ? 0 : 1]++;
  G.final = G.wins[0] >= 2 || G.wins[1] >= 2;   // letzte Runde → Tanz + Buch
  setTimeout(() => say('@s.stop', 1.8), kind === 'kiss' ? 500 : 150);
  crowdReact(0, true);
  taunt(winner, kind);
}
// Wer gewinnt, sagt einen Spruch (gegen den Computer nur, wenn der Spieler verliert; im Mehrspieler ohne "Looooser")
let lastTaunt = null;
function taunt(winner, kind) {
  if (!winner || (!G.net && winner !== G.f[1])) return;
  const pool = ['tg0', 'tg1', 'tg3', 'tg4', 'tg5', 'tg6', 'tg7', 'tg8'];
  if (!G.net) pool.push('tg2');
  const extra = winner.kind === 'nerd' ? 'tgNerd' : winner.kind === 'teacher' ? 'tgTeacher' : winner.kind === 'boss' ? 'tgBoss' : null;
  if (extra) pool.push(extra, extra);
  const opts = pool.filter(k => k !== lastTaunt);
  const key = opts[Math.floor(rnd() * opts.length)];
  lastTaunt = key;
  G.taunt = { key, w: G.f.indexOf(winner) }; G.lastTaunt = key;
  emit({ k: 'tn', key, w: G.taunt.w });
  setTimeout(() => { if (G && G.taunt && G.taunt.key === key) say('@' + key, 1.3); }, kind === 'kiss' ? 1700 : 1300);
}
function roundTimeout() {
  const [p, c] = G.f;
  if (Math.abs(p.hp - c.hp) < 0.5) { G.phase = 'end'; G.phaseT = 0; G.winner = null; G.loser = null; banner('@b.draw'); return; }
  roundEnd(p.hp > c.hp ? p : c, 'time');
}
function afterRound() {
  if (G.wins[0] >= 2 || G.wins[1] >= 2) { endMatch(G.wins[0] >= 2); return; }
  G.round++; startRound();
}
function endMatch(won) {
  G.phase = 'over';
  document.getElementById('hud').classList.add('hidden'); document.body.classList.remove('fighting');
  if (G.net) { netEnd(won); return; }
  document.getElementById('winInfo').textContent = '';
  if (S.camp) { campEnd(won); return; }
  if (!won) {
    document.getElementById('loseInfo').textContent = T('lose.info', { n: TX(G.f[1].dname) }) + (G.lastTaunt ? '  💬 ' + T(G.lastTaunt) : '');
    show('scrLose'); return;
  }
  sfx.win(); say('@s.won', 1.5);
  const stars = G.wins[1] === 0 ? (G.f[0].hp > G.f[0].maxHp / 2 ? 3 : 2) : 1;
  const pr = prog(S.profile, S.ch, S.mode);
  pr.stars[S.stage] = Math.max(pr.stars[S.stage] || 0, stars);
  if (S.stage < STAGES) pr.unlocked = Math.max(pr.unlocked, S.stage + 1);
  persist();
  document.getElementById('winStars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">⭐</span>`).join('');
  document.getElementById('btnNext').classList.toggle('hidden', S.stage >= STAGES);
  show('scrWin'); announceTricks();
}

function newTricks() {   // noch nicht vorgestellte, aber freigeschaltete Tricks
  save.tricksSeen ??= {};
  const own = tricksFor(S.profile), seen = save.tricksSeen[S.profile] || 0;
  if (own.length <= seen) return [];
  save.tricksSeen[S.profile] = own.length; persist();
  return own.slice(seen);
}
function announceTricks() {
  const list = newTricks(), info = document.getElementById('winInfo'), cv = document.getElementById('trickDemo');
  document.getElementById('scrWin').classList.toggle('demo', list.length > 0);
  if (!list.length) { cv.classList.add('hidden'); return; }
  const tk = TRICK_KEYS[S.mode === 'monster' ? 'normal' : 'leicht'];
  const txt = T(list.length > 1 ? 'tr.newMany' : 'tr.new', { n: list.map(k => T('c.' + k) + ' ' + tk[k]).join(' · ') });
  info.textContent = (info.textContent ? info.textContent + '  ' : '') + txt;
  cv.classList.remove('hidden'); trickDemo(cv, list);
}
// Kleine Vorführung der neuen Tricks mit der eigenen Figur
let demoRun = 0;
function trickDemo(cv, list) {
  const run = ++demoRun, g = cv.getContext('2d'), Wd = cv.width, Hd = cv.height, GY = Hd - 10;
  const f = makeFighter(S.ch, 0, 1, false), k0 = 0.8 / f.sc;
  let i = -1, D = null, tick = 0;
  const next = () => {
    i = (i + 1) % list.length; const k = list[i], air = MOVES[k].air;
    D = { k, at: 0, rest: 0, x: 34, y: 0, vy: air ? -6.4 : 0, ph: air ? 'jump' : 'atk' };
  };
  next();
  const frame = () => {
    if (run !== demoRun || cv.classList.contains('hidden') || document.getElementById('scrWin').classList.contains('hidden')) return;
    tick++;
    const m = MOVES[D.k];
    if (D.ph === 'jump') { f.state = 'jump'; f.t = D.at; D.y += D.vy; D.vy += 0.32; if (++D.at >= 8) { D.ph = 'atk'; D.at = 0; } }
    else if (D.ph === 'atk') {
      D.at++; f.state = 'attack'; f.move = m; f.moveKey = D.k; f.t = D.at;
      if (m.air) {
        if (D.k === 'salto') { if (D.at === 1) D.vy = Math.min(D.vy, -3.6); D.x += 1.8; }
        if (D.k === 'bombe') { if (D.at === 1) D.vy = Math.min(D.vy, -2.2); else if (D.at > 8) D.vy += 0.55; D.x += 0.5; }
        D.vy += 0.32; D.y += D.vy;
        if (D.y >= 0) { D.y = 0; if (D.k === 'bombe') { D.ph = 'land'; D.at = 0; } else D.ph = 'rest'; }
      } else {
        if (m.dash && D.at >= m.dash[0] && D.at < m.dash[1]) D.x += m.dash[2] * 0.8;
        if (D.at >= m.total) D.ph = 'rest';
      }
    } else if (D.ph === 'land') { D.at++; f.state = 'attack'; f.move = MOVES.bombeLand; f.moveKey = 'bombeLand'; f.t = D.at; if (D.at >= 30) D.ph = 'rest'; }
    else { f.state = 'idle'; f.move = null; f.t = D.rest; if (++D.rest > 40) next(); }
    f.x = D.x; f.y = D.y;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Wd, Hd);
    const K2 = k0 * f.sc, camY = Math.max(0, -D.y * K2 - 18);   // Kamera geht bei Sprüngen mit
    g.setTransform(1, 0, 0, 1, 0, camY);
    g.fillStyle = '#9e9e9e'; g.fillRect(0, GY, Wd, Hd); g.fillStyle = '#bdbdbd'; g.fillRect(0, GY, Wd, 1.5);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(f.x * K2 + 6, GY + 1, 12, 2.6, 0, 0, 7); g.fill();
    g.setTransform(K2, 0, 0, K2, 6, camY);
    drawFighter(g, f, 0, GY / (k0 * f.sc), tick);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = 'bold 9px sans-serif'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2.5; g.textAlign = 'left';
    const label = T('c.' + D.k); g.strokeText(label, 4, 11); g.fillText(label, 4, 11);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function campEnd(won) {
  if (!won) { document.getElementById('loseInfo').textContent = T('lose.info', { n: TX(G.f[1].dname) }) + (G.lastTaunt ? '  💬 ' + T(G.lastTaunt) : ''); show('scrLose'); return; }
  sfx.win();
  const stars = G.wins[1] === 0 ? (G.f[0].hp > G.f[0].maxHp / 2 ? 3 : 2) : 1;
  const cp = campProg(S.profile, S.mode), n = CAMPAIGN[S.node];
  cp.stars[S.node] = Math.max(cp.stars[S.node] || 0, stars); cp.done = Math.max(cp.done, S.node + 1);
  let info = '';
  if (n.teacher || n.final) { const u = unlocked(S.profile); if (!u[n.opp]) { u[n.opp] = true; info = T('win.unlock', { n: '@ch.' + n.opp }); } }
  if (n.final) { info = T('win.final') + ' ' + info; say('@s.rocked', 1.4); }
  else say('@s.won', 1.5);
  persist();
  document.getElementById('winStars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">⭐</span>`).join('');
  document.getElementById('winInfo').textContent = info;
  document.getElementById('btnNext').classList.toggle('hidden', !!n.final);
  show('scrWin'); announceTricks();
}
function step() {
  if (!G) return;
  if (G.net === 'guest') { guestStep(); return; }
  if (G.net === 'host' && !netReady()) { showNetStatus(); return; }
  simStep();
  if (G && G.net === 'host' && NET.trace) (window.__trH ||= []).push([performance.timeOrigin + performance.now(), G.f[0].x, G.f[1].x, G.frame]);
  if (G && G.net === 'host') sendSnapshot();
}
function ageFx() {
  G.words.forEach(w => w.t++); G.words = G.words.filter(w => w.t < 45);
  G.bursts.forEach(b => b.t++); G.bursts = G.bursts.filter(b => b.t < b.life);
  for (const q of G.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.type === 'heart' ? -0.02 : 0.15; q.life--; }
  G.parts = G.parts.filter(q => q.life > 0);
  if (G.shake > 0) G.shake--;
}
// Auftritt vor Lehrer-Kämpfen: Lehrer zeigt mit dem Finger, dann erhobener Zeigefinger; Tippen überspringt
function introStep(p, c, tap) {
  const L = c.ch === 'rentier' ? ['inF1', 'inF2'] : ['in1', 'in2'];
  if (G.phaseT > 12 && G.phaseT < 225 && tap) { G.phaseT = 225; try { speechSynthesis.cancel(); } catch (e) {} }
  const t = G.phaseT;
  if (t === 55) { hideAll(); c.state = 'intro_point'; c.t = 0; G.bubble = { key: L[0], w: 1 }; say('@' + L[0], 0.7); }
  if (t === 62) { p.state = 'scared'; p.t = 0; }
  if (t === 140) { c.state = 'intro_wag'; c.t = 0; G.bubble = { key: L[1], w: 1 }; say('@' + L[1], 0.7); }
  if (t === 225) { c.state = 'idle'; c.t = 0; p.state = 'idle'; p.t = 0; G.bubble = null; }
}
function simStep() {
  if (!G || G.phase === 'over') return;
  G.frame++;
  const [p, c] = G.f;
  if (G.hitstop > 0) { G.hitstop--; return; }
  G.phaseT++;
  const raw = readHuman(), tap = raw.pP || raw.kP || raw.xP;
  if (G.phase === 'intro') {
    const TI = G.tIntro, goAt = TI ? (c.ch === 'rentier' ? 270 : 230) : 80, hintAt = TI ? 225 : 40;
    if (TI) introStep(p, c, tap);
    if (G.phaseT === hintAt && G.round === 1 && c.ch === 'rentier' && !G.net) banner('@b.grabHint');
    if (G.phaseT === goAt) { banner('@b.go'); say('@s.go', 1.6); }
    if (G.phaseT >= goAt + 30) { G.phase = 'fight'; hideAll(); G.bubble = null; }
  }
  const fighting = G.phase === 'fight';
  const none = { l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 };
  const ip = fighting ? raw : none;
  const ic = fighting ? G.ai(G.frame) : none;
  updateFighter(p, ip, c, G.frame); updateFighter(c, ic, p, G.frame);
  // nicht ineinander laufen, max. Abstand
  if (p.y >= -20 && c.y >= -20) {
    const dx = c.x - p.x, min = 12 * (p.sc + c.sc);
    if (Math.abs(dx) < min) { const push = (min - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1); p.x -= push; c.x += push; }
  }
  const maxD = 300;
  if (c.x - p.x > maxD) { const m = (c.x + p.x) / 2; p.x = m - maxD / 2; c.x = m + maxD / 2; }
  if (p.x - c.x > maxD) { const m = (c.x + p.x) / 2; c.x = m - maxD / 2; p.x = m + maxD / 2; }
  for (const f of G.f) f.x = Math.max(16, Math.min(STAGE_W - 16, f.x));
  if (fighting) { checkHits(p, c); checkHits(c, p); }
  updateProjs();
  if (fighting) { G.timer--; if (G.timer <= 0) roundTimeout(); }
  if (G.phase === 'end') {
    const fin = G.final && G.winner, endAt = fin ? 330 : 190;
    if (G.phaseT === 45 && G.winner) { G.winner.state = fin ? 'dance' : 'victory'; G.winner.t = 0; }
    if (fin && G.loser && G.loser.state === 'giveup' && G.loser.y >= 0 && G.phaseT >= (G.endKind === 'kiss' ? 80 : 50)) { G.loser.state = 'read'; G.loser.t = 0; }
    if (fin && G.loser && G.phaseT > 20) {   // Platz schaffen, damit Tanz und Buch nicht übereinander liegen
      const Wn = G.winner, L = G.loser, gap = 36 * (Wn.sc + L.sc), dx = L.x - Wn.x, need = gap - Math.abs(dx);
      if (need > 0) {
        const dir = dx >= 0 ? 1 : -1, nx = Math.max(16, Math.min(STAGE_W - 16, L.x + dir * Math.min(2, need)));
        if (nx === L.x) Wn.x = Math.max(16, Math.min(STAGE_W - 16, Wn.x - dir * Math.min(2, need))); else L.x = nx;
      }
    }
    if (G.phaseT === 60 && G.winner) banner('@b.winner', { n: G.winner.dname }, true);
    if (fin && !G.net && G.phaseT > 100 && tap) G.phaseT = endAt;   // Tippen = weiter
    if (G.phaseT >= endAt) { afterRound(); if (!G || G.phase === 'over') return; }
  }
  // Kamera
  const mid = (p.x + c.x) / 2;
  G.camX += (Math.max(0, Math.min(STAGE_W - VW, mid - VW / 2)) - G.camX) * 0.12;
  // Effekte altern
  G.words.forEach(w => w.t++); G.words = G.words.filter(w => w.t < 45);
  G.bursts.forEach(b => b.t++); G.bursts = G.bursts.filter(b => b.t < b.life);
  for (const q of G.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.type === 'heart' ? -0.02 : 0.15; q.life--; }
  G.parts = G.parts.filter(q => q.life > 0);
  if (G.shake > 0) G.shake--;
}

// ============================================================
//  Zeichnen
// ============================================================
const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
let W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  scale = Math.min(W / VW, H / VH); ox = (W - VW * scale) / 2; oy = (H - VH * scale) / 2;
}
window.addEventListener('resize', resize); resize();

let menuTick = 0;
const CROWD_ON = !new URLSearchParams(location.search).has('nocrowd');
const CROWD = [['wolf', 42], ['baer', 92], ['ratte', 146], ['bock', 204], ['luchs', 436], ['erdmann', 492], ['drache', 548], ['fuchs', 602]]
  .map(([ch, x], i) => ({ ch, x, phase: i * 17, cheer: 0, sprites: null }));
function crowdSprites(c) {
  const mk = (state, tick) => {
    const cv = document.createElement('canvas'); cv.width = 48; cv.height = 64; const g = cv.getContext('2d');
    g.filter = 'saturate(0.7) brightness(0.93)';
    const f = makeFighter(c.ch, 0, c.x < 320 ? 1 : -1, false); f.state = state; f.seed = 0;
    g.save(); g.translate(24, 62); const k = 0.58 / SCL(c.ch); g.scale(k, k); drawFighter(g, f, 0, 0, tick); g.restore();
    return cv;
  };
  return [mk('idle', 0), mk('victory', 0), mk('victory', 10)];
}
function drawCrowd(camX, tick) {
  if (!CROWD_ON) return;
  for (const c of CROWD) {
    const sx = c.x - camX; if (sx < -30 || sx > VW + 30) continue;
    c.sprites ||= crowdSprites(c);
    if (c.cheer > 0) c.cheer--; else if (Math.random() < 0.002) c.cheer = 25;   // ab und zu ein kleiner Hüpfer
    let img = c.sprites[0], dy = Math.sin((tick + c.phase) * 0.05) * 0.8;
    if (c.cheer > 0) { img = c.sprites[1 + (Math.floor((tick + c.phase) / 6) % 2)]; dy = -Math.abs(Math.sin((tick + c.phase) * 0.25)) * 4; }
    lc.drawImage(img, Math.round(sx - 24), Math.round(104 + dy));
  }
}
function crowdReact(x, all) { for (const c of CROWD) if (all || Math.abs(c.x - x) < 220) c.cheer = Math.max(c.cheer, 35 + (Math.random() * 25 | 0)); }
function burstPath(c, x, y, r, n = 10) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
function render() {
  const tick = G ? G.frame : ++menuTick;
  const camX = G ? G.camX : 120;
  const shX = G && G.shake ? (Math.random() - 0.5) * 4 : 0, shY = G && G.shake ? (Math.random() - 0.5) * 3 : 0;
  lc.setTransform(1, 0, 0, 1, Math.round(shX), Math.round(shY));
  lc.drawImage(bg, -Math.round(camX), 0);
  drawCrowd(camX, tick);
  if (G) {
    // Schatten
    for (const f of G.f) { lc.fillStyle = 'rgba(0,0,0,.28)'; lc.beginPath(); lc.ellipse(f.x - camX, GROUND + 1, 14 * f.sc * (1 + f.y / 120), 3 * f.sc, 0, 0, 7); lc.fill(); }
    // Projektile
    for (const p of G.projs) {
      const x = p.x - camX;
      const d = Math.sign(p.vx) || 1;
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
    }
    // Teilchen
    for (const q of G.parts) {
      const x = q.x - camX;
      if (q.type === 'heart') heart(lc, x, q.y, 3, '#ff4081');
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
function speech(Wf, text, camX, col = '#4a148c') {   // Sprechblase über einer Figur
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
function updateHud() {
  const [p, c] = G.f;
  document.getElementById('hp0').style.width = (p.hp / p.maxHp * 100) + '%';
  document.getElementById('hp1').style.width = (c.hp / c.maxHp * 100) + '%';
  const m0 = document.getElementById('mt0'), m1 = document.getElementById('mt1');
  m0.style.backgroundSize = p.meter + '% 100%'; m1.style.backgroundSize = c.meter + '% 100%';
  m0.classList.toggle('full', p.meter >= 100); m1.classList.toggle('full', c.meter >= 100);
  const bk = document.getElementById('bKiss'); bk.classList.toggle('ready', p.meter >= 100);
  if (bk.textContent !== GIFT_ICON[p.gift]) { bk.textContent = GIFT_ICON[p.gift]; document.getElementById('mi0').textContent = GIFT_ICON[p.gift]; document.getElementById('mi1').textContent = GIFT_ICON[c.gift]; }
  document.getElementById('timer').textContent = Math.ceil(G.timer / 60);
  document.getElementById('wins0').textContent = '⭐'.repeat(G.wins[0]);
  document.getElementById('wins1').textContent = '⭐'.repeat(G.wins[1]);
}

// Porträts der Kämpfer
function portrait(cv, ch, head = false) {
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
function drawFace(id, ch) { portrait(document.getElementById(id), ch, true); }

// ============================================================
//  Menüs
// ============================================================
const screens = ['scrProfile', 'scrChar', 'scrPlay', 'scrCamp', 'scrNet', 'scrHost', 'scrJoin', 'scrWait', 'scrNetMsg', 'scrNetEnd', 'scrFighter', 'scrMode', 'scrStages', 'scrBanner', 'scrWin', 'scrLose'];
function hideAll() { screens.forEach(s => document.getElementById(s).classList.add('hidden')); }
function show(id) { hideAll(); document.getElementById(id).classList.remove('hidden'); }
let bannerTimer = null;
function banner(text, args, top) {
  emit({ k: 'b', text, args, top });
  const b = document.getElementById('banner'); b.textContent = TX(text, args);
  document.getElementById('scrBanner').classList.toggle('top', !!top);   // Sieger-Banner oben, damit die Sprechblasen frei bleiben
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  show('scrBanner'); clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { if (!document.getElementById('scrBanner').classList.contains('hidden')) hideAll(); }, 1300);
}
function leaveMatch() { G = null; document.getElementById('hud').classList.add('hidden'); document.body.classList.remove('fighting'); }

function showProfiles() {
  netClose(true); leaveMatch();
  const row = document.getElementById('profileRow'); row.innerHTML = '';
  for (const c of save.chars) {
    const b = document.createElement('button'); b.className = 'card small prof';
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, c.ch); b.appendChild(cv);
    const n = document.createElement('span'); n.textContent = c.name; b.appendChild(n);
    const st = document.createElement('small'); st.textContent = '⭐ ' + totalStars(c.id); b.appendChild(st);
    const ed = document.createElement('span'); ed.className = 'edit'; ed.textContent = '✏️';
    ed.onclick = e => { e.stopPropagation(); sfx.click(); showChar(c.id); };
    b.appendChild(ed);
    b.onclick = () => { initAudio(); sfx.click(); S.profile = c.id; S.pname = c.name; S.ch = c.ch; showPlay(); };
    row.appendChild(b);
  }
  if (save.chars.length < 6) {
    const b = document.createElement('button'); b.className = 'card small add';
    b.innerHTML = `<span class="big">➕</span><span>${T('char.new')}</span>`;
    b.onclick = () => { initAudio(); sfx.click(); showChar(null); };
    row.appendChild(b);
  }
  show('scrProfile');
}
// Charakter anlegen / ändern
let editId = null, editCh = 'baer', delArmed = false;
function showChar(id) {
  editId = id; delArmed = false;
  const c = id ? save.chars.find(x => x.id === id) : null;
  editCh = c ? c.ch : 'baer';
  document.getElementById('charName').value = c ? c.name : '';
  document.getElementById('charMsg').textContent = '';
  const del = document.getElementById('btnCharDel'); del.textContent = '🗑';
  del.classList.toggle('hidden', !c || save.chars.length <= 1);
  renderAnimals(); show('scrChar');
}
function renderAnimals() {
  const row = document.getElementById('animalRow'); row.innerHTML = '';
  const u = editId ? unlocked(editId) : {};
  for (const ch of [...ORDER, ...TEACHERS, 'rentier']) {
    const open = ORDER.includes(ch) || u[ch];
    const b = document.createElement('button'); b.className = 'card tiny' + (open ? '' : ' locked') + (ch === editCh ? ' sel' : '');
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, ch); b.appendChild(cv);
    const s2 = document.createElement('span'); s2.textContent = open ? CHARS[ch].name : '🔒'; b.appendChild(s2);
    if (open) b.onclick = () => { sfx.click(); editCh = ch; renderAnimals(); };
    row.appendChild(b);
  }
}
document.getElementById('btnCharOk').onclick = () => {
  const name = cleanName(document.getElementById('charName').value);
  if (!name) { document.getElementById('charMsg').textContent = T('char.needName'); return; }
  sfx.click();
  const c = editId ? save.chars.find(x => x.id === editId) : null;
  if (c) { c.name = name; c.ch = editCh; }
  else save.chars.push({ id: 'c' + Date.now().toString(36), name, ch: editCh });
  persist(); showProfiles();
};
document.getElementById('btnCharDel').onclick = () => {
  const btn = document.getElementById('btnCharDel');
  if (!delArmed) { delArmed = true; btn.textContent = T('char.sure'); return; }
  save.chars = save.chars.filter(x => x.id !== editId);
  delete save.p[editId]; delete save.camp[editId]; delete save.unlock[editId];
  persist(); showProfiles();
};
{ const inp = document.getElementById('charName');
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') document.getElementById('btnCharOk').click(); }); }
const MODE_ICON = { leicht: '🐢', mittel: '🐇', monster: '👹' };
function showFighters() {
  const row = document.getElementById('fighterRow'); row.innerHTML = '';
  const u = unlocked(S.profile);
  for (const ch of [...ORDER, ...TEACHERS, 'rentier']) {
    const open = ORDER.includes(ch) || u[ch];
    const b = document.createElement('button'); b.className = 'card small' + (open ? '' : ' locked');
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, ch);
    b.appendChild(cv); const s = document.createElement('span'); s.textContent = open ? CHARS[ch].name : '🔒'; b.appendChild(s);
    if (open) b.onclick = () => { sfx.click(); S.ch = ch; showMode(); };
    row.appendChild(b);
  }
  show('scrFighter');
}
function showMode() { document.getElementById('modeTitle').textContent = S.pname + ' – ' + CHARS[S.ch].name; show('scrMode'); }
document.querySelectorAll('#scrMode .card').forEach(b => b.onclick = () => { sfx.click(); S.mode = b.dataset.mode; S.vs ? netPick() : S.camp ? showCamp() : showStages(); });
function comboText() {
  const sp = CHARS[S.ch].special.name;
  const n = k => T('c.' + k);
  const c = S.mode !== 'monster'
    ? ['👊👊👊 ' + n('wirbel'), '👊🦶 ' + n('rakete'), '🦶🦶🦶 ' + sp, '▶▶👊 ' + n('sturm'), '▼🦶 ' + n('feger'), '▲👊 ' + n('hammer')]
    : ['👊👊👊 ' + n('wirbel'), '👊👊🦶 ' + n('rakete'), '🦶🦶👊 ' + sp, '▶▶👊 ' + n('sturm'), '▼🦶🦶 ' + n('feger'), '▲👊👊 ' + n('hammer')];
  const tk = TRICK_KEYS[S.mode === 'monster' ? 'normal' : 'leicht'], own = S.vs ? tricksFor(null) : tricksFor(S.profile);
  for (const t of TRICKS) if (own.includes(t.k)) c.push(tk[t.k] + ' ' + n(t.k));
  const next = S.vs ? null : TRICKS.find(t => !own.includes(t.k));
  if (next) c.push('🔒 ' + T('tr.next', { n: next.at }));
  c.push(T('c.block'), T(CHARS[S.ch].kind === 'teacher' ? 'c.giftStar' : 'c.giftKiss'));
  if (!hasTouch) c.push(T('c.keys'));
  return c.map(x => `<span>${x}</span>`).join('');
}
function showCamp() {
  leaveMatch(); S.camp = true;
  const cp = campProg(S.profile, S.mode);
  document.getElementById('campTitle').textContent = '🏫 ' + ((save.school || '').trim() || T('camp.title')) + '  ' + MODE_ICON[S.mode];
  const grid = document.getElementById('campGrid'); grid.innerHTML = '';
  CAMPAIGN.forEach((n, i) => {
    const b = document.createElement('button'), open = i <= cp.done, st = cp.stars[i] || 0;
    b.className = 'st' + (n.teacher ? ' boss' : '') + (n.final ? ' boss final' : '') + (open ? '' : ' locked');
    if (open) {
      const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; portrait(cv, n.opp, true); b.appendChild(cv);
      const t = document.createElement('span');
      t.innerHTML = (n.final ? T('camp.final') : n.teacher ? CHARS[n.opp].name : String(i + 1)) + '<br>' + '⭐'.repeat(st) + '☆'.repeat(3 - st);
      b.appendChild(t);
      b.onclick = () => { initAudio(); sfx.click(); startCamp(i); };
    } else b.textContent = n.final ? '👑' : n.teacher ? '🎓' : '🔒';
    grid.appendChild(b);
  });
  document.getElementById('comboInfo2').innerHTML = comboText();
  show('scrCamp');
}
function showStages() {
  leaveMatch();
  const pr = prog(S.profile, S.ch, S.mode);
  S.camp = false;
  document.getElementById('stagesTitle').textContent = CHARS[S.ch].name + '  ' + MODE_ICON[S.mode];
  const grid = document.getElementById('stageGrid'); grid.innerHTML = '';
  for (let s = 1; s <= STAGES; s++) {
    const b = document.createElement('button'), open = s <= pr.unlocked, st = pr.stars[s] || 0;
    b.className = 'st' + (open ? '' : ' locked') + (s % 5 === 0 ? ' boss' : '');
    if (open) {
      const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; portrait(cv, opponentFor(S.ch, s), true);
      b.appendChild(cv);
      const t = document.createElement('span'); t.innerHTML = (s % 5 === 0 ? '👑' : '') + s + '<br>' + '⭐'.repeat(st) + '☆'.repeat(3 - st); b.appendChild(t);
      b.onclick = () => { initAudio(); sfx.click(); startMatch(s); };
    } else b.textContent = s % 5 === 0 ? '👑' : '🔒';
    grid.appendChild(b);
  }
  document.getElementById('comboInfo').innerHTML = comboText();
  show('scrStages');
}
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
  sfx.click(); const to = b.dataset.back;
  if (to === 'profile') showProfiles(); else if (to === 'fighter') showFighters(); else if (to === 'char') showChar(editId); else if (to === 'mode') showMode(); else if (to === 'camp') showCamp();
  else if (to === 'play') showPlay(); else if (to === 'netcancel') { netClose(); showPlay(); }
});
const btnSound = document.getElementById('btnSound'), btnSound2 = document.getElementById('btnSound2');
function setSound(on) {
  save.sound = on; persist(); if (master) master.gain.value = on ? 1 : 0;
  if (!on && 'speechSynthesis' in window) speechSynthesis.cancel();
  for (const b of [btnSound, btnSound2]) b.textContent = on ? '🔊' : '🔇';
}
for (const b of [btnSound, btnSound2]) b.onclick = () => { initAudio(); setSound(!save.sound); };
document.getElementById('btnHome').onclick = () => { sfx.click(); if (G && G.net) { netClose(); showPlay(); } else S.camp ? showCamp() : showStages(); };
document.getElementById('btnStages').onclick = document.getElementById('btnStages2').onclick = () => { sfx.click(); S.camp ? showCamp() : showStages(); };
document.getElementById('btnRetry').onclick = document.getElementById('btnRetry2').onclick = () => { sfx.click(); S.camp ? startCamp(S.node) : startMatch(S.stage); };
document.getElementById('btnNext').onclick = () => { sfx.click(); S.camp ? startCamp(Math.min(CAMPAIGN.length - 1, S.node + 1)) : startMatch(Math.min(STAGES, S.stage + 1)); };
document.getElementById('btnCamp').onclick = () => { sfx.click(); S.vs = false; S.camp = true; showMode(); };
{  // Schulname im Eingangsmenü
  const inp = document.getElementById('schoolName');
  inp.value = save.school || '';
  inp.addEventListener('input', () => { save.school = inp.value.slice(0, 24); persist(); drawBg(); });
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); });
}
document.addEventListener('visibilitychange', () => { if (actx) document.hidden ? actx.suspend() : actx.resume(); });


// ============================================================
//  Mehrspieler über zwei Geräte (PeerJS / WebRTC) – robust
//  - Gastgeber rechnet das Spiel, Gast schickt nur Eingaben
//  - Herzschlag erkennt tote Verbindungen, Gast wählt sich automatisch neu ein
//  - Störungen des Vermittlungsservers beenden das Spiel NICHT
// ============================================================
const SYMS = ['🐻', '🍎', '⭐', '🚗', '🌈', '🐟', '⚽', '🍦', '🚀', '🌻'];
const ID_PREFIX = 'pausenhof-champions-v1-';
const LOCAL = new URLSearchParams(location.search).has('local');   // Test: zwei Fenster im selben Browser
// Eigener Mehrspieler-Server (Cloudflare). Leer = Direktverbindung über PeerJS als Notlösung.
const SERVER_URL = 'https://pausenhof-server.vviktor-tomm.workers.dev';
const SERVER = (new URLSearchParams(location.search).get('server') || SERVER_URL).replace(/\/$/, '');
const QP = new URLSearchParams(location.search);
const NET = { pingEvery: 500, lagAfter: 1500, deadAfter: 4000, deadAway: 30000, retryEvery: 2500, giveUp: 90000, joinTimeout: 15000,
  snapFight: +QP.get('snap') || 3,      // im Kampf: Spielstand alle 3 Bilder = 20× pro Sekunde
  snapIdle: +QP.get('snapIdle') || 12,  // Intro, Rundenende, Pause: 5× pro Sekunde
  interp: QP.get('interp') !== '0',     // Gast glättet zwischen zwei Spielständen
  oppDelay: QP.has('od') ? +QP.get('od') : null, oppAhead: +QP.get('oa') || 0,   // Testschalter für die Gegner-Glättung
  pingIdle: 600, pingMax: 3000,         // Herzschlag nur bei Funkstille, spätestens alle 3 s (für die 📶-Anzeige)
  hbAlways: QP.has('hbAlways'), lag: +QP.get('lag') || 0, trace: QP.has('trace') };
const N = { role: null, peer: null, conn: null, bc: null, ws: null, token: null, state: 'idle', session: null, other: null, hostId: null,
  myPick: null, otherPick: null, again: { me: false, other: false }, rin: { b: 0, p: 0, k: 0, x: 0 },
  last: 0, rtt: 0, lostAt: 0, otherAway: false, timer: null, retry: null, wake: null, lastBits: -1,
  lastStart: null, lastEnd: null, simDropUntil: 0, joinStarted: 0, lastSent: 0, lastPing: 0, cnt: {} };
const now = () => performance.now();
const overlay = document.getElementById('netOverlay'), ovText = document.getElementById('netOvText'), ovBtn = document.getElementById('netOvHome');

function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
function makePeer(id) { return id ? new Peer(id, { debug: 1, pingInterval: 4000 }) : new Peer({ debug: 1, pingInterval: 4000 }); }

function netSend(m) {
  const ok = netSendRaw(m);
  if (ok) { N.lastSent = now(); N.cnt[m.t] = (N.cnt[m.t] || 0) + 1; }
  return ok;
}
function netSendRaw(m) {
  if (now() < N.simDropUntil) return false;                        // Test: Funkloch simulieren
  try {
    if (N.bc) {
      const msg = { from: N.role, m }, bc = N.bc;
      if (NET.lag) setTimeout(() => { try { bc.postMessage(msg); } catch (e) {} }, NET.lag * (0.5 + Math.random()));   // Test: schwankende Leitung
      else bc.postMessage(msg);
      return true;
    }
    if (SERVER) {
      const w = N.ws;
      if (!w || w.readyState !== 1) return false;
      if (m.t === 'st' && w.bufferedAmount > 16000) return false;   // Leitung staut → Spielstand auslassen
      w.send(JSON.stringify(m)); return true;
    }
    const c = N.conn;
    if (!c || !c.open) return false;
    if (m.t === 'st' && c.dataChannel && c.dataChannel.bufferedAmount > 16000) return false;   // Leitung staut → Spielstand auslassen
    c.send(m); return true;
  } catch (e) { return false; }
}
function wakeOn() { try { if ('wakeLock' in navigator && !N.wake && !document.hidden) navigator.wakeLock.request('screen').then(w => { N.wake = w; w.addEventListener('release', () => { N.wake = null; }); }).catch(() => {}); } catch (e) {} }
function wakeOff() { try { N.wake && N.wake.release(); } catch (e) {} N.wake = null; }

function netClose(silent) {
  if (N.state === 'ok' && !silent) netSend({ t: 'bye' });
  clearInterval(N.timer); clearInterval(N.retry);
  try { N.conn && N.conn.close(); } catch (e) {}
  try { N.peer && N.peer.destroy(); } catch (e) {}
  try { N.bc && N.bc.close(); } catch (e) {}
  try { if (N.ws) { const w = N.ws; N.ws = null; w.close(1000); } } catch (e) {}
  wakeOff();
  Object.assign(N, { role: null, peer: null, conn: null, bc: null, ws: null, token: null, state: 'idle', session: null, other: null, hostId: null,
    myPick: null, otherPick: null, again: { me: false, other: false }, timer: null, retry: null, otherAway: false,
    lastStart: null, lastEnd: null, lastBits: -1 });
  S.vs = false;
  overlay.classList.add('hidden'); document.getElementById('netq').classList.add('hidden');
}
function netLost(text) {
  if (!N.role) return;
  netClose(true); leaveMatch();
  document.getElementById('netMsgText').textContent = text;
  show('scrNetMsg');
}

// ---------- Herzschlag & Überwachung ----------
function startHeartbeat() {
  clearInterval(N.timer);
  N.timer = setInterval(() => {
    if (!N.role) return;
    if (N.state === 'ok') {
      if (NET.hbAlways || now() - N.lastSent > NET.pingIdle || now() - N.lastPing > NET.pingMax) {
        netSend({ t: 'ping', ts: now(), b: N.lastBits < 0 ? 0 : N.lastBits }); N.lastPing = now();
      }
      const limit = N.otherAway ? NET.deadAway : NET.deadAfter;
      if (now() - N.last > limit) broken('@r.noAnswer');
    }
    showNetStatus();
  }, NET.pingEvery);
}
function netReady() { return N.state === 'ok' && !N.otherAway && now() - N.last < NET.lagAfter; }
function showNetStatus() {
  const q = document.getElementById('netq');
  if (!N.role || !G || !G.net) { q.classList.add('hidden'); }
  else {
    q.classList.remove('hidden');
    const ms = Math.round(N.rtt);
    q.textContent = '📶 ' + (N.state === 'ok' ? ms + ' ms' : '…');
    q.className = ms < 90 ? 'good' : ms < 220 ? 'mid' : 'bad';
  }
  if (!N.role) { overlay.classList.add('hidden'); return; }
  let txt = null, btn = false;
  if (N.state === 'reconnecting') {
    const left = Math.max(0, Math.ceil((NET.giveUp - (now() - N.lostAt)) / 1000));
    txt = T('n.reconnect', { s: left }); btn = true;
  } else if (N.state === 'ok' && N.otherAway) { txt = T('n.away', { n: N.other }); btn = true; }
  else if (N.state === 'ok' && G && G.net && now() - N.last > NET.lagAfter) txt = T('n.wobbly');
  overlay.classList.toggle('hidden', !txt);
  if (txt) { ovText.textContent = txt; ovBtn.classList.toggle('hidden', !btn); }
}
function broken(reason) {
  if (N.state !== 'ok') return;
  N.state = 'reconnecting'; N.lostAt = now(); N.otherAway = false;
  console.log('Verbindung unterbrochen:', reason);
  if (!N.bc && !SERVER) { try { N.conn && N.conn.close(); } catch (e) {} N.conn = null; }
  clearInterval(N.retry);
  N.retry = setInterval(() => {
    if (N.state !== 'reconnecting') { clearInterval(N.retry); return; }
    if (now() - N.lostAt > NET.giveUp) { netLost(T('n.lostWhy', { r: TX(reason) })); return; }
    if (N.role === 'guest') guestDial(); else hostKeepAlive();
  }, NET.retryEvery);
  if (N.role === 'guest') guestDial(); else hostKeepAlive();
  showNetStatus();
}
function resumed() {
  N.state = 'ok'; N.last = now(); clearInterval(N.retry);
  showNetStatus(); wakeOn();
}

// ---------- Gastgeber ----------
async function hostRoom() {
  netClose(true); N.role = 'host'; S.vs = true;
  const code = [0, 0, 0, 0].map(() => Math.floor(Math.random() * SYMS.length));
  document.getElementById('codeShow').innerHTML = code.map(i => `<span>${SYMS[i]}</span>`).join('');
  const msg = document.getElementById('hostMsg');
  show('scrHost'); startHeartbeat();
  N.hostId = ID_PREFIX + code.join('');
  if (LOCAL) { N.bc = new BroadcastChannel(N.hostId); N.bc.onmessage = e => { if (e.data.from !== 'host') onNet(e.data.m); }; msg.textContent = T('n.waiting'); return; }
  msg.textContent = T('n.opening');
  if (SERVER) { N.token = Math.random().toString(36).slice(2, 12); wsOpen(); return; }
  try { await loadPeer(); } catch (e) { return netLost(T('n.noInternet')); }
  if (N.role !== 'host') return;
  hostPeer();
}
function hostPeer() {
  const msg = document.getElementById('hostMsg');
  try { N.peer && N.peer.destroy(); } catch (e) {}
  const peer = N.peer = makePeer(N.hostId);
  peer.on('open', () => { if (!N.other) msg.textContent = T('n.waiting'); });
  peer.on('disconnected', () => {   // nur der Vermittlungsserver ist weg – die Spielverbindung läuft weiter
    setTimeout(() => { try { if (N.peer === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500);
  });
  peer.on('error', err => {
    if (N.peer !== peer) return;
    if (err.type === 'unavailable-id') {
      if (!N.other) { hostRoom(); return; }            // Code vergeben → neuer Code
      setTimeout(() => { if (N.peer === peer && N.role === 'host') hostPeer(); }, 3000);   // Server hält alte Sitzung noch kurz fest
      return;
    }
    if (!N.other) msg.textContent = T('n.retry');
    if (peer.destroyed || err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed')
      setTimeout(() => { if (N.peer === peer && N.role === 'host') { try { peer.disconnected && !peer.destroyed ? peer.reconnect() : hostPeer(); } catch (e) { hostPeer(); } } }, 3000);
  });
  peer.on('connection', conn => {
    if (N.state === 'ok' && N.conn && N.conn.open) { conn.on('open', () => conn.close()); return; }   // es spielt schon jemand
    const old = N.conn; N.conn = conn; wireConn(conn);
    try { old && old !== conn && old.close(); } catch (e) {}
  });
}
function hostKeepAlive() {   // während der Gast neu wählt: beim Server erreichbar bleiben
  if (SERVER && !LOCAL) { if (!N.ws || N.ws.readyState > 1) wsOpen(); return; }
  if (LOCAL || !N.peer) return;
  try { if (N.peer.destroyed) hostPeer(); else if (N.peer.disconnected) N.peer.reconnect(); } catch (e) {}
}

// ---------- Gast ----------
async function joinRoom(code) {
  netClose(true); N.role = 'guest'; S.vs = true;
  const msg = document.getElementById('joinMsg'); msg.textContent = T('n.connecting');
  N.hostId = ID_PREFIX + code.join(''); N.joinStarted = now(); N.notFound = LOCAL;
  startHeartbeat();
  if (LOCAL) {
    N.bc = new BroadcastChannel(N.hostId); N.bc.onmessage = e => { if (e.data.from !== 'guest') onNet(e.data.m); };
    netSend({ t: 'hello', name: S.pname, session: null });
  } else if (SERVER) {
    N.token = Math.random().toString(36).slice(2, 12); guestDial();
  } else {
    try { await loadPeer(); } catch (e) { joinFailed(T('n.noInternet')); return; }
    if (N.role !== 'guest') return;
    guestDial();
  }
  // erste Verbindung: regelmäßig nachfassen, bis der Gastgeber antwortet
  clearInterval(N.retry);
  N.retry = setInterval(() => {
    if (N.role !== 'guest' || N.session) { clearInterval(N.retry); return; }
    if (now() - N.joinStarted > NET.joinTimeout) { joinFailed(T(N.notFound ? 'n.noRoom' : 'n.fail')); return; }
    if (LOCAL) netSend({ t: 'hello', name: S.pname, session: null }); else guestDial();
  }, NET.retryEvery);
}
function joinFailed(text) { document.getElementById('joinMsg').textContent = text; netClose(true); resetSlots(); }
function guestDial() {
  if (LOCAL) { netSend({ t: 'hello', name: S.pname, session: N.session }); return; }
  if (SERVER) {
    if (!N.ws || N.ws.readyState > 1) wsOpen();
    else if (N.ws.readyState === 1) netSend({ t: 'hello', name: S.pname, session: N.session });
    return;
  }
  const dial = () => {
    try { N.conn && N.conn.close(); } catch (e) {}
    const c = N.peer.connect(N.hostId, { reliable: true, serialization: 'json' });
    N.conn = c; wireConn(c);
  };
  try {
    if (!N.peer || N.peer.destroyed) {
      const peer = N.peer = makePeer();
      peer.on('open', () => { if (N.peer === peer) dial(); });
      peer.on('disconnected', () => setTimeout(() => { try { if (N.peer === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500));
      peer.on('error', err => { if (N.peer !== peer) return; if (err.type === 'peer-unavailable') N.notFound = true; if (peer.destroyed) N.peer = null; });
    } else if (N.peer.disconnected) { N.peer.reconnect(); }
    else if (N.peer.open) dial();
  } catch (e) { N.peer = null; }
}
function wsOpen() {
  try { if (N.ws) { const old = N.ws; N.ws = null; old.close(1000); } } catch (e) {}
  const url = SERVER.replace(/^http/, 'ws') + '/room/' + N.hostId + '?role=' + N.role + '&token=' + N.token;
  let ws;
  try { ws = N.ws = new WebSocket(url); } catch (e) { N.ws = null; return; }
  ws.onopen = () => {
    if (N.ws !== ws) return;
    if (N.role === 'host' && !N.other) document.getElementById('hostMsg').textContent = T('n.waiting');
    if (N.role === 'guest') netSend({ t: 'hello', name: S.pname, session: N.session });
  };
  ws.onmessage = e => {
    if (N.ws !== ws) return;
    let m; try { m = JSON.parse(e.data); } catch (err) { return; }
    if (m.t === '_taken') { if (N.role === 'host' && !N.other) hostRoom(); return; }   // Code schon vergeben → neuer Code
    if (m.t === '_peer') {
      if (N.role === 'guest' && !N.session) { N.notFound = !m.on; if (m.on) netSend({ t: 'hello', name: S.pname, session: null }); }
      return;
    }
    onNet(m);
  };
  ws.onclose = () => {
    if (N.ws !== ws) return;
    N.ws = null;
    if (N.state === 'ok') broken('@r.server');
    else if (N.role === 'host' && !N.other) { document.getElementById('hostMsg').textContent = T('n.serverDown'); setTimeout(() => { if (N.role === 'host' && !N.ws) wsOpen(); }, 3000); }
  };
  ws.onerror = () => {};
}
function wireConn(conn) {
  conn.on('open', () => {
    if (conn !== N.conn) return;
    N.last = now();
    if (N.role === 'guest') netSend({ t: 'hello', name: S.pname, session: N.session });
  });
  conn.on('data', m => { if (conn === N.conn) onNet(m); });
  const dead = () => { if (conn === N.conn && N.state === 'ok') broken('@r.closed'); };
  conn.on('close', dead); conn.on('error', dead);
}

// ---------- Nachrichten ----------
function onNet(m) {
  if (now() < N.simDropUntil || !m || !m.t) return;
  N.last = now();
  switch (m.t) {
    case 'hello':   // nur beim Gastgeber
      if (N.role !== 'host') return;
      if (N.session && m.session === N.session) {          // Gast ist zurück → weiter wie vorher
        netSend({ t: 'welcome', session: N.session, name: S.pname, resume: true });
        resumed(); resendState();
      } else if (!N.other) {                                // erster Kontakt
        N.session = Math.random().toString(36).slice(2, 10); N.other = m.name;
        netSend({ t: 'welcome', session: N.session, name: S.pname });
        resumed(); connected();
      }
      break;
    case 'welcome':  // nur beim Gast
      if (N.role !== 'guest') return;
      if (!N.session) { N.session = m.session; N.other = m.name; resumed(); connected(); }
      else if (m.session === N.session) { resumed(); if (N.myPick && !(G && G.net)) netSend({ t: 'pick', ch: N.myPick.ch, mode: N.myPick.mode }); }
      break;
    case 'ping': netSend({ t: 'pong', ts: m.ts }); if (N.role === 'host' && typeof m.b === 'number') N.rin.b = m.b; break;
    case 'pong': N.rtt = N.rtt ? N.rtt * 0.7 + (now() - m.ts) * 0.3 : now() - m.ts; break;
    case 'pick': N.otherPick = { ch: m.ch, mode: m.mode, name: N.other }; updateWait(); tryStart(); break;
    case 'start': if (N.role === 'guest' && !(G && G.net)) startGuestMatch(m); break;
    case 'in': if (N.role === 'host') { N.rin.b = m.b; N.rin.p += m.p; N.rin.k += m.k; N.rin.x += m.x; N.urgent = true; } break;
    case 'st': if (N.role === 'guest' && G && G.net === 'guest') applySnap(m); break;
    case 'end': if (N.role === 'guest' && G && G.net) netEnd(m.w === 1); break;
    case 'again': N.again.other = true; updateAgain(); break;
    case 'away': N.otherAway = true; showNetStatus(); break;
    case 'back': N.otherAway = false; showNetStatus(); break;
    case 'bye': netLost(T('n.left', { n: N.other || T('n.player') })); break;
  }
}
function resendState() {   // nach Wiederverbindung: Gast auf den aktuellen Stand bringen
  if (G && G.net === 'host' && N.lastStart) netSend(N.lastStart);
  else if (!G && N.lastEnd) netSend(N.lastEnd);
}
function connected() {
  const t = T('n.here', { n: N.other });
  document.getElementById('hostMsg').textContent = t; document.getElementById('joinMsg').textContent = t;
  sfx.win(); wakeOn();
  setTimeout(() => { if (N.role) showMode(); }, 900);
}
document.addEventListener('visibilitychange', () => {
  if (!N.role) return;
  if (document.hidden) netSend({ t: 'away' });
  else { netSend({ t: 'back' }); wakeOn(); N.last = Math.max(N.last, now() - 1000); if (N.state === 'reconnecting' && N.role === 'guest') guestDial(); }
});

// ---------- Auswahl & Start ----------
function netPick() {
  N.myPick = { ch: S.ch, mode: S.mode, name: S.pname };
  netSend({ t: 'pick', ch: S.ch, mode: S.mode });
  updateWait(); show('scrWait'); tryStart();
}
function updateWait() {
  document.getElementById('waitMsg').textContent = N.otherPick ? T('n.isReady', { n: N.other }) : T('n.waitFor', { n: N.other || T('n.player') });
}
function tryStart() {
  if (N.role !== 'host' || !N.myPick || !N.otherPick || (G && G.net)) return;
  const m = { t: 'start', host: N.myPick, guest: N.otherPick };
  N.lastStart = m; N.lastEnd = null; netSend(m); N.again = { me: false, other: false };
  startVs(m.host, m.guest, 'host');
}
function startGuestMatch(m) { N.again = { me: false, other: false }; startVs(m.guest, m.host, 'guest'); }
function startVs(me, them, role) {
  const p = makeFighter(me.ch, 260, 1, false), c = makeFighter(them.ch, 380, -1, true);
  const cmb = m => m === 'monster' || m === 'normal' ? COMBOS.normal : COMBOS.leicht, dmg = m => ({ leicht: 1.5, mittel: 1.3 }[m] || 1);
  p.combos = combosFor(me.mode, null); c.combos = combosFor(them.mode, null);   // im Mehrspieler sind alle Tricks frei p.dmgMul = dmg(me.mode); c.dmgMul = dmg(them.mode);
  p.gift = giftType(p, c); c.gift = giftType(c, p);
  p.dname = me.name; c.dname = them.name;
  G = { f: [p, c], frame: 0, phase: 'intro', phaseT: 0, round: 1, wins: [0, 0], timer: ROUND_TIME * 60,
    projs: [], words: [], bursts: [], parts: [], hitstop: 0, shake: 0, camX: 120, net: role, events: [] };
  N.rin = { b: 0, p: 0, k: 0, x: 0 }; N.last = now(); N.lastBits = -1;
  G.ai = readRemote;
  drawFace('face0', p.ch); drawFace('face1', c.ch);
  document.getElementById('name0').textContent = me.name;
  document.getElementById('name1').textContent = them.name;
  hideAll(); document.getElementById('hud').classList.remove('hidden'); document.body.classList.add('fighting');
  wakeOn();
  if (role === 'host') startRound();
}
function readRemote() {
  const b = N.rin.b, o = { l: b & 1, r: b & 2, u: b & 4, d: b & 8, pP: N.rin.p > 0, kP: N.rin.k > 0, xP: N.rin.x > 0 };
  N.rin.p = N.rin.k = N.rin.x = 0; return o;
}
// Gastgeber → Gast: Spielstand 30× pro Sekunde (Effekte gehen nie verloren)
const r1 = v => Math.round(v * 10) / 10;
const pack = f => [r1(f.x), r1(f.y), f.dir, f.state, f.t, f.moveKey || '', r1(f.hp), Math.round(f.meter), r1(f.walk), f.maxHp];
function sendSnapshot() {
  if (N.state !== 'ok') return;
  const since = G.frame - (G.lastSnap ?? -999), rate = G.phase === 'fight' ? NET.snapFight : NET.snapIdle;
  if (since < rate && !((G.events.length || N.urgent) && since >= 1)) return;   // Treffer, Effekte & Antwort auf Gast-Eingaben sofort, sonst im Takt
  const ok = netSend({ t: 'st', fr: G.frame, ph: G.phase, pt: G.phaseT, tm: G.timer, w: G.wins, sh: G.shake, lo: G.loser ? G.f.indexOf(G.loser) : -1,
    f: [pack(G.f[0]), pack(G.f[1])], pj: G.projs.map(p => [r1(p.x), r1(p.y), p.vx, p.kind, p.t, p.r]), ev: G.events });
  if (ok) { G.events = []; G.lastSnap = G.frame; N.urgent = false; }
  else if (G.events.length > 200) G.events.splice(0, G.events.length - 200);
}
// Der Gast sieht alles gespiegelt: die eigene Figur steht links
const mir = x => STAGE_W - x;
function unpack(f, a) {
  f.x = mir(a[0]); f.y = a[1]; f.dir = -a[2]; f.state = a[3]; f.t = a[4];
  f.moveKey = a[5]; f.move = a[5] ? MOVES[a[5]] : null; f.hp = a[6]; f.meter = a[7]; f.walk = a[8]; if (a[9]) f.maxHp = a[9];
}
function playEvent(e) {
  if (e.k === 'w') { G.words.push({ text: e.text, args: e.args, x: mir(e.x), y: e.y, col: e.col, scale: e.scale, stroke: e.stroke, t: 0, rot: (Math.random() - 0.5) * 0.4 }); crowdReact(mir(e.x)); }
  else if (e.k === 'tn') { G.taunt = { key: e.key, w: 1 - e.w }; G.lastTaunt = e.key; crowdReact(0, true); }
  else if (e.k === 'u') G.bursts.push({ x: mir(e.x), y: e.y, t: 0, life: e.life, size: e.size, col: e.col });
  else if (e.k === 'q') G.parts.push({ type: e.type, x: mir(e.x), y: e.y, vx: -e.vx, vy: e.vy, life: e.life });
  else if (e.k === 'x') sfx[e.n] && sfx[e.n]();
  else if (e.k === 'b') banner(e.text, e.args, e.top);
  else if (e.k === 's') say(e.text, e.pitch, e.args);
  if (e.k === 'b' && e.text === '@b.go') setTimeout(() => { if (G && G.phase === 'fight') hideAll(); }, 500);
}
// Figur zwischen zwei Spielständen A und B (a = 0..1) darstellen
function setFighter(f, A, B, a, since) {
  let x = A[0], y = A[1], t = A[4] + since, walk = A[8];
  if (B && Math.abs(B[0] - A[0]) < 60 && Math.abs(B[1] - A[1]) < 60) {   // große Sprünge (neue Runde) nicht verschmieren
    x = lerp(A[0], B[0], a); y = lerp(A[1], B[1], a); walk = lerp(A[8], B[8], a);
    if (B[3] === A[3] && B[5] === A[5] && B[4] >= A[4]) t = lerp(A[4], B[4], a);
  }
  f.x = mir(x); f.y = y; f.dir = -A[2]; f.state = A[3]; f.t = Math.round(t);
  f.moveKey = A[5]; f.move = A[5] ? MOVES[A[5]] : null; f.hp = A[6]; f.meter = A[7]; f.walk = walk; if (A[9]) f.maxHp = A[9];
}
function applyState(m, n, a, since) {
  const [me, them] = G.f;
  setFighter(me, m.f[1], n && n.f[1], a, since); setFighter(them, m.f[0], n && n.f[0], a, since);
  G.phase = m.ph === 'over' ? 'end' : m.ph; G.phaseT = m.pt; G.timer = m.tm; G.wins = [m.w[1], m.w[0]];
  if (G.shownSnap !== m) { G.shake = m.sh; G.shownSnap = m; }
  G.loser = m.lo === 1 ? me : m.lo === 0 ? them : null;
  G.projs = m.pj.map(p => ({ x: mir(p[0] + p[2] * since), y: p[1], vx: -p[2], kind: p[3], t: p[4] + since, r: p[5] }));
}
function applySnap(m) {
  if (!NET.interp || m.fr == null) {   // alte Methode: sofort anzeigen
    applyState(m, null, 0, 0); for (const e of m.ev) playEvent(e); return;
  }
  const t = now();
  G.evq ||= []; for (const e of m.ev) G.evq.push({ fr: m.fr, e });   // Effekte genau dann zeigen, wenn das Bild dort ankommt
  G.snaps ||= [];
  const last = G.snaps[G.snaps.length - 1];
  if (last && m.fr <= last.fr) return;   // veraltet (überholt)
  if (last) {
    G.snapGap = G.snapGap ? G.snapGap * 0.8 + Math.min(12, m.fr - last.fr) * 0.2 : m.fr - last.fr;
    const dev = Math.abs((t - last.recv) - (m.fr - last.fr) * 1000 / 60);
    G.jit = (G.jit || 0) * 0.9 + dev * 0.1;
  }
  G.snaps.push({ fr: m.fr, m, recv: t });
  if (G.snaps.length > 40) G.snaps.splice(0, G.snaps.length - 40);
  if (G.rclock == null) G.rclock = m.fr;
}
// Stand einer Figur zu einem (gebrochenen) Zeitpunkt im Spielstand-Puffer; kurz über den neuesten Stand hinaus wird vorausberechnet
function frameAt(clock, idx, maxAhead) {
  const S2 = G.snaps; let i = S2.length - 1; while (i > 0 && S2[i].fr > clock) i--;
  const A = S2[i], B = S2[i + 1];
  if (B) return { A: A.m.f[idx], B: B.m.f[idx], a: Math.max(0, Math.min(1, (clock - A.fr) / (B.fr - A.fr))), since: 0, m: A.m, n: B.m };
  const P = S2[i - 1], ahead = Math.max(0, Math.min(maxAhead, clock - A.fr));
  let X = A.m.f[idx];
  if (ahead > 0 && P && A.fr > P.fr) {   // Vorausberechnung aus der letzten Bewegung
    const pf = P.m.f[idx], k = ahead / (A.fr - P.fr);
    if (pf[3] === X[3] && Math.abs(X[0] - pf[0]) < 40) { X = X.slice(); X[0] += (X[0] - pf[0]) * k; X[1] = Math.min(0, X[1] + (X[1] - pf[1]) * k); }
  }
  return { A: X, B: null, a: 0, since: ahead, m: A.m, n: null };
}
function guestInterp() {
  const S2 = G.snaps; if (!S2 || !S2.length) return;
  const last = S2[S2.length - 1];
  // Gegner: um einen Spielstand-Abstand + kleine Reserve verzögert, damit er ruckelfrei läuft
  const delay = NET.oppDelay != null && G.phase === 'fight' ? NET.oppDelay : Math.max(2, Math.min(14, (G.snapGap || 3) + Math.min(1.5, (G.jit || 0) / 16.7)));
  const est = last.fr + (now() - last.recv) * 0.06;   // geschätztes aktuelles Bild beim Gastgeber
  G.rclock += 1;
  const diff = (est - delay) - G.rclock;
  if (Math.abs(diff) > 24) G.rclock = est - delay; else G.rclock += diff * 0.08;
  if (G.rclock > last.fr + NET.oppAhead) G.rclock = last.fr + NET.oppAhead;
  // eigene Figur: so aktuell wie möglich (neuester Stand + höchstens 2 Bilder Vorausberechnung)
  G.oclock = Math.min(Math.max(G.rclock, est), last.fr + 2);
  const o = frameAt(G.rclock, 0, NET.oppAhead), me = frameAt(G.oclock, 1, 2);
  const [meF, themF] = G.f;
  applyState(o.m, o.n, o.a, o.since);
  setFighter(meF, me.A, me.B, me.a, me.since);
  let i = S2.length - 1; while (i > 0 && S2[i].fr > G.rclock) i--;
  if (i > 1) S2.splice(0, i - 1);
  if (G.evq && G.evq.length) { const due = G.evq.filter(q => q.fr <= G.rclock + 0.5); if (due.length) { G.evq = G.evq.filter(q => q.fr > G.rclock + 0.5); due.forEach(q => playEvent(q.e)); } }
}
function guestStep() {
  G.frame++;
  const i = readHuman();
  const b = (i.r ? 1 : 0) | (i.l ? 2 : 0) | (i.u ? 4 : 0) | (i.d ? 8 : 0);   // links/rechts getauscht (gespiegelt)
  const p = i.pP ? 1 : 0, k = i.kP ? 1 : 0, x = i.xP ? 1 : 0;
  if (N.state === 'ok' && (b !== N.lastBits || p || k || x)) { if (netSend({ t: 'in', b, p, k, x })) N.lastBits = b; }
  if (NET.interp) guestInterp();
  if (NET.trace && G.f) (window.__trG ||= []).push([performance.timeOrigin + now(), mir(G.f[1].x), mir(G.f[0].x), G.rclock ?? -1]);
  const [a, c] = G.f, mid = (a.x + c.x) / 2;
  G.camX += (Math.max(0, Math.min(STAGE_W - VW, mid - VW / 2)) - G.camX) * 0.12;
  ageFx();
}
function netEnd(won) {
  if (N.role === 'host') { N.lastEnd = { t: 'end', w: won ? 0 : 1 }; netSend(N.lastEnd); }
  leaveMatch();
  save.vs ??= {}; const key = S.profile + '|' + N.other; save.vs[key] ??= [0, 0]; save.vs[key][won ? 0 : 1]++; persist();
  document.getElementById('netEndTitle').textContent = T(won ? 'n.won' : 'n.lostMatch');
  document.getElementById('netEndScore').textContent = S.pname + '  ' + save.vs[key][0] + ' : ' + save.vs[key][1] + '  ' + N.other;
  document.getElementById('netEndWait').textContent = '';
  if (won) { sfx.win(); say('@s.won', 1.5); }
  show('scrNetEnd');
}
function updateAgain() {
  const el = document.getElementById('netEndWait');
  if (N.again.me && N.again.other) { el.textContent = T('n.letsgo'); tryStart(); return; }
  el.textContent = N.again.me ? T('n.waitFor', { n: N.other }) : N.again.other ? T('n.again', { n: N.other }) : '';
}
document.getElementById('netOvHome').onclick = () => { sfx.click(); netClose(); showPlay(); };

// Menüs für den Mehrspieler
let joinCode = [];
function showPlay() {
  netClose(true); leaveMatch();
  document.getElementById('playTitle').textContent = S.pname;
  let w = 0; for (const k in (save.vs || {})) if (k.startsWith(S.profile + '|')) w += save.vs[k][0];
  document.getElementById('vsScore').textContent = w ? '🏆 ' + w : '';
  show('scrPlay');
}
function renderSlots() {
  document.getElementById('codeSlots').innerHTML = [0, 1, 2, 3].map(i => joinCode[i] !== undefined ? `<span>${SYMS[joinCode[i]]}</span>` : '<span class="empty"></span>').join('');
}
function resetSlots() { joinCode = []; renderSlots(); }
function showJoin() {
  netClose(true); resetSlots(); document.getElementById('joinMsg').textContent = ''; show('scrJoin');
}
(function buildPad() {
  const padEl = document.getElementById('symPad');
  SYMS.forEach((s, i) => {
    const b = document.createElement('button'); b.textContent = s;
    b.onclick = () => { if (joinCode.length >= 4 || N.role) return; sfx.click(); joinCode.push(i); renderSlots(); if (joinCode.length === 4) joinRoom(joinCode.slice()); };
    padEl.appendChild(b);
  });
  const del = document.createElement('button'); del.textContent = '⌫';
  del.onclick = () => { if (N.role) return; joinCode.pop(); renderSlots(); document.getElementById('joinMsg').textContent = ''; };
  padEl.appendChild(del);
})();
document.getElementById('btnVsCpu').onclick = () => { sfx.click(); S.vs = false; S.camp = false; showMode(); };
document.getElementById('btnVsNet').onclick = () => { sfx.click(); show('scrNet'); };
document.getElementById('btnHost').onclick = () => { sfx.click(); hostRoom(); };
document.getElementById('btnJoin').onclick = () => { sfx.click(); showJoin(); };
document.getElementById('btnNetMsgOk').onclick = () => { sfx.click(); showPlay(); };
document.getElementById('btnNetHome').onclick = () => { sfx.click(); netClose(); showPlay(); };
document.getElementById('btnNetAgain').onclick = () => { sfx.click(); if (!N.role) return; N.again.me = true; netSend({ t: 'again' }); updateAgain(); };

// ============================================================
//  Hauptschleife (feste 60 Schritte pro Sekunde)
// ============================================================
let last = performance.now(), acc = 0;
const PERF = new URLSearchParams(location.search).has('perf');
function loop(now) {
  if (PERF) { (window.__fd ||= []).push(now - last); }
  const w0 = performance.now();
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  while (acc >= 1 / 60) { step(); acc -= 1 / 60; }
  render();
  if (PERF) (window.__fw ||= []).push(performance.now() - w0);
  requestAnimationFrame(loop);
}
document.documentElement.lang = LANG; document.title = T('title');
document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = T(el.dataset.tp); });
setSound(save.sound);
showProfiles();
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js');
window.__K = { seedRnd, TRICKS, tricksFor, combosFor, COMBOS, MOVES, get G() { return G; }, S, N, save, T, LANG, CROWD, human, startMatch, startCamp, step, forceMove: (f, k) => startMove(f, k), drawFighter, makeFighter, CHARS, pose, netDrop: ms => { N.simDropUntil = performance.now() + ms; } };
