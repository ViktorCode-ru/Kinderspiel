// Stufe 2: Kuss-Varianten im Spielkern – Leiste, Schaden nach Entfernung, Verliebt, Falle, Schild, Kussregen, Abdruck, Computer.
import { G, S, io, simStep, startMatch, startRound, kussSchaden } from '../../kampf/kern/kampf.js';
import { save } from '../../kampf/kern/speicher.js';
import { human, readHuman } from '../../kampf/kern/eingabe.js';
io.readHuman = readHuman;
const NONE = () => ({ l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 });
const fehler = []; let n = 0;
const ok = (b, msg) => { n++; if (!b) fehler.push(msg); };
function start() {
  save.p.Test = {}; Object.assign(S, { profile: 'Test', pname: 'Test', ch: 'baer', mode: 'mittel', vs: false });
  startMatch(1); while (G.phase !== 'fight') simStep(); G.ai = NONE; return G.f;
}
const keys = h => { human.keyL = human.keyR = human.keyU = human.keyD = false; if (h === 'F') human.keyR = true; if (h === 'B') human.keyL = true; if (h === 'D') human.keyD = true; if (h === 'U') human.keyU = true; };
function kuss(p, h, meter = 100) { p.meter = meter; keys(h); simStep(); simStep(); human.pend.x = 1; for (let i = 0; i < 3; i++) simStep(); const r = p.moveKey; keys(''); return r; }
const lauf = (k, until) => { for (let i = 0; i < k; i++) { simStep(); if (until && until()) return true; } return false; };
// Leiste
{ const [p, c] = start(); p.x = 150; c.x = 500; ok(kuss(p, 'F') === 'flugkuss' && p.meter === 50, 'Flugkuss kostet halbe Leiste'); }
{ const [p, c] = start(); p.x = 150; c.x = 500; ok(kuss(p, 'F', 40) !== 'flugkuss', 'Flugkuss braucht halbe Leiste'); }
{ const [p, c] = start(); p.x = 150; c.x = 500; ok(kuss(p, '', 60) !== 'kiss', 'Schmatzer braucht volle Leiste'); }
{ const [p, c] = start(); p.x = 150; c.x = 500; ok(kuss(p, '') === 'kiss' && p.meter === 0, 'Schmatzer ohne Richtung, volle Leiste'); }
// Schaden nach Entfernung
ok(kussSchaden(5) > kussSchaden(60) && kussSchaden(60) > kussSchaden(125) && kussSchaden(200) === 6 && kussSchaden(0) === 22, 'Flugkuss wird mit der Entfernung schwächer');
function flugTreffer(abstand) {
  const [p, c] = start(); p.x = 120; c.x = 120 + abstand; const hp = c.hp; kuss(p, 'F');
  lauf(200, () => c.state === 'hit'); return { dmg: hp - c.hp, verliebt: c.verliebt > 0, abdruck: c.abdruck };
}
{ const nah = flugTreffer(90), weit = flugTreffer(380);
  ok(nah.dmg > weit.dmg && weit.dmg > 0, `nah mehr Schaden als weit (${nah.dmg} / ${weit.dmg})`);
  ok(nah.verliebt && nah.abdruck === 'kiss', 'Treffer: verliebt + Kussabdruck'); }
{ const [p, c] = start(); p.x = 120; c.x = 600; kuss(p, 'F'); lauf(160); ok(!G.projs.some(q => q.kind === 'kuss'), 'Flugkuss verschwindet nach langer Flugzeit'); }
// Lippenstift-Falle: rutschen, auch beim Blocken
{ const [p, c] = start(); p.x = 200; c.x = 360; ok(kuss(p, 'D') === 'falle', 'Falle mit ▼ + 💋'); lauf(20);
  ok(G.projs.filter(q => q.kind === 'falle').length === 1, 'Falle liegt am Boden');
  const hp = c.hp; G.ai = () => ({ ...NONE(), l: 1 }); c.blocking = true; const tr = lauf(200, () => c.state === 'hit'); G.ai = NONE;
  ok(tr && c.hp < hp && c.vy < 0 || tr && c.y < 0, 'Gegner läuft rein und rutscht aus (auch beim Rückwärtsgehen/Blocken)'); }
{ const [p, c] = start(); p.x = 200; c.x = 500; kuss(p, 'D'); lauf(30); kuss(p, 'D'); lauf(30); ok(G.projs.filter(q => q.kind === 'falle').length === 1, 'nur eine Falle pro Figur'); }
{ const [p, c] = start(); p.x = 200; c.x = 500; kuss(p, 'D'); lauf(30); const hp = p.hp; p.x = G.projs.find(q => q.kind === 'falle').x; lauf(20); ok(p.hp === hp, 'eigene Falle stört nicht'); }
// Herz-Schild wirft Geschosse zurück
{ const [p, c] = start(); p.x = 200; c.x = 400; ok(kuss(p, 'B') === 'schild', 'Herz-Schild mit ◀ + 💋'); lauf(6); ok(p.schild > 0, 'Schild steht');
  const hp = p.hp; G.projs.push({ owner: c, kind: 'fire', x: p.x + 40, y: 150, vx: -3.2, dmg: 12, r: 9, t: 0 }); lauf(90);
  ok(p.hp === hp && c.hp < c.maxHp, 'Geschoss prallt am Schild ab und trifft den Werfer'); }
// Kussregen in der Luft
{ const [p, c] = start(); p.x = 200; c.x = 280; keys('U'); simStep(); keys(''); lauf(6); p.meter = 100; human.pend.x = 1; lauf(3);
  ok(p.moveKey === 'kussregen' && p.meter === 50, 'in der Luft 💋 = Kussregen, halbe Leiste'); const hp = c.hp; lauf(80); ok(c.hp < hp, 'Küsschen treffen'); }
// Abdruck nur bis Rundenende
{ const [p, c] = start(); c.abdruck = 'kiss'; c.verliebt = 30; startRound(); ok(!c.abdruck && !c.verliebt, 'Abdruck weg in der neuen Runde'); }
console.log(fehler.length ? fehler.map(f => '  ❌ ' + f).join('\n') : `  ✅ ${n} Prüfungen Kuss-Varianten`);
process.exit(fehler.length ? 1 : 0);
