// Jedes Level viele Male mit Computerspielern durchspielen: zu leicht oder unschaffbar?
import * as K from '../../roemer/kern/spiel.js';
import { LEVELS } from '../../roemer/inhalt/level/index.js';
import { ENDLOS } from '../../roemer/inhalt/level/endlos.js';
import { spiele } from './bot.mjs';
const N = +(process.argv[2] || 24); let rot = 0;
const test = (level, modus, geschick, verb = {}) => {
  let s = 0, t = 0, st = 0, m = 0, stu = 0, off = 0; for (let i = 0; i < N; i++) { const g = spiele(K, { level, modus, verb, saat: i * 977 + 5 }, geschick); s += g.phase === 'gewonnen'; off += g.phase === 'spiel'; t += g.t; st += g.sterne || 0; m += g.muenzen; stu += g.stufe; }
  return { quote: s / N, t: t / N, sterne: st / Math.max(1, s), m: m / N, stufe: stu / N, off };
};
const P = x => String(Math.round(x * 100)).padStart(4) + '%';
console.log('Level | leicht/Kind  normal/Kind  normal/gut  | Sek  Sterne  Münzen  Stufe');
for (const l of LEVELS) {
  const k = Math.min(3, Math.floor((l.nr - 1) / 3)), verb = { start: k, schaden: k, tempo: k };   // Verbesserungen, die man bis dahin hat
  const a = test(l, 'leicht', 0.4, verb), b = test(l, 'normal', 0.4, verb), c = test(l, 'normal', 1, verb);
  console.log(String(l.nr).padStart(5), '|', P(a.quote), '       ', P(b.quote), '      ', P(c.quote), '     |', a.t.toFixed(0).padStart(3), c.sterne.toFixed(1).padStart(6), c.m.toFixed(0).padStart(7), c.stufe.toFixed(1).padStart(6));
  if (a.quote < 0.75 || c.quote < 0.75 || a.off + b.off + c.off) { rot++; console.log(`❌ Level ${l.nr}: zu schwer oder endet nicht`); }
}
const e = []; for (let i = 0; i < N; i++) e.push(spiele(K, { level: ENDLOS(i), modus: 'normal', saat: i + 1 }, 0.8, 900).runde);
e.sort((a, b) => a - b); console.log(`Endlos: Runde ${e[0]}–${e.at(-1)}, Mitte ${e[N >> 1]}`);
if (e.at(-1) > 60) { rot++; console.log('❌ Endlos: hört nicht auf'); }
console.log(rot ? `❌ ${rot} Probleme` : '✅ Alle Levels schaffbar'); process.exit(rot ? 1 : 0);
