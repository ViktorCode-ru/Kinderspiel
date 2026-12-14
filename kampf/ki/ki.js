import { KI } from '../inhalt/angriffe/index.js';
// VORÜBERGEHEND alte Reihenfolge – nur für den Gleichheitsbeweis
const NAH_ALT = ['wirbel', 'rakete', 'feger', 'special', 'wirbel', 'feger', 'sturm', 'rad', 'muehle', 'rolle'];
import { CHARS } from '../daten/spiel.js';
import { G, canAct, rnd, startMove } from '../kern/kampf.js';
import { lerp } from '../kern/mathe.js';

// Schwierigkeit 0..1 je Stufe: Leicht < früheres Leicht, Mittel = früheres Leicht, Monster beginnt etwa beim früheren Normal
export function diffT(level, mode) {
  const x = (level - 1) / 19;
  if (mode === 'leicht') return Math.pow(x * 0.25, 0.7);
  if (mode === 'mittel') return Math.pow(x * 0.6, 0.7);
  return 0.15 + 0.85 * Math.pow(x, 0.7);
}
export function makeAI(me, opp, level, mode) {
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
      if (rnd() < P.hop * 0.35 && canAct(me) && me.y >= 0) queue.push({ move: KI.ausweichen[0], at: frame + Math.round(P.react * 0.3) });   // unten durchrollen
      else if (rnd() < P.hop) { hold = { keys: ['u', 'F'], n: 4 }; if (rnd() < P.combo) queue.push({ move: pick(KI.luftKonter), at: frame + 10, air: true }); }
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
        if (rnd() < P.punish * (me.t < 20 && me.state === 'block' ? 1.2 : 1)) { queue.push(rnd() < P.combo ? { move: pick(KI.bestrafen), at: frame } : { b: 'p', at: frame }); return o; }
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
      if (P.space && d < 110 && rnd() < P.combo * 0.25) { queue.push({ move: KI.anlauf[0], at: frame }); return o; }
      if (rnd() < 0.05 + 0.1 * t) { hold = { keys: ['u', 'F'], n: 4 }; if (rnd() < P.combo) queue.push({ move: pick(KI.luft), at: frame + 12, air: true }); return o; }
      hold = { keys: ['F'], n: 8 + rnd() * 16 }; return o;
    }
    // in Reichweite
    if (P.space && rnd() < 0.15 * t) { hold = { keys: ['B'], n: 10 }; return o; }   // zurückweichen, locken
    if (judo && d < 34 * SC && opp.y >= 0 && opp.state !== 'attack' && rnd() < P.grab * 0.6) { queue.push({ move: 'wurf', at: frame }); return o; }
    if (rnd() < P.agg) {
      if (rnd() < P.combo) queue.push({ move: pick(NAH_ALT), at: frame });
      else if (rnd() < 0.2 + 0.25 * t) { hold = { keys: ['d'], n: 10 }; queue.push({ b: 'k', at: frame + 2 }); }   // tiefer Tritt
      else queue.push({ b: rnd() < 0.55 ? 'p' : 'k', at: frame });
    } else if (rnd() < 0.3) hold = { keys: ['B'], n: 12 };
    return o;
  };
}
