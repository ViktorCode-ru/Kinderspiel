// Netz: eigener Server (wrangler dev auf :8787) – Räume mit 1 Gastgeber + bis zu 3 Gästen.
// Prüft: Weiterleitung Gast → nur Gastgeber, Gastgeber → alle Gäste; 4. Gast = "_full"; Wiederverbinden
// ersetzt nur die eigene Verbindung; fremder Gastgeber = "_taken"; 2er-Raum wie bisher.
const URL0 = (process.env.SERVER || 'http://localhost:8787').replace(/^http/, 'ws');
const room = 'test-' + Math.random().toString(36).slice(2, 8);
const fehler = []; let n = 0; const ok = (b, m) => { n++; if (!b) fehler.push(m); };
const warte = ms => new Promise(r => setTimeout(r, ms));
function verbinde(role, token) {
  const ws = new WebSocket(`${URL0}/room/${room}?role=${role}&token=${token}`);
  ws.got = []; ws.closedWith = null;
  ws.onmessage = e => { try { ws.got.push(JSON.parse(e.data)); } catch (x) {} };
  ws.onclose = e => { ws.closedWith = e.code; };
  return new Promise((res, rej) => { ws.onopen = () => res(ws); ws.onerror = () => rej(new Error('keine Verbindung zu ' + URL0)); });
}
const typen = ws => ws.got.map(m => m.t);
const H = await verbinde('host', 'h1');
const G1 = await verbinde('guest', 'g1'), G2 = await verbinde('guest', 'g2'), G3 = await verbinde('guest', 'g3');
await warte(300);
const G4 = await verbinde('guest', 'g4'); await warte(300);
ok(typen(G4).includes('_full') && G4.closedWith === 4002, '4. Gast bekommt "Raum voll"');
for (const w of [H, G1, G2, G3]) w.got = [];
H.send(JSON.stringify({ t: 'st', x: 1 })); G2.send(JSON.stringify({ t: 'in', s: 2 })); await warte(300);
ok([G1, G2, G3].every(w => typen(w).includes('st')), 'Gastgeber → alle 3 Gäste');
ok(typen(H).includes('in') && !typen(G1).includes('in') && !typen(G3).includes('in'), 'Gast → nur Gastgeber');
// Wiederverbinden von Gast 2 (gleiches Token) ersetzt nur ihn
const G2b = await verbinde('guest', 'g2'); await warte(300);
ok(G2.closedWith === 4000 && G1.closedWith === null && G3.closedWith === null, 'Wiederverbinden ersetzt nur die eigene Verbindung');
for (const w of [G1, G2b, G3]) w.got = [];
H.send(JSON.stringify({ t: 'st', x: 2 })); await warte(300);
ok([G1, G2b, G3].every(w => typen(w).includes('st')), 'nach Wiederverbinden erreicht der Gastgeber wieder alle');
// fremder Gastgeber
const H2 = await verbinde('host', 'fremd'); await warte(300);
ok(typen(H2).includes('_taken'), 'fremder Gastgeber wird abgelehnt');
// Gastgeber verbindet neu (gleiches Token)
const Hb = await verbinde('host', 'h1'); await warte(300);
ok(H.closedWith === 4000, 'Gastgeber-Wiederverbindung ersetzt alte Gastgeber-Verbindung');
G1.got = []; Hb.send(JSON.stringify({ t: 'st', x: 3 })); await warte(300); ok(typen(G1).includes('st'), 'neuer Gastgeber erreicht die Gäste');
// Gast geht → Gastgeber erfährt es
Hb.got = []; G3.close(1000); await warte(400); ok(Hb.got.some(m => m.t === '_peer' && m.on === false), 'Gastgeber merkt, wenn ein Gast geht');
// danach ist wieder Platz
const G5 = await verbinde('guest', 'g5'); await warte(300); ok(!typen(G5).includes('_full') && G5.closedWith === null, 'nach Abgang ist wieder Platz');
for (const w of [Hb, G1, G2b, G5]) w.close(1000);
console.log(fehler.length ? fehler.map(f => '  ❌ ' + f).join('\n') : `  ✅ ${n} Prüfungen Server-Raum`);
process.exit(fehler.length ? 1 : 0);
