// Stufe 2: zerreißende Kleidung (Variante A) – Schadenszähler, Stufen, Reset pro Match, Tag-Team.
import { G, S, io, simStep, startMatch, startRound } from '../../kampf/kern/kampf.js';
import { save } from '../../kampf/kern/speicher.js';
import { readHuman } from '../../kampf/kern/eingabe.js';
import { rissStufe, RISS_AB } from '../../kampf/inhalt/kleider/index.js';
io.readHuman = readHuman;
const NONE = () => ({ l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 });
const fehler = []; let n = 0; const ok = (b, m) => { n++; if (!b) fehler.push(m); };
function start() { save.p.T = {}; Object.assign(S, { profile: 'T', pname: 'T', ch: 'baer', mode: 'mittel', vs: false }); startMatch(1); while (G.phase !== 'fight') simStep(); G.ai = NONE; return G.f; }
const lauf = k => { for (let i = 0; i < k; i++) simStep(); };
ok(rissStufe(0) === 0 && rissStufe(RISS_AB[0] - 1) === 0 && rissStufe(RISS_AB[0]) === 1 && rissStufe(RISS_AB[1]) === 2 && rissStufe(RISS_AB[2]) === 3 && rissStufe(9999) === 3, 'Stufen-Grenzen');
{ const [p, c] = start(); ok(p.schaden === 0 && c.schaden === 0, 'Kampfbeginn: heil');
  c.hp -= 30; lauf(2); ok(Math.abs(c.schaden - 30) < 0.01, 'Treffer zählt (' + c.schaden + ')');
  c.hp = Math.min(c.maxHp, c.hp + 10); lauf(2); ok(Math.abs(c.schaden - 30) < 0.01, 'Erholung zählt nicht');
  c.hp -= 40; lauf(1); startRound(); lauf(2); ok(Math.abs(c.schaden - 70) < 0.01 && c.hp === c.maxHp, 'neue Runde: volle Leben, Risse bleiben');
  start(); ok(G.f[1].schaden === 0, 'neues Match: wieder heil'); }
console.log(fehler.length ? fehler.map(f => '  ❌ ' + f).join('\n') : `  ✅ ${n} Prüfungen zerreißende Kleidung`);
process.exit(fehler.length ? 1 : 0);
