// Stufe 2: Richtung + Knopf (Tablet-einfach) im Spielkern – ohne Browser.
// Prüft jede Zuordnung aus den Steckbriefen, das Spielgefühl beim Laufen/Blocken (normaler Schlag bleibt normal),
// gesperrte Tricks und dass der Computer keine Griffe nutzt.
import { G, S, io, simStep, startMatch } from '../../kampf/kern/kampf.js';
import { save, griffeFor } from '../../kampf/kern/speicher.js';
import { human, readHuman } from '../../kampf/kern/eingabe.js';
import { GRIFFE } from '../../kampf/inhalt/angriffe/index.js';
io.readHuman = readHuman;
const NONE = () => ({ l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 });
const fehler = []; let n = 0;
function start(sterne, mode = 'mittel') {
  const st = {}; for (let i = 1; i <= 12; i++) st[i] = sterne;
  save.p.Test = { baer: { [mode]: { unlocked: 20, stars: st } } }; save.camp.Test = {};
  Object.assign(S, { profile: 'Test', pname: 'Test', ch: 'baer', mode, vs: false });
  startMatch(1); while (G.phase !== 'fight') simStep();
  G.ai = NONE; const [p, c] = G.f; p.x = 200; c.x = 300; return p;
}
// plan: Liste von [halten, drücken, Bilder]; halten = 'F'|'B'|'D'|'U'|'', drücken = 'p'|'k'|''
function lauf(p, plan) {
  let erster = null;
  for (const [h, t, bilder] of plan) for (let i = 0; i < bilder; i++) {
    human.keyL = human.keyR = human.keyU = human.keyD = false;
    if (h === 'F') human[p.dir === 1 ? 'keyR' : 'keyL'] = true; else if (h === 'B') human[p.dir === 1 ? 'keyL' : 'keyR'] = true;
    else if (h === 'U') human.keyU = true; else if (h === 'D') human.keyD = true;
    if (t && i === 0) human.pend[t] = 1;
    simStep();
    if (t && !erster && p.state === 'attack') erster = p.moveKey;
    if (erster) break;
  }
  human.keyL = human.keyR = human.keyU = human.keyD = false;
  return erster;
}
function pruefe(name, plan, soll, sterne = 3) {
  const p = start(sterne); const ist = lauf(p, plan); n++;
  if (ist !== soll) fehler.push(`${name}: erwartet ${soll}, bekommen ${ist}`);
}
// 1) jede Zuordnung aus den Steckbriefen
for (const g of GRIFFE) {
  const plan = g.air
    ? [['U', '', 4], [g.dir || '', '', 6], [g.dir || '', g.b, 12]]
    : [[g.dir, '', 2], [g.dir, g.b, 12]];
  pruefe(`Griff ${g.dir || '–'}+${g.b} (${g.air ? 'Luft' : 'Boden'})`, plan, g.move === 'special' ? 'dash' : g.move);   // Bär: eigener Spezialangriff = Ansturm
}
// 2) Spielgefühl: Laufen, Blocken, Ducken
pruefe('lange vorwärts laufen + 👊 = normaler Schlag', [['F', '', 40], ['F', 'p', 12]], 'punch');
pruefe('lange vorwärts laufen + 🦶 = normaler Tritt', [['F', '', 40], ['F', 'k', 12]], 'kick');
pruefe('lange blocken + 👊 = normaler Schlag', [['B', '', 40], ['B', 'p', 12]], 'punch');
pruefe('▶ antippen, loslassen + 👊 = normaler Schlag', [['F', '', 3], ['', '', 2], ['', 'p', 12]], 'punch');
pruefe('ohne Richtung 👊', [['', 'p', 12]], 'punch');
pruefe('ohne Richtung 🦶', [['', 'k', 12]], 'kick');
pruefe('lange ducken + 👊 = Purzelbaum', [['D', '', 40], ['D', 'p', 12]], 'rolle');
pruefe('Sprung, ▲ losgelassen, 🦶 = Sprungtritt', [['U', '', 2], ['', '', 30], ['', 'k', 12]], 'airkick');
// Steuerkreuz schräg ▼▶ (Daumen rutscht): Ducken gewinnt
{ const p = start(3); human.keyD = true; human[p.dir === 1 ? 'keyR' : 'keyL'] = true; simStep(); simStep(); human.pend.p = 1; let ist = null;
  for (let i = 0; i < 12 && !ist; i++) { simStep(); if (p.state === 'attack') ist = p.moveKey; } human.keyD = human.keyR = human.keyL = false; n++;
  if (ist !== 'rolle') fehler.push('schräg ▼▶ + 👊: erwartet rolle, bekommen ' + ist); }
// 3) gesperrte Tricks (0 Sterne): Rad/Purzelbaum/Salto/Popo-Bombe noch nicht frei
pruefe('gesperrt: ▶+🦶 = Tritt', [['F', '', 2], ['F', 'k', 12]], 'kick', 0);
pruefe('gesperrt: ▼+👊 = Schlag', [['D', '', 2], ['D', 'p', 12]], 'punch', 0);
pruefe('frei ohne Sterne: ▶+👊 = Sturm', [['F', '', 2], ['F', 'p', 12]], 'sturm', 0);
// 4) Computer hat keine Griffe
{ start(3); n++; if (G.f[1].griffe.length) fehler.push('Computer hat Griffe'); }
// 5) Griffe sind eindeutig (Richtung + Knopf + Luft/Boden)
{ const s = new Set(); for (const g of GRIFFE) { const k = g.dir + g.b + g.air; n++; if (s.has(k)) fehler.push('doppelter Griff ' + k); s.add(k); } }
n++; if (griffeFor(null).length !== GRIFFE.length) fehler.push('Mehrspieler: nicht alle Griffe frei');
console.log(fehler.length ? fehler.map(f => '  ❌ ' + f).join('\n') : `  ✅ ${n} Prüfungen Richtung + Knopf`);
process.exit(fehler.length ? 1 : 0);
