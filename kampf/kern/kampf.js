import { CAMPAIGN, GROUND, HP, ROUND_TIME, SCL, STAGE_W, STILL, VW, ZONES } from '../daten/spiel.js';
import { COMBOS, KUSS, MOVES } from '../inhalt/angriffe/index.js';
import { rissStufe, zufallsKleidung } from '../inhalt/kleider/index.js';
import { keys } from '../inhalt/sprueche.js';
import { CHARS, ORDER } from '../inhalt/tiere/index.js';
import { lerp } from './mathe.js';
import { combosFor, giftType, griffeFor } from './speicher.js';
import { diffT, makeAI } from '../ki/ki.js';

// ============================================================
//  Kämpfer-Logik
// ============================================================
export function makeFighter(ch, x, dir, isCpu) {
  return { ch, sc: SCL(ch), kind: CHARS[ch].kind || 'kid', gift: 'kiss', x, y: 0, vx: 0, vy: 0, dir, state: 'idle', t: 0, move: null, moveKey: '', done: [], hp: HP, maxHp: HP, meter: 0,
    stun: 0, buffer: [], queued: null, walk: 0, seed: Math.random() * 6, cpu: isCpu, combos: COMBOS.normal, griffe: [], dmgMul: 1, projCool: 0, schaden: 0 };
}
export let G = null;   // laufendes Match
export function setG(v) { G = v; }
// Werkzeugkasten für Steckbriefe (landung(f, K) usw.), damit sie selbst nichts importieren müssen
const K = { startMove: (f, k) => startMove(f, k), addWord: (...a) => addWord(...a), addBurst: b => addBurst(b), addPart: q => addPart(q), get G() { return G; }, get io() { return io; }, GROUND };
// Verbindung zur Außenwelt: Bildschirm, Ton, Eingabe und Netz hängen sich hier ein (main.js).
// Ohne sie läuft der Kampf genauso – z. B. in Node für die Kampf-Aufnahme.
const nop = () => {};
export const io = {
  say: nop, banner: nop, hideAll: nop, crowdReact: nop, vibrate: nop, stopSpeech: nop, resetRemote: nop,
  fightStarted: nop, matchOver: nop, teamWechsel: nop,
  readHuman: () => ({ l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 }),
  sfx: new Proxy({}, { get: () => nop }),
};
// Spiel-Zufall (Computergegner, Sprüche) getrennt vom optischen Zufall (Funken, Staub, Zuschauer):
// so lässt sich ein Kampf für die Kampf-Aufnahme mit festem Startwert exakt wiederholen
export let rnd = Math.random;
export function seedRnd(n) {
  let a = n >>> 0;
  rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function startMove(f, key) {
  let m = MOVES[key];
  if (key === 'special') { key = CHARS[f.ch].special.type === 'dash' ? 'dash' : 'proj'; m = MOVES[key]; f.special = true; }
  else f.special = false;
  if (key === 'kiss') { if (f.meter < 100) return; f.meter = 0; f.kissHit = false; }
  if (MOVES[key]?.kuss) { if (f.meter < 50) return; f.meter -= 50; }   // Kuss-Varianten: halbe Leiste
  if (key === 'proj' && G.projs.some(p => p.owner === f)) { key = 'kick'; m = MOVES.kick; f.special = false; }
  f.state = 'attack'; f.move = m; f.moveKey = key; f.t = 0; f.done = []; f.queued = null;
  if (!m.air) f.vx = 0;
  if (m.launch) { f.vy = m.launch.vy; f.vx = m.launch.vx * f.dir; f.y = -1; }
  if (key === 'wurf') { f.grabFrom = G.frame; addWord('@w.hajime', f.x, GROUND + f.y - 82 * f.sc, '#ffeb3b', 1.2, '#b71c1c'); }
  const label = f.special ? '@sp.' + f.ch : (m.name ? '@c.' + key : null);
  if (label) addWord(label, f.x, GROUND + f.y - 82 * f.sc, '#ffffff', 1.1, '#5e35b1');
  io.sfx.whoosh();
}
export function canAct(f) { return ['idle', 'walk', 'crouch', 'block'].includes(f.state); }
export function onPress(f, b, frame) {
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
    const g = griffFuer(f, b, frame, grounded);
    if (g) { f.buffer = []; startMove(f, g); return; }
  }
  if (canAct(f)) {
    if (!grounded) return;
    if (b === 'k' && f.state === 'crouch') startMove(f, 'lowkick');
    else startMove(f, b === 'p' ? 'punch' : 'kick');
  } else if (f.state === 'jump') {
    startMove(f, 'airkick');
  } else if (f.state === 'attack') f.queued = b;
}
const FRISCH = 20;   // ▶/◀ gelten als „angetippt“, wenn sie höchstens so viele Bilder vor der Taste gedrückt wurden
function griffFuer(f, b, frame, grounded) {
  for (const g of f.griffe) {
    if (g.b !== b || g.air === grounded) continue;
    if (grounded ? !canAct(f) : f.state !== 'jump') continue;
    const d = g.dir, ok = !d || (d === 'D' ? f.hD : d === 'U' ? f.hU || frame - f.tU <= FRISCH : d === 'F' ? f.hF && frame - f.tF <= FRISCH : f.hB && frame - f.tB <= FRISCH);
    if (ok) return g.move;
  }
  return null;
}
// Kuss-Knopf + Richtung (nur Menschen mit Griffen): ▶ Flugkuss, ◀ Herz-Schild, ▼ Lippenstift-Falle, in der Luft Kussregen
function kussArt(f, frame) {
  if (!f.griffe.length) return 'kiss';
  if (f.y < 0) return KUSS.L;
  if (f.hD) return KUSS.D;
  if (f.hF && frame - f.tF <= FRISCH) return KUSS.F;
  if (f.hB && frame - f.tB <= FRISCH) return KUSS.B;
  return 'kiss';
}
export function pushDir(f, b, frame) { if (f.state === 'hit' || STILL.includes(f.state)) return; f.buffer.push({ b, frame }); if (f.buffer.length > 5) f.buffer.shift(); }
export function updateFighter(f, inp, opp, frame) {
  {  // Richtungs-Tipper für Kombos merken (nur beim Drücken, nicht beim Halten)
    const fw = !!(f.dir === 1 ? inp.r : inp.l), dn = !!inp.d, up = !!inp.u;
    if (fw && !f.pF) pushDir(f, 'F', frame); if (dn && !f.pD) pushDir(f, 'D', frame); if (up && !f.pU) pushDir(f, 'U', frame);
    const bk = !!(f.dir === 1 ? inp.l : inp.r);   // für Richtung + Knopf: gehalten und wann zuletzt angetippt
    if (fw && !f.pF) f.tF = frame; if (bk && !f.hB) f.tB = frame; if (up && !f.pU) f.tU = frame;
    f.pF = fw; f.pD = dn; f.pU = up; f.hF = fw; f.hB = bk; f.hD = dn; f.hU = up;
  }
  if (inp.pP) onPress(f, 'p', frame);
  if (inp.kP) onPress(f, 'k', frame);
  if (inp.xP) { f.kissBuf = 24; f.kussArt = kussArt(f, frame); }   // Kuss-Druck kurz merken, falls die Figur gerade beschäftigt ist
  if (f.kissBuf > 0) {
    f.kissBuf--; const art = f.kussArt || 'kiss', luft = art === KUSS.L;
    if (f.meter >= (art === 'kiss' ? 100 : 50) && (luft ? f.state === 'jump' : canAct(f) && f.y >= 0)) { f.kissBuf = 0; startMove(f, art); }
  }
  if (f.schild > 0) f.schild--; if (f.verliebt > 0) f.verliebt--;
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
    if (m.jedesBild) m.jedesBild(f);   // Sonderbewegung aus dem Steckbrief (höher springen, schneller fallen …)
    if (m.spawnAt && f.t === m.spawnAt) spawnProj(f);
    if (m.wirftAt && (m.wirftAt === f.t || m.wirftAt.includes?.(f.t))) kussWurf(f);
    if (!m.air && !m.launch && grounded) f.vx *= 0.8;
    if (f.t >= m.total && grounded) {
      if (f.moveKey === 'kiss' && !f.kissHit) { f.meter = 50; addWord('@w.miss', f.x, GROUND - 80 * f.sc, '#f48fb1', 0.9); }
      f.state = 'idle'; f.t = 0; f.move = null;
      if (f.queued) { const q = f.queued; f.queued = null; startMove(f, q === 'p' ? 'punch' : 'kick'); }
    }
  } else if (grounded) {
    f.blocking = false;
    if (inp.u) { f.state = 'jump'; f.t = 0; f.vy = -6.4; f.y = -1; f.vx = fwd ? 2.2 * f.dir : back ? -2 * f.dir : 0; io.sfx.jump(); }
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
      if (f.state === 'attack' && (f.move.nachLandung || f.move.landung)) {   // z. B. Popo-Bombe: sitzen + Schockwelle
        const m = f.move; if (m.nachLandung) startMove(f, m.nachLandung); if (m.landung) m.landung(f, K);
      }
      else if (f.state === 'jump' || (f.state === 'attack' && (f.move.air || f.move.launch))) { f.state = 'idle'; f.t = 0; f.move = null; f.vx = 0; }
      if (f.state === 'hit') f.vx *= 0.5;
    }
  }
  f.x += f.vx;
  f.x = Math.max(16, Math.min(STAGE_W - 16, f.x));
  if (f.y >= 0 && ['idle', 'walk', 'crouch', 'block'].includes(f.state)) f.dir = opp.x >= f.x ? 1 : -1;
}
export function box(f) {   // Trefferfläche des Verteidigers (relativ zum Boden)
  const top = (f.state === 'crouch' || f.state === 'giveup' ? -34 : -68) * f.sc;
  return { x0: f.x - 11 * f.sc, x1: f.x + 11 * f.sc, y0: GROUND + f.y + top, y1: GROUND + f.y };
}
export function checkHits(a, d) {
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
export const WORDS = ['@hit0', '@hit1', '@hit2', '@hit3', '@hit4', '@hit5', '@hit6'];
export function applyHit(a, d, h, hx, hy) {
  if (h.grab) {   // Judo-Wurf: nicht blockbar, aber mit 👊 im richtigen Moment befreien
    if (d.y < 0 || d.state === 'giveup') return;
    if ((d.lastP ?? -999) >= a.grabFrom) {
      addWord('@w.free', d.x, hy - 14, '#80deea', 1.2); d.vx = 3.5 * a.dir; a.vx = -2 * a.dir; d.state = 'idle'; io.sfx.block(); return;
    }
    d.hp -= h.dmg * a.dmgMul; d.state = 'hit'; d.t = 0; d.move = null; d.stun = 46; d.y = -1; d.vy = -6.5; d.vx = -a.dir * 2.6;
    addWord('@w.ippon', d.x, hy - 20, '#ffeb3b', 1.5, '#b71c1c'); addBurst({ x: hx, y: hy, t: 0, life: 16, size: 20, col: '#ff5722' });
    io.sfx.big(); G.shake = 12; G.hitstop = 6; a.meter = Math.min(100, a.meter + 12); d.meter = Math.min(100, d.meter + 5);
    if (d.hp <= 0) { d.hp = 0; roundEnd(a, 'hp'); }
    return;
  }
  if (h.kiss) {
    if (d.blocking && d.y >= 0) { addWord('@w.no', d.x, hy - 10, '#ffffff', 1); a.meter = 50; a.kissHit = true; io.sfx.block(); return; }
    a.kissHit = true;
    if (a.gift === 'apple') { io.sfx.win(); addWord('@w.apple', d.x, hy - 16, '#ff5252', 1.4); }
    else if (a.gift === 'star') { io.sfx.win(); addWord('@w.star', d.x, hy - 16, '#ffd600', 1.3); }
    else { io.sfx.kiss(); addWord('@w.kiss', d.x, hy - 16, '#ff4081', 1.4); }
    for (let i = 0; i < 12; i++) addPart({ type: 'heart', x: hx, y: hy - 6, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2.5 - 0.5, life: 60 });
    d.abdruck = a.gift; uuuh(d);
    roundEnd(a, 'kiss'); return;
  }
  const dmg = h.dmg * a.dmgMul, zone = h.zone || (a.move ? a.move.zone : 'mid'), anim = a.move ? a.move.anim : 'punch';
  const kd = a.move?.both ? (Math.sign(d.x - a.x) || a.dir) : a.dir;   // Stoßrichtung
  const crouching = d.state === 'crouch' || (d.state === 'block' && d.pD);
  if (!h.rutsch && d.blocking && d.y >= 0 && d.state !== 'hit' && !(zone === 'low' && !crouching) && !(zone === 'over' && crouching)) {
    d.hp -= dmg * 0.15; d.vx = 2.5 * kd; d.state = 'block'; d.t = 0;
    addWord('@w.block', d.x, hy - 8, '#90caf9', 0.8); addBurst({ x: hx, y: hy, t: 0, life: 8, size: 7, col: '#90caf9' });
    io.sfx.block(); G.hitstop = 2;
  } else {
    d.hp -= dmg; d.state = 'hit'; d.t = 0; d.move = null; d.stun = 14 + (h.knock > 5 ? 10 : 0);
    d.vx = h.knock * kd * 0.7; if (d.y < 0 || h.knock > 5) { d.vy = Math.min(d.vy, -2.8); if (d.y >= 0) d.y = -1; }
    const big = h.dmg >= 10;
    addBurst({ x: hx, y: hy, t: 0, life: big ? 14 : 10, size: big ? 18 : 12, col: big ? '#ff5722' : '#ffeb3b' });
    for (let i = 0; i < (big ? 10 : 5); i++) addPart({ type: 'spark', x: hx, y: hy, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.7) * 4, life: 16 });
    addWord(WORDS[Math.floor(Math.random() * WORDS.length)], hx, hy - 6, big ? '#ff7043' : '#ffeb3b', big ? 1.3 : 1);
    big ? io.sfx.big() : (anim === 'kick' || anim === 'lowkick' ? io.sfx.kick() : io.sfx.punch());
    if (h.trip) { d.vy = -3.6; d.y = -1; d.stun = 34; addWord('@w.rums', d.x, GROUND - 30 * d.sc, '#ffab40', 1.1); }
    G.hitstop = big ? 7 : 3; G.shake = big ? 10 : 4;
    a.meter = Math.min(100, a.meter + 12); d.meter = Math.min(100, d.meter + 5);
    if (!d.cpu) io.vibrate(big ? 60 : 25);
  }
  if (d.hp <= 0) { d.hp = 0; roundEnd(a, 'hp'); }
}
export function spawnProj(f) {
  const fx = CHARS[f.ch].special.fx;
  const R = { fire: 9, gust: 15, water: 12, mud: 11, spit: 9, plane: 9, book: 9, calc: 9, eraser: 10 }[fx] || 10;
  G.projs.push({ owner: f, kind: fx, x: f.x + f.dir * 22 * f.sc, y: GROUND + f.y - 42 * f.sc, vx: (fx === 'fire' ? 3.8 : 3.2) * f.dir,
    dmg: fx === 'fire' ? 12 : f.kind === 'teacher' ? 13 : 11, r: R * (f.kind === 'teacher' ? 1.2 : 1), t: 0 });
  io.sfx.fire();
}
// Kuss-Varianten: was im Bild wirftAt passiert
export function kussWurf(f) {
  const k = f.moveKey, d = f.dir, sc = f.sc, g = f.gift;
  if (k === 'flugkuss') { G.projs.push({ owner: f, kind: 'kuss', gift: g, x: f.x + d * 20 * sc, y: GROUND + f.y - 46 * sc, vx: 3.2 * d, vy: 0, r: 12, t: 0, life: 130 }); io.sfx.kiss(); }
  else if (k === 'kussregen') G.projs.push({ owner: f, kind: 'regen', gift: g, x: f.x + d * 10 * sc, y: GROUND + f.y - 34 * sc, vx: 1.9 * d, vy: 2.3, r: 6, t: 0, life: 120 });
  else if (k === 'falle') {
    G.projs = G.projs.filter(p => !(p.kind === 'falle' && p.owner === f));   // nur eine Falle pro Figur
    G.projs.push({ owner: f, kind: 'falle', gift: g, x: Math.max(20, Math.min(STAGE_W - 20, f.x + d * 46 * sc)), y: GROUND - 3, vx: 0, vy: 0, r: 11, t: 0, life: 600 }); io.sfx.kiss();
  }
  else if (k === 'schild') { f.schild = 70; io.sfx.kiss(); }
}
function uuuh(d) { addWord('@w.uuuh', d.x, GROUND - 118, '#fff59d', 1.1); io.crowdReact(d.x, true); }
// Schaden des Flugkusses: nah 22, wird mit der Flugzeit schwächer (mindestens 6)
export const kussSchaden = t => Math.max(6, Math.round(22 * (1 - t / 130)));
export function updateProjs() {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const p = G.projs[i]; p.x += p.vx; p.y += p.vy || 0; p.t++;
    const d = p.owner === G.f[0] ? G.f[1] : G.f[0];
    const b = box(d);
    let gone = p.x < -20 || p.x > STAGE_W + 20 || (p.life && p.t >= p.life);
    if (p.kind === 'regen' && p.y >= GROUND - 2) { gone = true; addPart({ type: 'heart', x: p.x, y: GROUND - 4, vx: 0, vy: -0.6, life: 20 }); }
    if (!gone && d.schild > 0 && p.kind !== 'falle' && Math.abs(p.x - d.x) < 34 * d.sc && G.phase === 'fight') {   // Herz-Schild wirft zurück
      p.vx = -p.vx; p.vy = p.kind === 'regen' ? -1 : p.vy; p.owner = d; addWord('@w.zurueck', p.x, p.y - 12, '#ff80ab', 0.9); io.sfx.block(); continue;
    }
    const trifft = p.kind === 'falle'
      ? d.y >= 0 && Math.abs(d.x - p.x) < p.r + 6 * d.sc && d.state !== 'hit'
      : p.x + p.r > b.x0 && p.x - p.r < b.x1 && p.y + p.r > b.y0 && p.y - p.r < b.y1;
    if (!gone && G.phase === 'fight' && trifft && d.state !== 'giveup' && !d.inv) {
      if (p.kind === 'kuss') {
        applyHit(p.owner, d, { dmg: kussSchaden(p.t), knock: 3, zone: 'mid' }, p.x, p.y);
        if (d.state === 'hit') { d.stun = Math.max(d.stun, 44); d.verliebt = 70; d.abdruck = p.gift; addWord('@w.verliebt', d.x, GROUND - 92 * d.sc, '#ff4081', 1.2); uuuh(d); }
        for (let k = 0; k < 6; k++) addPart({ type: 'heart', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2 - 0.5, life: 40 });
      } else if (p.kind === 'regen') { applyHit(p.owner, d, { dmg: 4, knock: 1, zone: 'over' }, p.x, p.y); if (d.state === 'hit') d.abdruck = p.gift; }
      else if (p.kind === 'falle') { applyHit(p.owner, d, { dmg: 8, knock: 2, zone: 'low', trip: true, rutsch: true }, p.x, p.y); addWord('@w.rutsch', d.x, GROUND - 40, '#ff80ab', 1.2); uuuh(d); }
      else applyHit(p.owner, d, { dmg: p.dmg, knock: 6, zone: 'mid' }, p.x, p.y);
      gone = true;
    }
    if (p.kind !== 'falle') for (const q of G.projs) if (q !== p && q.kind !== 'falle' && q.owner !== p.owner && Math.abs(q.x - p.x) < p.r + q.r && Math.abs(q.y - p.y) < p.r + q.r + 10) {
      addWord('@w.puff', p.x, p.y - 10, '#ffffff', 1); q.x = -999; gone = true;
    }
    if (gone) G.projs.splice(i, 1);
  }
}
// ============================================================
//  Effekte
// ============================================================
export function emit(ev) { if (G && G.net === 'host') G.events.push(ev); }
export function addWord(text, x, y, col, scale = 1, stroke = '#000', args) {
  if (!G) return;
  G.words.push({ text, args, x, y, col, scale, stroke, t: 0, rot: (Math.random() - 0.5) * 0.4 });
  emit({ k: 'w', text, args, x, y, col, scale, stroke });
  io.crowdReact(x);
}
export function addBurst(b) { G.bursts.push(b); emit(Object.assign({ k: 'u' }, b)); }
export function addPart(q) { G.parts.push(q); emit(Object.assign({ k: 'q' }, q)); }
export function addDust(x) { if (G) for (let i = 0; i < 6; i++) addPart({ type: 'dust', x: x + (Math.random() - 0.5) * 14, y: GROUND - 1, vx: (Math.random() - 0.5) * 1.5, vy: -Math.random() * 0.8, life: 22 }); }
// ============================================================
//  Match- und Runden-Ablauf
// ============================================================
export const S = { profile: null, ch: null, mode: 'leicht', stage: 1 };
export function opponentFor(ch, stage) { const others = ORDER.filter(c => c !== ch); return others[(stage - 1) % others.length]; }
export function startFight(o) {
  const mode = S.mode;
  const p = makeFighter(S.ch, 260, 1, false), c = makeFighter(o.opp, 380, -1, true);
  c.look = zufallsKleidung(CHARS[o.opp]);   // Gegner vor jedem Kampf zufällig eingekleidet (nur Aussehen)
  p.combos = combosFor(mode, S.profile); p.griffe = griffeFor(S.profile);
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
  if (o.tag) {   // Tag-Team: je ein Partner auf der Bank, ein einziger Durchgang
    const p2 = makeFighter(o.tag.partner, 200, 1, false), c2 = makeFighter(o.tag.gegnerPartner, 440, -1, true);
    c2.look = zufallsKleidung(CHARS[c2.ch]);
    Object.assign(p2, { combos: p.combos, griffe: p.griffe, dmgMul: p.dmgMul, dname: '@ch.' + p2.ch }); Object.assign(c2, { dmgMul: c.dmgMul, dname: '@ch.' + c2.ch });
    p.dname = S.pname; p2.gift = giftType(p2, c); c2.gift = giftType(c2, p);
    G.tag = true; G.bank = [p2, c2]; G.siegeNoetig = 1; G.aiMaker = () => makeAI(G.f[1], G.f[0], o.level, mode);
    G.ai = G.aiMaker();
  }
  if (io.fight3d) { G.phase = 'd3'; io.fight3d(o); return; }   // 3D-Spiel: der Kampf läuft in der 3D-Ansicht (kampf3d/)
  io.fightStarted(p, c);
  startRound();
}
export function startMatch(stage) {
  S.camp = false; S.stage = stage;
  startFight({ opp: opponentFor(S.ch, stage), level: stage, boss: stage % 5 === 0, hpMul: stage % 5 === 0 ? 1.2 : 1 });
}
export function startCamp(i) {
  S.camp = true; S.node = i;
  const n = CAMPAIGN[i], level = n.final ? 20 : 1 + Math.round(i * 19 / 20);
  startFight({ opp: n.opp, level, boss: n.teacher || n.final, hpMul: n.final ? 1.6 : n.teacher ? 1.3 : 1, title: n.final ? 'final' : n.teacher ? 'teacher' : null });
}
export function startRound() {
  const [p, c] = G.f;
  Object.assign(p, { x: 260, y: 0, vx: 0, vy: 0, dir: 1, state: 'idle', t: 0, move: null, hp: p.maxHp, stun: 0, buffer: [], queued: null });
  Object.assign(c, { x: 380, y: 0, vx: 0, vy: 0, dir: -1, state: 'idle', t: 0, move: null, hp: c.maxHp, stun: 0, buffer: [], queued: null });
  for (const f of [...G.f, ...(G.bank || [])]) if (f) Object.assign(f, { schild: 0, verliebt: 0, abdruck: null, kissBuf: 0 });   // Abdruck hält bis Rundenende
  G.projs = []; G.timer = ROUND_TIME * 60; G.phase = 'intro'; G.phaseT = 0; G.camX = 120;
  if (G.net) io.resetRemote();
  const c1 = G.f[1], first = G.round === 1;
  let b = '@b.round', sp = '@s.r' + Math.min(5, G.round), a = { n: G.round };
  if (first && c1.title === 'teacher') { b = '@b.teacher'; sp = '@s.teacher'; a = { n: '@ch.' + c1.ch }; }
  else if (first && c1.title === 'final') { b = '@b.final'; sp = '@s.final'; }
  else if (first && c1.boss) { b = '@b.boss'; sp = '@s.boss'; }
  G.taunt = null; G.bubble = null;
  G.tIntro = first && !G.net && (c1.title === 'teacher' || c1.title === 'final');   // Lehrer/Friedrich treten auf
  io.banner(b, a); io.say(sp, 1.4, a);
}
export function roundEnd(winner, kind) {
  if (G.phase !== 'fight') return;
  if (G.tag) {
    const side = winner === G.f[0] ? 1 : 0, loser = G.f[side], partner = G.bank[side];
    if (partner && partner.hp > 0 && !G.einwechseln) {   // Partner springt ein – der Kampf geht weiter
      loser.hp = 0; loser.state = 'giveup'; loser.t = 0; loser.vx = 0; loser.move = null;
      addWord('@w.out', loser.x, GROUND - 70 * loser.sc, '#ff5252', 1.3);
      G.einwechseln = { side, at: G.frame + 70 }; io.crowdReact(0, true);
      if (kind === 'kiss') setTimeout(() => io.say('@s.stop', 1.8), 500);
      return;
    }
  }
  G.phase = 'end'; G.phaseT = 0;
  const loser = winner === G.f[0] ? G.f[1] : G.f[0];
  loser.state = 'giveup'; loser.t = 0; loser.vx = 0; loser.move = null;
  if (winner.state !== 'attack') { winner.state = 'idle'; }
  G.winner = winner; G.loser = loser; G.endKind = kind;
  if (winner) G.wins[winner === G.f[0] ? 0 : 1]++;
  const N = G.siegeNoetig || 2; G.final = G.wins[0] >= N || G.wins[1] >= N;   // letzte Runde → Tanz + Buch
  setTimeout(() => io.say('@s.stop', 1.8), kind === 'kiss' ? 500 : 150);
  io.crowdReact(0, true);
  taunt(winner, kind);
}
// Wer gewinnt, sagt einen Spruch (gegen den Computer nur, wenn der Spieler verliert; im Mehrspieler ohne "Looooser")
export let lastTaunt = null;
export function taunt(winner, kind) {
  if (!winner || (!G.net && winner !== G.f[1])) return;
  const pool = keys('gewinner');   // Sprüche: inhalt/sprueche.js
  if (!G.net) pool.push(...keys('nurComputer'));
  const extra = winner.kind === 'nerd' ? 'streber' : winner.kind === 'teacher' ? 'lehrer' : winner.kind === 'boss' ? 'boss' : null;
  if (extra) for (const k of keys(extra)) pool.push(k, k);
  const opts = pool.filter(k => k !== lastTaunt);
  const key = opts[Math.floor(rnd() * opts.length)];
  lastTaunt = key;
  G.taunt = { key, w: G.f.indexOf(winner) }; G.lastTaunt = key;
  emit({ k: 'tn', key, w: G.taunt.w });
  setTimeout(() => { if (G && G.taunt && G.taunt.key === key) io.say('@' + key, 1.3); }, kind === 'kiss' ? 1700 : 1300);
}
export function roundTimeout() {
  const [p, c] = G.f;
  if (G.tag) { const s0 = p.hp + G.bank[0].hp, s1 = c.hp + G.bank[1].hp; if (Math.abs(s0 - s1) >= 0.5) { G.bank = [null, null]; roundEnd(s0 > s1 ? p : c, 'time'); return; } }   // Team-Summe zählt
  if (Math.abs(p.hp - c.hp) < 0.5) { G.phase = 'end'; G.phaseT = 0; G.winner = null; G.loser = null; io.banner('@b.draw'); return; }
  roundEnd(p.hp > c.hp ? p : c, 'time');
}
export function afterRound() {
  const N = G.siegeNoetig || 2;
  if (G.wins[0] >= N || G.wins[1] >= N) { endMatch(G.wins[0] >= N); return; }
  G.round++; startRound();
}
export function endMatch(won) {   // Anzeige, Fortschritt und Netz übernimmt die Oberfläche (io.matchOver)
  G.phase = 'over';
  io.matchOver(won);
}
export function ageFx() {
  G.words.forEach(w => w.t++); G.words = G.words.filter(w => w.t < 45);
  G.bursts.forEach(b => b.t++); G.bursts = G.bursts.filter(b => b.t < b.life);
  for (const q of G.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.type === 'heart' ? -0.02 : 0.15; q.life--; }
  G.parts = G.parts.filter(q => q.life > 0);
  if (G.shake > 0) G.shake--;
}
// Auftritt vor Lehrer-Kämpfen: Lehrer zeigt mit dem Finger, dann erhobener Zeigefinger; Tippen überspringt
export function introStep(p, c, tap) {
  const L = keys(c.ch === 'rentier' ? 'friedrichAuftritt' : 'lehrerAuftritt');
  if (G.phaseT > 12 && G.phaseT < 225 && tap) { G.phaseT = 225; io.stopSpeech(); }
  const t = G.phaseT;
  if (t === 55) { io.hideAll(); c.state = 'intro_point'; c.t = 0; G.bubble = { key: L[0], w: 1 }; io.say('@' + L[0], 0.7); }
  if (t === 62) { p.state = 'scared'; p.t = 0; }
  if (t === 140) { c.state = 'intro_wag'; c.t = 0; G.bubble = { key: L[1], w: 1 }; io.say('@' + L[1], 0.7); }
  if (t === 225) { c.state = 'idle'; c.t = 0; p.state = 'idle'; p.t = 0; G.bubble = null; }
}
// Tag-Team: Wechsel per 🔁 (Mensch) oder KI, Erholung auf der Bank, Einspringen nach K.o.
export function wechsel(side, erzwungen) {
  const out = G.f[side], inn = G.bank[side];
  if (!inn || inn.hp <= 0) return false;
  if (!erzwungen && (!canAct(out) || out.y < 0)) return false;
  Object.assign(inn, { x: out.x, y: 0, vx: 0, vy: 0, dir: out.dir, state: 'idle', t: 0, move: null, stun: 0, buffer: [], queued: null });
  if (!erzwungen) Object.assign(out, { state: 'idle', t: 0, move: null, vx: 0 });
  G.f[side] = inn; G.bank[side] = out;
  addWord('@w.tag', inn.x, GROUND - 76 * inn.sc, '#80deea', 1.2); addDust(inn.x);
  G.ai = G.aiMaker(); io.teamWechsel();
  return true;
}
function tagStep(fighting, ip, ic) {
  for (const b of G.bank) if (b && b.hp > 0 && b.hp < b.maxHp && fighting) b.hp = Math.min(b.maxHp, b.hp + 0.035);   // Bank erholt sich langsam
  if (G.einwechseln && G.frame >= G.einwechseln.at) { const s = G.einwechseln.side; G.einwechseln = null; wechsel(s, true); return; }
  if (!fighting || G.einwechseln) return;
  if (ip.tP) wechsel(0);
  if (ic.tP) { wechsel(1); return; }   // Mitspieler über das Netz
  if (G.net || G.ohneKiWechsel) return;   // ohneKiWechsel: nur für Tests
  const c = G.f[1], b = G.bank[1];   // Computer wechselt, wenn er schwach ist und der Partner fitter
  if (b && b.hp > c.hp * 1.6 && c.hp < c.maxHp * 0.35 && canAct(c) && c.y >= 0 && rnd() < 0.02) wechsel(1);
}
// Schaden fürs Zerreißen der Kleidung mitzählen (jede Lebensabnahme, egal woher; neue Runde/Erholung zählt nicht)
function zaehleSchaden(f) {
  if (f.hpAlt === undefined || f.hp > f.hpAlt) { f.hpAlt = f.hp; return; }
  const vorher = rissStufe(f.schaden);
  f.schaden = (f.schaden || 0) + (f.hpAlt - f.hp); f.hpAlt = f.hp;
  if (rissStufe(f.schaden) > vorher && !globalThis.__ohneRisse) {   // Kleidung reißt weiter: Stofffetzen und ein Knopf fliegen weg
    const farbe = (f.look && f.look.hoodie) || CHARS[f.ch].hoodie || '#9e9e9e', y = GROUND + f.y - 40 * f.sc;
    for (let i = 0; i < 4; i++) addPart({ type: 'fetzen', col: farbe, x: f.x, y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2, life: 45 });
    addPart({ type: 'knopf', x: f.x, y, vx: -f.dir * 1.5, vy: -3, life: 40 });
  }
}
export function simStep() {
  if (!G || G.phase === 'over') return;
  G.frame++;
  for (const f of G.f) zaehleSchaden(f);
  const [p, c] = G.f;
  if (G.hitstop > 0) { G.hitstop--; return; }
  G.phaseT++;
  const raw = G.eingabe0 ? G.eingabe0() : io.readHuman(), tap = raw.pP || raw.kP || raw.xP;   // eingabe0: Tag-Team zu viert (Figur hört auf ihren Platz)
  if (G.phase === 'intro') {
    const TI = G.tIntro, goAt = TI ? (c.ch === 'rentier' ? 270 : 230) : 80, hintAt = TI ? 225 : 40;
    if (TI) introStep(p, c, tap);
    if (G.phaseT === hintAt && G.round === 1 && c.ch === 'rentier' && !G.net) io.banner('@b.grabHint');
    if (G.phaseT === goAt) { io.banner('@b.go'); io.say('@s.go', 1.6); }
    if (G.phaseT >= goAt + 30) { G.phase = 'fight'; io.hideAll(); G.bubble = null; }
  }
  const fighting = G.phase === 'fight';
  const none = { l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 };
  const ip = fighting ? raw : none;
  const ic = fighting ? G.ai(G.frame) : none;
  updateFighter(p, ip, c, G.frame); updateFighter(c, ic, p, G.frame);
  if (G.tag) tagStep(fighting, ip, ic);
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
    if (G.phaseT === 60 && G.winner) io.banner('@b.winner', { n: G.winner.dname }, true);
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
