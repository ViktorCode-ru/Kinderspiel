// Stufe 2: Jede Kombo aus den Steckbriefen (inhalt/angriffe/) im Spielkern auslösen – ohne Browser, in beiden Modi.
// Prüft: die Tastenfolge startet genau diesen Angriff, er trifft und macht Schaden. Neue Tricks werden automatisch mitgeprüft.
import { G, S, io, simStep, startMatch } from '../../kampf/kern/kampf.js';
import { save } from '../../kampf/kern/speicher.js';
import { human, readHuman } from '../../kampf/kern/eingabe.js';
import { LISTE, MOVES } from '../../kampf/inhalt/angriffe/index.js';
import { CHARS } from '../../kampf/daten/spiel.js';
io.readHuman = readHuman;
const NONE = () => ({ l: 0, r: 0, u: 0, d: 0, pP: 0, kP: 0, xP: 0 });
const st = {}; for (let i = 1; i <= 12; i++) st[i] = 3;
const fehler = []; let n = 0;

function versuch(mode, ch, d, dist) {
  save.p.Test = { [ch]: { [mode]: { unlocked: 20, stars: st } } }; save.camp.Test = {};
  Object.assign(S, { profile: 'Test', pname: 'Test', ch, mode, vs: false });
  startMatch(1);
  while (G.phase !== 'fight') simStep();
  G.ai = NONE;
  const [p, c] = G.f; p.x = 200; c.x = 200 + dist; c.hp = c.maxHp; const hp0 = c.hp;
  const seq = d.kombo[mode === 'monster' ? 'normal' : 'leicht'];
  // Bildfolge: Luft-Kombos beginnen mit einem Sprung; Richtung = 2 Bilder halten, dazwischen 4 Bilder Pause
  const plan = [];
  if (d.kombo.luft && seq[0] !== 'U') plan.push('U', 'U', '.', '.', '.', '.', '.', '.', '.', '.');
  for (const t of seq) { if ('FDUB'.includes(t)) plan.push(t, t); else plan.push(t); plan.push('.', '.', '.', '.'); }
  const seen = new Set();
  for (let i = 0; i < 150; i++) {
    const a = plan[i] || '.';
    human.keyL = human.keyR = human.keyU = human.keyD = false;
    if (a === 'F') human[p.dir === 1 ? 'keyR' : 'keyL'] = true; else if (a === 'B') human[p.dir === 1 ? 'keyL' : 'keyR'] = true;
    else if (a === 'U') human.keyU = true; else if (a === 'D') human.keyD = true;
    else if ('pkx'.includes(a)) human.pend[a] = 1;
    simStep();
    if (p.state === 'attack') seen.add(p.moveKey);
    if (G.phase !== 'fight') break;
  }
  human.keyL = human.keyR = human.keyU = human.keyD = false;
  return { seen, dmg: hp0 - c.hp };
}
for (const d of LISTE.filter(d => d.kombo)) {
  for (const mode of ['monster', 'leicht']) {
    const ch = 'baer', want = d.id === 'special' ? (CHARS[ch].special.type === 'dash' ? 'dash' : 'proj') : d.id;
    let best = null;
    for (const dist of [30, 45, 60, 80]) {
      const r = versuch(mode, ch, d, dist);
      if (r.seen.has(want) && r.dmg > 0) { best = r; break; }
      best ||= r;
    }
    n++;
    const andere = [...best.seen].filter(k => k !== want && !['punch', 'kick', 'lowkick', 'airkick', MOVES[want]?.nachLandung].includes(k));
    if (!best.seen.has(want)) fehler.push(`${d.id} (${mode}, ${d.kombo[mode === 'monster' ? 'normal' : 'leicht']}): nicht ausgelöst – gesehen: ${[...best.seen].join(',') || 'nichts'}`);
    else if (andere.length) fehler.push(`${d.id} (${mode}): löst zusätzlich ${andere.join(',')} aus`);
    else if (!(best.dmg > 0)) fehler.push(`${d.id} (${mode}): kein Schaden`);
  }
}
if (fehler.length) { console.log(`❌ Steckbriefe: ${fehler.length} von ${n} Kombos fehlerhaft`); for (const f of fehler) console.log('   ' + f); process.exit(1); }
console.log(`✅ Steckbriefe: ${n} Kombos (beide Modi) lösen ihren Angriff aus und treffen`);
