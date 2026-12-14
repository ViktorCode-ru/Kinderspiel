// Kampf-Aufnahme: spielt festgelegte Kämpfe Bild für Bild durch und hält den Spielzustand fest.
// Gleiche Eingaben + gleicher Zufall ⇒ jedes Bild muss vor und nach einem Umbau identisch sein.
// Läuft im Browser (altes/neues Spiel) und später in Node (Spielkern ohne Bildschirm).

export const SZENARIEN = [
  { name: 'leicht-baer-level1', seed: 11, ch: 'baer', mode: 'leicht', stars: 30, start: { level: 1 } },
  { name: 'monster-gargol-level12', seed: 22, ch: 'gargol', mode: 'monster', stars: 30, start: { level: 12 } },
  { name: 'mittel-drache-lehrer', seed: 33, ch: 'drache', mode: 'mittel', stars: 30, start: { camp: 4 } },
  { name: 'monster-bock-friedrich', seed: 44, ch: 'bock', mode: 'monster', stars: 30, start: { camp: 20 } },
  { name: 'monster-nashorn-level20', seed: 55, ch: 'nashorn', mode: 'monster', stars: 30, start: { level: 20 } },
  { name: 'mittel-baer-ohneTricks', seed: 66, ch: 'baer', mode: 'mittel', stars: 0, start: { level: 3 } },
  { name: 'leicht-lama-level5', seed: 77, ch: 'lama', mode: 'leicht', stars: 10, start: { level: 5 } },
];
const MAX = 7000;   // Bilder (knapp 2 Minuten)

// Eigener Zufall für die Eingaben (unabhängig vom Spiel-Zufall)
function prng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Kombos als Bild-Folgen: Großbuchstabe = Richtung 2 Bilder antippen, p/k/x = Taste, '.' = ein Bild warten
const KOMBOS = ['ppp', 'p..p..k', 'k..k..p', 'F.F.p', 'D.k..k', 'U....p..p', 'U....k...k', 'F.F.k', 'D..p..p', 'k..p..k', 'U.........D.k', 'p.k', 'k.k.k', 'x'];
const HALTEN = [[], [], ['F'], ['F'], ['B'], ['D'], ['U'], ['U', 'F'], ['D', 'B']];

const r4 = v => Math.round(v * 1e4) / 1e4;
function zeile(G) {
  const f = x => [r4(x.x), r4(x.y), r4(x.vx), r4(x.vy), x.dir, x.state, x.t, x.moveKey || '', r4(x.hp), r4(x.meter), x.stun | 0, x.inv ? 1 : 0].join(',');
  return [G.frame, G.phase, G.phaseT, G.round, G.wins.join(':'), G.timer, G.hitstop, G.taunt ? G.taunt.key : '', G.bubble ? G.bubble.key : '',
    G.projs.map(p => r4(p.x) + '/' + r4(p.y) + '/' + p.kind).join(' '), f(G.f[0]), f(G.f[1])].join('|');
}

// K = Zugriff aufs Spiel: { seedRnd, S, save, human, startMatch, startCamp, step, G (getter) }
export function spiele(K, sz) {
  K.seedRnd(sz.seed);
  const st = {}; for (let i = 1, left = sz.stars; left > 0; i++, left -= 3) st[i] = Math.min(3, left);
  K.save.p.Aufnahme = { [sz.ch]: { [sz.mode]: { unlocked: 20, stars: st } } }; K.save.camp.Aufnahme = {};
  Object.assign(K.S, { profile: 'Aufnahme', pname: 'Aufnahme', ch: sz.ch, mode: sz.mode, vs: false });
  if (sz.start.camp != null) K.startCamp(sz.start.camp); else K.startMatch(sz.start.level);
  const rand = prng(sz.seed * 7 + 1), H = K.human, rows = [];
  let hold = [], holdLeft = 0, queue = [];
  for (let n = 0; n < MAX; n++) {
    const G = K.G; if (!G || G.phase === 'over') break;
    const dir = G.f[0].dir, key = d => d === 'F' ? (dir === 1 ? 'R' : 'L') : d === 'B' ? (dir === 1 ? 'L' : 'R') : d === 'U' ? 'U' : 'D';
    H.keyL = H.keyR = H.keyU = H.keyD = false;
    if (!queue.length && rand() < 0.014) {   // ab und zu eine Kombo einstreuen
      for (const c of KOMBOS[Math.floor(rand() * KOMBOS.length)]) {
        if ('FBUD'.includes(c)) queue.push({ d: c }, { d: c }); else if (c === '.') queue.push({}); else queue.push({ b: c });
      }
    }
    if (queue.length) {
      const a = queue.shift();
      if (a.d) H['key' + key(a.d)] = true;
      if (a.b && G.phase !== 'intro') H.pend[a.b] = 1;   // Auftritt nicht überspringen
    } else {
      if (--holdLeft <= 0) { hold = HALTEN[Math.floor(rand() * HALTEN.length)]; holdLeft = 6 + Math.floor(rand() * 30); }
      for (const d of hold) H['key' + key(d)] = true;
      const r = rand();
      if (G.phase !== 'intro') { if (r < 0.06) H.pend.p = 1; else if (r < 0.12) H.pend.k = 1; else if (r < 0.125) H.pend.x = 1; }
    }
    K.step();
    if (K.G) rows.push(zeile(K.G));
  }
  H.keyL = H.keyR = H.keyU = H.keyD = false;
  return rows;
}
globalThis.AUFNAHME = { SZENARIEN, spiele };
